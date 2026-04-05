const { pool } = require('../../config/database');
const { calculateGPA } = require('../../utils/gpaCalculator');

const auditLog = require('../../utils/auditLog');

class StudentService {
  // ========================
  // COURSES
  // ========================

  async getMyCourses(studentId) {
    const result = await pool.query(
      `SELECT c.id, c.name, c.code, c.credit_hours,
              u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name,
              s.name AS semester_name,
              e.status AS enrollment_status
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON c.lecturer_id = u.id
       JOIN semesters s ON c.semester_id = s.id
       WHERE e.student_id = $1 AND e.status = 'ACTIVE'
       ORDER BY c.name`,
      [studentId]
    );
    return result.rows;
  }

  async getAvailableCourses(studentId) {
    // Get student's department and academic level
    const profileResult = await pool.query(
      'SELECT department_id, academic_level_id FROM student_profile WHERE student_id = $1',
      [studentId]
    );

    let queryStr = `
      SELECT c.id, c.name, c.code, c.credit_hours, c.max_students,
             (c.max_students - c.current_students) AS available_seats,
             u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name,
             d.name AS department_name
      FROM courses c
      JOIN departments d ON c.department_id = d.id
      JOIN users u ON c.lecturer_id = u.id
      JOIN semesters s ON c.semester_id = s.id AND s.is_active = TRUE
      WHERE c.current_students < c.max_students
        AND c.id NOT IN (
          SELECT course_id FROM enrollments WHERE student_id = $1 AND status = 'ACTIVE'
        )`;

    const params = [studentId];

    // If student has profile, filter by department/level
    if (profileResult.rows.length > 0) {
      const profile = profileResult.rows[0];
      if (profile.department_id) {
        params.push(profile.department_id);
        queryStr += ` AND c.department_id = $${params.length}`;
      }
      if (profile.academic_level_id) {
        params.push(profile.academic_level_id);
        queryStr += ` AND c.academic_level_id = $${params.length}`;
      }
    }

    queryStr += ' ORDER BY c.name';

    const result = await pool.query(queryStr, params);
    return result.rows;
  }

  async enrollInCourse(studentId, courseId, req) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // 1. Check course exists and semester is active
      const courseResult = await client.query(
        `SELECT c.id, c.max_students, c.current_students, s.is_active
         FROM courses c
         JOIN semesters s ON c.semester_id = s.id
         WHERE c.id = $1`,
        [courseId]
      );

      if (courseResult.rows.length === 0) {
        const error = new Error('Course not found');
        error.statusCode = 404;
        error.code = 'NOT_FOUND';
        throw error;
      }

      const course = courseResult.rows[0];

      if (!course.is_active) {
        const error = new Error('Course is not in an active semester');
        error.statusCode = 400;
        error.code = 'INACTIVE_SEMESTER';
        throw error;
      }

      // 2. Check student not already enrolled
      const enrollCheck = await client.query(
        "SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2 AND status = 'ACTIVE'",
        [studentId, courseId]
      );

      if (enrollCheck.rows.length > 0) {
        const error = new Error('Already enrolled in this course');
        error.statusCode = 409;
        error.code = 'ALREADY_ENROLLED';
        throw error;
      }

      // 3. Check available seats
      if (course.current_students >= course.max_students) {
        const error = new Error('Course is full');
        error.statusCode = 409;
        error.code = 'COURSE_FULL';
        throw error;
      }

      // 4. Insert enrollment
      const enrollResult = await client.query(
        `INSERT INTO enrollments (student_id, course_id, status)
         VALUES ($1, $2, 'ACTIVE')
         RETURNING id, student_id, course_id, status, enrollment_date`,
        [studentId, courseId]
      );

      // 5. Insert empty grade record
      await client.query(
        `INSERT INTO grades (student_id, course_id, quiz_score, midterm_score, final_score, total_score, letter_grade)
         VALUES ($1, $2, 0, 0, 0, 0, 'F')`,
        [studentId, courseId]
      );

      // 6. Increment current_students
      await client.query(
        'UPDATE courses SET current_students = current_students + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [courseId]
      );

      await client.query('COMMIT');

      await auditLog(
        studentId, 'ENROLL_COURSE', 'enrollments', enrollResult.rows[0].id,
        null, { student_id: studentId, course_id: courseId },
        req.ip, req.headers['user-agent']
      );

      return enrollResult.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async dropCourse(studentId, courseId, req) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Check enrollment exists
      const enrollResult = await client.query(
        "SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2 AND status = 'ACTIVE'",
        [studentId, courseId]
      );

      if (enrollResult.rows.length === 0) {
        const error = new Error('Not enrolled in this course');
        error.statusCode = 404;
        error.code = 'NOT_FOUND';
        throw error;
      }

      // Update enrollment status to DROPPED
      await client.query(
        "UPDATE enrollments SET status = 'DROPPED' WHERE student_id = $1 AND course_id = $2",
        [studentId, courseId]
      );

      // Decrement current_students
      await client.query(
        'UPDATE courses SET current_students = GREATEST(current_students - 1, 0), updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [courseId]
      );

