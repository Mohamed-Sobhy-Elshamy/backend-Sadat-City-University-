const { pool } = require('../../config/database');

const auditLog = require('../../utils/auditLog');

class FacultyAdminService {
  /**
   * Get the faculty_id for the current faculty admin (dean)
   */
  async getFacultyIdForAdmin(userId) {
    const result = await pool.query(
      'SELECT id FROM faculties WHERE dean_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      const error = new Error('No faculty assigned to this admin');
      error.statusCode = 403;
      error.code = 'NO_FACULTY_ASSIGNED';
      throw error;
    }
    return result.rows[0].id;
  }

  // ========================
  // DEPARTMENT MANAGEMENT
  // ========================

  async getDepartments(userId) {
    const facultyId = await this.getFacultyIdForAdmin(userId);
    const result = await pool.query(
      `SELECT d.id, d.name, d.code, d.faculty_id, d.head_id,
              u.first_name AS head_first_name, u.last_name AS head_last_name
       FROM departments d
       LEFT JOIN users u ON d.head_id = u.id
       WHERE d.faculty_id = $1
       ORDER BY d.name`,
      [facultyId]
    );
    return result.rows;
  }

  async createDepartment(userId, { name, code, headId }, req) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    const result = await pool.query(
      `INSERT INTO departments (name, code, faculty_id, head_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, code`,
      [name, code, facultyId, headId || null]
    );

