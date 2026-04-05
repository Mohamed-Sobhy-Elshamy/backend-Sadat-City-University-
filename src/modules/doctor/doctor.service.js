const { pool } = require('../../config/database');
const { computeGrade } = require('../../utils/gpaCalculator');

const auditLog = require('../../utils/auditLog');

class DoctorService {
  // ========================
  // COURSES
  // ========================

  async getMyCourses(doctorId) {
    const result = await pool.query(
      `SELECT c.id, c.name, c.code, c.credit_hours,
              c.current_students AS enrolled_students, c.max_students,
              s.name AS semester_name,
              d.name AS department_name
       FROM courses c
       JOIN semesters s ON c.semester_id = s.id
       JOIN departments d ON c.department_id = d.id
       WHERE c.lecturer_id = $1
       ORDER BY s.is_active DESC, c.name`,
      [doctorId]
    );
    return result.rows;
  }

  async getCourseStudents(doctorId, courseId) {
    // Verify doctor owns this course
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name,
              sp.student_id_number,
              e.enrollment_date
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       LEFT JOIN student_profile sp ON u.id = sp.student_id
       WHERE e.course_id = $1 AND e.status = 'ACTIVE'
       ORDER BY u.last_name, u.first_name`,
      [courseId]
    );
    return result.rows;
  }

  // ========================
  // GRADES
  // ========================

  async getCourseGrades(doctorId, courseId) {
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `SELECT g.id, g.student_id, u.first_name, u.last_name, u.email,
              g.quiz_score, g.midterm_score, g.final_score,
              g.total_score, g.letter_grade
       FROM grades g
       JOIN users u ON g.student_id = u.id
       WHERE g.course_id = $1
       ORDER BY u.last_name, u.first_name`,
      [courseId]
    );
    return result.rows;
  }

  async updateGrade(doctorId, gradeId, { quizScore, midtermScore, finalScore }, req) {
    // Get grade and verify doctor owns the course
    const gradeResult = await pool.query(
      `SELECT g.*, c.lecturer_id FROM grades g
       JOIN courses c ON g.course_id = c.id
       WHERE g.id = $1`,
      [gradeId]
    );

    if (gradeResult.rows.length === 0) {
      const error = new Error('Grade not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const grade = gradeResult.rows[0];
    if (grade.lecturer_id !== doctorId) {
      const error = new Error('You are not the lecturer for this course');
      error.statusCode = 403;
      error.code = 'FORBIDDEN';
      throw error;
    }

    const quiz = quizScore !== undefined ? quizScore : grade.quiz_score;
    const midterm = midtermScore !== undefined ? midtermScore : grade.midterm_score;
    const final_ = finalScore !== undefined ? finalScore : grade.final_score;

    const { totalScore, letterGrade } = computeGrade(quiz, midterm, final_);

    const result = await pool.query(
      `UPDATE grades SET
        quiz_score = $1, midterm_score = $2, final_score = $3,
        total_score = $4, letter_grade = $5,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, student_id, quiz_score, midterm_score, final_score, total_score, letter_grade`,
      [quiz, midterm, final_, totalScore, letterGrade, gradeId]
    );

    await auditLog(
      doctorId, 'UPDATE_GRADE', 'grades', gradeId,
      { quiz_score: grade.quiz_score, midterm_score: grade.midterm_score, final_score: grade.final_score },
      { quiz_score: quiz, midterm_score: midterm, final_score: final_, total_score: totalScore, letter_grade: letterGrade },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async bulkUpdateGrades(doctorId, courseId, gradesData, req) {
    // Verify doctor owns the course
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const client = await pool.connect();
    const results = [];

    try {
      await client.query('BEGIN');

      for (const item of gradesData) {
        const quiz = item.quizScore || 0;
        const midterm = item.midtermScore || 0;
        const final_ = item.finalScore || 0;
        const { totalScore, letterGrade } = computeGrade(quiz, midterm, final_);

        const result = await client.query(
          `UPDATE grades SET
            quiz_score = $1, midterm_score = $2, final_score = $3,
            total_score = $4, letter_grade = $5,
            updated_at = CURRENT_TIMESTAMP
           WHERE student_id = $6 AND course_id = $7
           RETURNING id, student_id, total_score`,
          [quiz, midterm, final_, totalScore, letterGrade, item.studentId, courseId]
        );

        if (result.rows.length > 0) {
          results.push(result.rows[0]);
        }
      }

      await client.query('COMMIT');

      await auditLog(
        doctorId, 'BULK_UPDATE_GRADES', 'grades', courseId,
        null, { count: results.length },
        req.ip, req.headers['user-agent']
      );

      return results;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ========================
  // ATTENDANCE
  // ========================

  async recordAttendance(doctorId, { courseId, lectureDate, attendanceData }, req) {
    // Verify doctor owns the course
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const client = await pool.connect();
    const results = [];

    try {
      await client.query('BEGIN');

      for (const item of attendanceData) {
        const result = await client.query(
          `INSERT INTO attendance (student_id, course_id, lecture_date, status)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (student_id, course_id, lecture_date)
           DO UPDATE SET status = $4
           RETURNING id, student_id, course_id, lecture_date, status`,
          [item.studentId, courseId, lectureDate, item.status]
        );
        results.push(result.rows[0]);
      }

      await client.query('COMMIT');

      await auditLog(
        doctorId, 'RECORD_ATTENDANCE', 'attendance', courseId,
        null, { lectureDate, count: results.length },
        req.ip, req.headers['user-agent']
      );

      return results;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getCourseAttendance(doctorId, courseId) {
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `SELECT a.id, a.student_id, u.first_name, u.last_name, u.email,
              a.lecture_date, a.status
       FROM attendance a
       JOIN users u ON a.student_id = u.id
       WHERE a.course_id = $1
       ORDER BY a.lecture_date DESC, u.last_name`,
      [courseId]
    );
    return result.rows;
  }

  // ========================
  // ANNOUNCEMENTS
  // ========================

  async createAnnouncement(doctorId, { title, content, targetRole, priority }, req) {
    const result = await pool.query(
      `INSERT INTO announcements (title, content, created_by, target_role, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, content, created_by, target_role, priority, is_active, created_at`,
      [title, content, doctorId, targetRole || 'STUDENTS', priority || 'MEDIUM']
    );

    await auditLog(
      doctorId, 'CREATE_ANNOUNCEMENT', 'announcements', result.rows[0].id,
      null, { title, targetRole },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async getMyAnnouncements(doctorId) {
    const result = await pool.query(
      `SELECT a.id, a.title, a.content, a.created_by,
              u.first_name, u.last_name,
              a.priority, a.created_at
       FROM announcements a
       JOIN users u ON a.created_by = u.id
       WHERE a.created_by = $1
       ORDER BY a.created_at DESC`,
      [doctorId]
    );
    return result.rows;
  }

  // ========================
  // SCHEDULE
  // ========================

  async getMySchedule(doctorId) {
    const result = await pool.query(
      `SELECT s.id, c.name AS course_name, c.code AS course_code,
              s.day_of_week, s.start_time, s.end_time, s.location
       FROM schedule s
       JOIN courses c ON s.course_id = c.id
       WHERE c.lecturer_id = $1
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
      [doctorId]
    );
    return result.rows;
  }