      await client.query('COMMIT');

      await auditLog(
        studentId, 'DROP_COURSE', 'enrollments', enrollResult.rows[0].id,
        { status: 'ACTIVE' }, { status: 'DROPPED' },
        req.ip, req.headers['user-agent']
      );

      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ========================
  // GRADES
  // ========================

  async getMyGrades(studentId) {
    const result = await pool.query(
      `SELECT g.id, g.student_id, g.course_id,
              c.name AS course_name, c.code AS course_code, c.credit_hours,
              u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name,
              g.quiz_score, g.midterm_score, g.final_score,
              g.total_score, g.letter_grade
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       JOIN users u ON c.lecturer_id = u.id
       JOIN enrollments e ON e.student_id = g.student_id AND e.course_id = g.course_id AND e.status = 'ACTIVE'
       WHERE g.student_id = $1
       ORDER BY c.name`,
      [studentId]
    );
    return result.rows;
  }

  async getCourseGrades(studentId, courseId) {
    const result = await pool.query(
      `SELECT g.id, g.student_id, g.course_id,
              c.name AS course_name, c.code AS course_code,
              g.quiz_score, g.midterm_score, g.final_score,
              g.total_score, g.letter_grade
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       WHERE g.student_id = $1 AND g.course_id = $2`,
      [studentId, courseId]
    );

    if (result.rows.length === 0) {
      const error = new Error('Grade not found for this course');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    return result.rows[0];
  }

  // ========================
  // GPA
  // ========================

  async getGPA(studentId) {
    const gradesResult = await pool.query(
      `SELECT g.total_score, g.letter_grade, c.credit_hours
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       JOIN enrollments e ON e.student_id = g.student_id AND e.course_id = g.course_id AND e.status = 'ACTIVE'
       WHERE g.student_id = $1`,
      [studentId]
    );

    const { gpa, averageScore } = calculateGPA(gradesResult.rows);

    // Update GPA in student_profile
    await pool.query(
      'UPDATE student_profile SET gpa = $1, updated_at = CURRENT_TIMESTAMP WHERE student_id = $2',
      [gpa, studentId]
    );

    return { gpa, averageScore };
  }

  // ========================
  // ATTENDANCE
  // ========================

  async getMyAttendance(studentId) {
    const result = await pool.query(
      `SELECT a.id, a.student_id, a.course_id,
              c.name AS course_name,
              a.lecture_date, a.status
       FROM attendance a
       JOIN courses c ON a.course_id = c.id
       WHERE a.student_id = $1
       ORDER BY a.lecture_date DESC`,
      [studentId]
    );

    // Calculate stats
    const total = result.rows.length;
    const present = result.rows.filter(r => r.status === 'PRESENT').length;
    const absent = result.rows.filter(r => r.status === 'ABSENT').length;
    const excused = result.rows.filter(r => r.status === 'EXCUSED').length;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      data: result.rows,
      stats: { total, present, absent, excused, attendanceRate },
    };
  }