    await auditLog(
      userId, 'CREATE_DEPARTMENT', 'departments', result.rows[0].id,
      null, { name, code, facultyId },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  // ========================
  // COURSE MANAGEMENT
  // ========================

  async getCourses(userId) {
    const facultyId = await this.getFacultyIdForAdmin(userId);
    const result = await pool.query(
      `SELECT c.id, c.name, c.code, c.credit_hours,
              d.name AS department_name,
              s.name AS semester_name,
              u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name,
              c.current_students AS enrolled_students, c.max_students
       FROM courses c
       JOIN departments d ON c.department_id = d.id
       JOIN semesters s ON c.semester_id = s.id
       JOIN users u ON c.lecturer_id = u.id
       WHERE d.faculty_id = $1
       ORDER BY c.name`,
      [facultyId]
    );
    return result.rows;
  }

  async createCourse(userId, { name, code, creditHours, departmentId, academicLevelId, semesterId, lecturerId, maxStudents }, req) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    // Verify department belongs to this faculty
    const deptCheck = await pool.query(
      'SELECT id FROM departments WHERE id = $1 AND faculty_id = $2',
      [departmentId, facultyId]
    );
    if (deptCheck.rows.length === 0) {
      const error = new Error('Department does not belong to your faculty');
      error.statusCode = 403;
      error.code = 'FORBIDDEN';
      throw error;
    }

    const result = await pool.query(
      `INSERT INTO courses (name, code, credit_hours, department_id, academic_level_id, semester_id, lecturer_id, max_students)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, code`,
      [name, code, creditHours, departmentId, academicLevelId, semesterId, lecturerId, maxStudents || 50]
    );

    await auditLog(
      userId, 'CREATE_COURSE', 'courses', result.rows[0].id,
      null, { name, code, departmentId },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async updateCourse(userId, courseId, { name, lecturerId, maxStudents }, req) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    // Verify course belongs to faculty
    const courseCheck = await pool.query(
      `SELECT c.id FROM courses c
       JOIN departments d ON c.department_id = d.id
       WHERE c.id = $1 AND d.faculty_id = $2`,
      [courseId, facultyId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found in your faculty');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `UPDATE courses SET
        name = COALESCE($1, name),
        lecturer_id = COALESCE($2, lecturer_id),
        max_students = COALESCE($3, max_students),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, name, code`,
      [name, lecturerId, maxStudents, courseId]
    );

    await auditLog(
      userId, 'UPDATE_COURSE', 'courses', courseId,
      null, { name, lecturerId, maxStudents },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async deleteCourse(userId, courseId, req) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    const courseCheck = await pool.query(
      `SELECT c.id FROM courses c
       JOIN departments d ON c.department_id = d.id
       WHERE c.id = $1 AND d.faculty_id = $2`,
      [courseId, facultyId]
    );
    if (courseCheck.rows.length === 0) {
      const error = new Error('Course not found in your faculty');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    await pool.query('DELETE FROM courses WHERE id = $1', [courseId]);

    await auditLog(
      userId, 'DELETE_COURSE', 'courses', courseId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return true;
  }

  // ========================
  // DOCTOR MANAGEMENT
  // ========================

  async getDoctors(userId) {
    const facultyId = await this.getFacultyIdForAdmin(userId);
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name,
              dp.employee_id, dp.title, dp.specialization,
              d.name AS department_name
       FROM doctor_profile dp
       JOIN users u ON dp.doctor_id = u.id
       JOIN departments d ON dp.department_id = d.id
       WHERE d.faculty_id = $1
       ORDER BY u.last_name, u.first_name`,
      [facultyId]
    );
    return result.rows;
  }

  // ========================
  // STUDENT MANAGEMENT
  // ========================

  async getStudents(userId, { departmentId, status, level }) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    let queryStr = `
      SELECT u.id, u.email, u.first_name, u.last_name,
             sp.student_id_number, sp.status,
             d.name AS department_name,
             al.name AS academic_level_name
      FROM student_profile sp
      JOIN users u ON sp.student_id = u.id
      JOIN departments d ON sp.department_id = d.id
      LEFT JOIN academic_levels al ON sp.academic_level_id = al.id
      WHERE d.faculty_id = $1`;

    const params = [facultyId];

    if (departmentId) {
      params.push(departmentId);
      queryStr += ` AND sp.department_id = $${params.length}`;
    }
    if (status) {
      params.push(status);
      queryStr += ` AND sp.status = $${params.length}`;
    }
    if (level) {
      params.push(level);
      queryStr += ` AND al.level_number = $${params.length}`;
    }

    queryStr += ' ORDER BY u.last_name, u.first_name';

    const result = await pool.query(queryStr, params);
    return result.rows;
  }

  async updateStudentStatus(userId, studentId, status, req) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    // Verify student belongs to faculty
    const studentCheck = await pool.query(
      `SELECT sp.id, sp.status FROM student_profile sp
       JOIN departments d ON sp.department_id = d.id
       WHERE sp.student_id = $1 AND d.faculty_id = $2`,
      [studentId, facultyId]
    );
    if (studentCheck.rows.length === 0) {
      const error = new Error('Student not found in your faculty');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    await pool.query(
      'UPDATE student_profile SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE student_id = $2',
      [status, studentId]
    );

    await auditLog(
      userId, 'UPDATE_STUDENT_STATUS', 'student_profile', studentId,
      { status: studentCheck.rows[0].status }, { status },
      req.ip, req.headers['user-agent']
    );

    return { student_id: parseInt(studentId), status };
  }

  // ========================
  // DASHBOARD
  // ========================

  async getDashboard(userId) {
    const facultyId = await this.getFacultyIdForAdmin(userId);

    const totalStudents = await pool.query(
      `SELECT COUNT(*) as count FROM student_profile sp
       JOIN departments d ON sp.department_id = d.id
       WHERE d.faculty_id = $1`,
      [facultyId]
    );

    const totalCourses = await pool.query(
      `SELECT COUNT(*) as count FROM courses c
       JOIN departments d ON c.department_id = d.id
       WHERE d.faculty_id = $1`,
      [facultyId]
    );

    const totalDoctors = await pool.query(
      `SELECT COUNT(*) as count FROM doctor_profile dp
       JOIN departments d ON dp.department_id = d.id
       WHERE d.faculty_id = $1`,
      [facultyId]
    );

    const totalDepartments = await pool.query(
      'SELECT COUNT(*) as count FROM departments WHERE faculty_id = $1',
      [facultyId]
    );

    return {
      totalStudents: parseInt(totalStudents.rows[0].count, 10),
      totalCourses: parseInt(totalCourses.rows[0].count, 10),
      totalDoctors: parseInt(totalDoctors.rows[0].count, 10),
      totalDepartments: parseInt(totalDepartments.rows[0].count, 10),
    };
  }
}

module.exports = new FacultyAdminService();