  async addCourseSchedule(doctorId, courseId, { dayOfWeek, startTime, endTime, location }, req) {
    const courseCheck = await pool.query(
      'SELECT id FROM courses WHERE id = $1 AND lecturer_id = $2',
      [courseId, doctorId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found or you are not the lecturer');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `INSERT INTO schedule (course_id, day_of_week, start_time, end_time, location)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, course_id, day_of_week, start_time, end_time, location`,
      [courseId, dayOfWeek, startTime, endTime, location]
    );

    await auditLog(
      doctorId, 'ADD_SCHEDULE', 'schedule', result.rows[0].id,
      null, { courseId, dayOfWeek, startTime, endTime },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  // ========================
  // PROFILE
  // ========================

  async getProfile(doctorId) {
    const result = await pool.query(
      `SELECT dp.id, dp.doctor_id, dp.employee_id,
              u.email, u.first_name, u.last_name, u.phone,
              d.name AS department_name,
              f.name AS faculty_name,
              dp.title, dp.specialization, dp.office_location, dp.office_hours
       FROM doctor_profile dp
       JOIN users u ON dp.doctor_id = u.id
       JOIN departments d ON dp.department_id = d.id
       JOIN faculties f ON d.faculty_id = f.id
       WHERE dp.doctor_id = $1`,
      [doctorId]
    );

    if (result.rows.length === 0) {
      const error = new Error('Doctor profile not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    return result.rows[0];
  }

  async updateProfile(doctorId, { title, specialization, officeLocation, officeHours }, req) {
    const existingProfile = await pool.query(
      'SELECT id FROM doctor_profile WHERE doctor_id = $1',
      [doctorId]
    );

    if (existingProfile.rows.length === 0) {
      const error = new Error('Doctor profile not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `UPDATE doctor_profile SET
        title = COALESCE($1, title),
        specialization = COALESCE($2, specialization),
        office_location = COALESCE($3, office_location),
        office_hours = COALESCE($4, office_hours),
        updated_at = CURRENT_TIMESTAMP
       WHERE doctor_id = $5
       RETURNING id, doctor_id, title, specialization, office_location, office_hours`,
      [title, specialization, officeLocation, officeHours, doctorId]
    );

    // Also update phone if provided in user table
    await auditLog(
      doctorId, 'UPDATE_PROFILE', 'doctor_profile', doctorId,
      null, { title, specialization, officeLocation, officeHours },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }
}

module.exports = new DoctorService();