  async getCourseAttendance(studentId, courseId) {
    const result = await pool.query(
      `SELECT a.id, a.student_id, a.course_id,
              a.lecture_date, a.status
       FROM attendance a
       WHERE a.student_id = $1 AND a.course_id = $2
       ORDER BY a.lecture_date DESC`,
      [studentId, courseId]
    );

    const total = result.rows.length;
    const present = result.rows.filter(r => r.status === 'PRESENT').length;
    const absent = result.rows.filter(r => r.status === 'ABSENT').length;
    const excused = result.rows.filter(r => r.status === 'EXCUSED').length;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      data: result.rows,
      stats: { total, present, absent, excused, attendanceRate },
    };
  }

  // ========================
  // SCHEDULE
  // ========================

  async getMySchedule(studentId) {
    const result = await pool.query(
      `SELECT s.id, c.name AS course_name, c.code AS course_code,
              s.day_of_week, s.start_time, s.end_time, s.location,
              u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name
       FROM schedule s
       JOIN courses c ON s.course_id = c.id
       JOIN users u ON c.lecturer_id = u.id
       JOIN enrollments e ON e.course_id = c.id AND e.status = 'ACTIVE'
       WHERE e.student_id = $1
       ORDER BY 
         CASE s.day_of_week
           WHEN 'Sunday' THEN 1
           WHEN 'Monday' THEN 2
           WHEN 'Tuesday' THEN 3
           WHEN 'Wednesday' THEN 4
           WHEN 'Thursday' THEN 5
           WHEN 'Friday' THEN 6
           WHEN 'Saturday' THEN 7
         END,
         s.start_time`,
      [studentId]
    );
    return result.rows;
  }

  // ========================
  // ANNOUNCEMENTS
  // ========================

  async getAnnouncements(studentId, { page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      `SELECT COUNT(*) as count FROM announcements
       WHERE is_active = TRUE AND (target_role = 'ALL' OR target_role = 'STUDENTS')`,
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await pool.query(
      `SELECT a.id, a.title, a.content, a.created_by,
              u.first_name, u.last_name,
              a.priority, a.created_at
       FROM announcements a
       JOIN users u ON a.created_by = u.id
       WHERE a.is_active = TRUE AND (a.target_role = 'ALL' OR a.target_role = 'STUDENTS')
       ORDER BY a.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    };
  }

  // ========================
  // PROFILE
  // ========================

  async getProfile(studentId) {
    const result = await pool.query(
      `SELECT sp.id, sp.student_id, sp.student_id_number,
              u.email, u.first_name, u.last_name, u.phone,
              sp.date_of_birth, sp.gender, sp.address,
              d.name AS department_name,
              f.name AS faculty_name,
              al.name AS academic_level_name,
              sp.gpa, sp.status, sp.admission_year
       FROM student_profile sp
       JOIN users u ON sp.student_id = u.id
       LEFT JOIN departments d ON sp.department_id = d.id
       LEFT JOIN faculties f ON d.faculty_id = f.id
       LEFT JOIN academic_levels al ON sp.academic_level_id = al.id
       WHERE sp.student_id = $1`,
      [studentId]
    );

    if (result.rows.length === 0) {
      // Return basic user info if no profile exists
      const userResult = await pool.query(
        'SELECT id, email, first_name, last_name, phone, role, status, created_at FROM users WHERE id = $1',
        [studentId]
      );
      if (userResult.rows.length === 0) {
        const error = new Error('User not found');
        error.statusCode = 404;
        error.code = 'NOT_FOUND';
        throw error;
      }
      return userResult.rows[0];
    }

    return result.rows[0];
  }

  async updateProfile(studentId, { dateOfBirth, gender, address, phone }, req) {
    // Update phone in users table if provided
    if (phone) {
      await pool.query(
        'UPDATE users SET phone = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [phone, studentId]
      );
    }

    // Check if student profile exists
    const profileCheck = await pool.query(
      'SELECT id FROM student_profile WHERE student_id = $1',
      [studentId]
    );

    let result;
    if (profileCheck.rows.length > 0) {
      result = await pool.query(
        `UPDATE student_profile SET
          date_of_birth = COALESCE($1, date_of_birth),
          gender = COALESCE($2, gender),
          address = COALESCE($3, address),
          updated_at = CURRENT_TIMESTAMP
         WHERE student_id = $4
         RETURNING id, student_id, date_of_birth, gender, address, updated_at`,
        [dateOfBirth, gender, address, studentId]
      );
    } else {
      // Create a basic profile if it doesn't exist
      const idNumber = 'STU' + Date.now();
      result = await pool.query(
        `INSERT INTO student_profile (student_id, student_id_number, date_of_birth, gender, address)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, student_id, date_of_birth, gender, address, updated_at`,
        [studentId, idNumber, dateOfBirth, gender, address]
      );
    }

    await auditLog(
      studentId, 'UPDATE_PROFILE', 'student_profile', studentId,
      null, { dateOfBirth, gender, address },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  // ========================
  // DASHBOARD
  // ========================

  async getDashboard(studentId) {
    // Enrolled courses count
    const coursesResult = await pool.query(
      "SELECT COUNT(*) as count FROM enrollments WHERE student_id = $1 AND status = 'ACTIVE'",
      [studentId]
    );

    // GPA
    const gradesResult = await pool.query(
      `SELECT g.total_score, g.letter_grade, c.credit_hours
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       JOIN enrollments e ON e.student_id = g.student_id AND e.course_id = g.course_id AND e.status = 'ACTIVE'
       WHERE g.student_id = $1`,
      [studentId]
    );
    const { gpa } = calculateGPA(gradesResult.rows);

    // New announcements (last 7 days)
    const announcementsResult = await pool.query(
      `SELECT COUNT(*) as count FROM announcements
       WHERE is_active = TRUE
         AND (target_role = 'ALL' OR target_role = 'STUDENTS')
         AND created_at >= NOW() - INTERVAL '7 days'`
    );

    // Upcoming classes (today's schedule)
    const scheduleResult = await pool.query(
      `SELECT c.name AS course_name, c.code AS course_code,
              s.day_of_week, s.start_time
       FROM schedule s
       JOIN courses c ON s.course_id = c.id
       JOIN enrollments e ON e.course_id = c.id AND e.status = 'ACTIVE'
       WHERE e.student_id = $1
       ORDER BY 
         CASE s.day_of_week
           WHEN 'Sunday' THEN 1
           WHEN 'Monday' THEN 2
           WHEN 'Tuesday' THEN 3
           WHEN 'Wednesday' THEN 4
           WHEN 'Thursday' THEN 5
           WHEN 'Friday' THEN 6
           WHEN 'Saturday' THEN 7
         END,
         s.start_time
       LIMIT 5`,
      [studentId]
    );

    return {
      enrolledCourses: parseInt(coursesResult.rows[0].count, 10),
      gpa,
      newAnnouncements: parseInt(announcementsResult.rows[0].count, 10),
      upcomingClasses: scheduleResult.rows,
    };
  }
}

module.exports = new StudentService();
