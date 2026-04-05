const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool } = require('../../config/database');

const auditLog = require('../../utils/auditLog');

/**
 * Generate a random temporary password
 */
const generateTempPassword = () => {
  return crypto.randomBytes(4).toString('hex'); // 8 char password
};

class SuperAdminService {
  // ========================
  // USER MANAGEMENT
  // ========================

  async getUsers({ page = 1, limit = 10, role, status }) {
    const offset = (page - 1) * limit;
    let queryStr = 'SELECT id, email, first_name, last_name, phone, role, status, created_at, last_login FROM users';
    const conditions = [];
    const params = [];

    if (role) {
      params.push(role);
      conditions.push(`role = $${params.length}`);
    }
    if (status) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (conditions.length > 0) {
      queryStr += ' WHERE ' + conditions.join(' AND ');
    }

    // Get total count
    const countQuery = queryStr.replace(/SELECT .* FROM/, 'SELECT COUNT(*) FROM');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count, 10);

    queryStr += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(queryStr, params);

    return {
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    };
  }

  async createUser({ email, firstName, lastName, phone, role }, req) {
    // Check if email exists
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      const error = new Error('Email already registered');
      error.statusCode = 409;
      error.code = 'DUPLICATE_ENTRY';
      throw error;
    }

    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
       RETURNING id, email, first_name, last_name, role`,
      [email, passwordHash, firstName, lastName, phone || null, role]
    );

    const user = result.rows[0];

    await auditLog(
      req.user.id, 'CREATE_USER', 'users', user.id,
      null, { email, firstName, lastName, role },
      req.ip, req.headers['user-agent']
    );

    return {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      tempPassword,
    };
  }

  async updateUser(userId, { firstName, lastName, phone, role }, req) {
    // Get old values
    const oldResult = await pool.query(
      'SELECT id, email, first_name, last_name, phone, role, status FROM users WHERE id = $1',
      [userId]
    );

    if (oldResult.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const oldUser = oldResult.rows[0];

    const result = await pool.query(
      `UPDATE users SET 
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        phone = COALESCE($3, phone),
        role = COALESCE($4, role),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING id, email, first_name, last_name, role, status`,
      [firstName, lastName, phone, role, userId]
    );

    const user = result.rows[0];

    await auditLog(
      req.user.id, 'UPDATE_USER', 'users', userId,
      oldUser, { firstName, lastName, phone, role },
      req.ip, req.headers['user-agent']
    );

    return {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      status: user.status,
    };
  }

  async updateUserStatus(userId, status, req) {
    const oldResult = await pool.query('SELECT id, status FROM users WHERE id = $1', [userId]);
    if (oldResult.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      'UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, status',
      [status, userId]
    );

    await auditLog(
      req.user.id, 'UPDATE_USER_STATUS', 'users', userId,
      { status: oldResult.rows[0].status }, { status },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async resetPassword(userId, req) {
    const userResult = await pool.query('SELECT id, email FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [passwordHash, userId]
    );

    await auditLog(
      req.user.id, 'RESET_PASSWORD', 'users', userId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return {
      id: userResult.rows[0].id,
      email: userResult.rows[0].email,
      tempPassword,
    };
  }

  async deleteUser(userId, req) {
    const userResult = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    await pool.query('DELETE FROM users WHERE id = $1', [userId]);

    await auditLog(
      req.user.id, 'DELETE_USER', 'users', userId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return true;
  }

  // ========================
  // FACULTY MANAGEMENT
  // ========================

  async getFaculties() {
    const result = await pool.query(
      `SELECT f.id, f.name, f.code, f.description, f.dean_id,
              u.first_name AS dean_first_name, u.last_name AS dean_last_name,
              f.total_students, f.created_at
       FROM faculties f
       LEFT JOIN users u ON f.dean_id = u.id
       ORDER BY f.created_at DESC`
    );
    return result.rows;
  }

  async createFaculty({ name, code, description, deanId }, req) {
    const result = await pool.query(
      `INSERT INTO faculties (name, code, description, dean_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, code, dean_id`,
      [name, code, description || null, deanId || null]
    );

    await auditLog(
      req.user.id, 'CREATE_FACULTY', 'faculties', result.rows[0].id,
      null, { name, code },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async updateFaculty(facultyId, { name, description, deanId }, req) {
    const oldResult = await pool.query('SELECT * FROM faculties WHERE id = $1', [facultyId]);
    if (oldResult.rows.length === 0) {
      const error = new Error('Faculty not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `UPDATE faculties SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        dean_id = COALESCE($3, dean_id),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, name, code, dean_id`,
      [name, description, deanId, facultyId]
    );

    await auditLog(
      req.user.id, 'UPDATE_FACULTY', 'faculties', facultyId,
      oldResult.rows[0], { name, description, deanId },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async deleteFaculty(facultyId, req) {
    const result = await pool.query('SELECT id FROM faculties WHERE id = $1', [facultyId]);
    if (result.rows.length === 0) {
      const error = new Error('Faculty not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    await pool.query('DELETE FROM faculties WHERE id = $1', [facultyId]);

    await auditLog(
      req.user.id, 'DELETE_FACULTY', 'faculties', facultyId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return true;
  }

  // ========================
  // DEPARTMENT MANAGEMENT
  // ========================

  async getDepartments() {
    const result = await pool.query(
      `SELECT d.id, d.name, d.code, d.faculty_id,
              f.name AS faculty_name,
              d.head_id,
              u.first_name AS head_first_name, u.last_name AS head_last_name,
              d.created_at
       FROM departments d
       JOIN faculties f ON d.faculty_id = f.id
       LEFT JOIN users u ON d.head_id = u.id
       ORDER BY d.created_at DESC`
    );
    return result.rows;
  }

  async createDepartment({ name, code, facultyId, headId }, req) {
    const result = await pool.query(
      `INSERT INTO departments (name, code, faculty_id, head_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, code, faculty_id`,
      [name, code, facultyId, headId || null]
    );

    await auditLog(
      req.user.id, 'CREATE_DEPARTMENT', 'departments', result.rows[0].id,
      null, { name, code, facultyId },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async updateDepartment(departmentId, { name, headId }, req) {
    const oldResult = await pool.query('SELECT * FROM departments WHERE id = $1', [departmentId]);
    if (oldResult.rows.length === 0) {
      const error = new Error('Department not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `UPDATE departments SET
        name = COALESCE($1, name),
        head_id = COALESCE($2, head_id),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, code`,
      [name, headId, departmentId]
    );

    await auditLog(
      req.user.id, 'UPDATE_DEPARTMENT', 'departments', departmentId,
      oldResult.rows[0], { name, headId },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async deleteDepartment(departmentId, req) {
    const result = await pool.query('SELECT id FROM departments WHERE id = $1', [departmentId]);
    if (result.rows.length === 0) {
      const error = new Error('Department not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    await pool.query('DELETE FROM departments WHERE id = $1', [departmentId]);

    await auditLog(
      req.user.id, 'DELETE_DEPARTMENT', 'departments', departmentId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return true;
  }

  // ========================
  // SEMESTER MANAGEMENT
  // ========================

  async getSemesters() {
    const result = await pool.query(
      'SELECT * FROM semesters ORDER BY year DESC, semester_number DESC'
    );
    return result.rows;
  }

  async createSemester({ name, year, semesterNumber, startDate, endDate }, req) {
    const result = await pool.query(
      `INSERT INTO semesters (name, year, semester_number, start_date, end_date, is_active)
       VALUES ($1, $2, $3, $4, $5, FALSE)
       RETURNING id, name, year, semester_number, is_active`,
      [name, year, semesterNumber, startDate, endDate]
    );

    await auditLog(
      req.user.id, 'CREATE_SEMESTER', 'semesters', result.rows[0].id,
      null, { name, year, semesterNumber },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async updateSemester(semesterId, { name, startDate, endDate }, req) {
    const oldResult = await pool.query('SELECT * FROM semesters WHERE id = $1', [semesterId]);
    if (oldResult.rows.length === 0) {
      const error = new Error('Semester not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const result = await pool.query(
      `UPDATE semesters SET
        name = COALESCE($1, name),
        start_date = COALESCE($2, start_date),
        end_date = COALESCE($3, end_date)
       WHERE id = $4
       RETURNING id, name, start_date, end_date, is_active`,
      [name, startDate, endDate, semesterId]
    );

    await auditLog(
      req.user.id, 'UPDATE_SEMESTER', 'semesters', semesterId,
      oldResult.rows[0], { name, startDate, endDate },
      req.ip, req.headers['user-agent']
    );

    return result.rows[0];
  }

  async activateSemester(semesterId, req) {
    const semResult = await pool.query('SELECT id FROM semesters WHERE id = $1', [semesterId]);
    if (semResult.rows.length === 0) {
      const error = new Error('Semester not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    // Deactivate all semesters first, then activate requested one
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE semesters SET is_active = FALSE');
      const result = await client.query(
        'UPDATE semesters SET is_active = TRUE WHERE id = $1 RETURNING id, name, is_active',
        [semesterId]
      );
      await client.query('COMMIT');

      await auditLog(
        req.user.id, 'ACTIVATE_SEMESTER', 'semesters', semesterId,
        null, { is_active: true },
        req.ip, req.headers['user-agent']
      );

      return result.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteSemester(semesterId, req) {
    const result = await pool.query('SELECT id FROM semesters WHERE id = $1', [semesterId]);
    if (result.rows.length === 0) {
      const error = new Error('Semester not found');
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    await pool.query('DELETE FROM semesters WHERE id = $1', [semesterId]);

    await auditLog(
      req.user.id, 'DELETE_SEMESTER', 'semesters', semesterId,
      null, null,
      req.ip, req.headers['user-agent']
    );

    return true;
  }

  // ========================
  // DASHBOARD & REPORTS
  // ========================

  async getDashboard() {
    const usersByRole = await pool.query(
      "SELECT role, COUNT(*) as count FROM users GROUP BY role ORDER BY role"
    );

    const activeStudents = await pool.query(
      "SELECT COUNT(*) as count FROM users WHERE role = 'STUDENT' AND status = 'ACTIVE'"
    );

    const totalFaculties = await pool.query('SELECT COUNT(*) as count FROM faculties');
    const totalDepartments = await pool.query('SELECT COUNT(*) as count FROM departments');

    const activeSemester = await pool.query('SELECT id FROM semesters WHERE is_active = TRUE LIMIT 1');
    let activeCourses = { rows: [{ count: '0' }] };
    if (activeSemester.rows.length > 0) {
      activeCourses = await pool.query(
        'SELECT COUNT(*) as count FROM courses WHERE semester_id = $1',
        [activeSemester.rows[0].id]
      );
    }

    return {
      usersByRole: usersByRole.rows,
      activeStudents: parseInt(activeStudents.rows[0].count, 10),
      totalFaculties: parseInt(totalFaculties.rows[0].count, 10),
      totalDepartments: parseInt(totalDepartments.rows[0].count, 10),
      activeCourses: parseInt(activeCourses.rows[0].count, 10),
    };
  }

  async getStudentReport() {
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name,
              sp.student_id_number, sp.academic_level_id, sp.gpa, sp.status,
              d.name AS department_name,
              f.name AS faculty_name
       FROM users u
       JOIN student_profile sp ON u.id = sp.student_id
       LEFT JOIN departments d ON sp.department_id = d.id
       LEFT JOIN faculties f ON d.faculty_id = f.id
       WHERE u.role = 'STUDENT'
       ORDER BY u.last_name, u.first_name`
    );
    return result.rows;
  }

  async getEnrollmentReport() {
    const result = await pool.query(
      `SELECT c.name AS course_name, c.code AS course_code,
              c.current_students AS students_enrolled,
              c.max_students,
              u.first_name AS lecturer_first_name, u.last_name AS lecturer_last_name
       FROM courses c
       JOIN semesters s ON c.semester_id = s.id AND s.is_active = TRUE
       JOIN users u ON c.lecturer_id = u.id
       ORDER BY c.current_students DESC`
    );
    return result.rows;
  }
}

module.exports = new SuperAdminService();
