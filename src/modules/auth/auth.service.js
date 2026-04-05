const bcrypt = require('bcryptjs');
const { pool } = require('../../config/database');
const { generateAccessToken, generateRefreshToken, verifyToken, getRefreshTokenExpiry } = require('../../utils/jwtHelper');

class AuthService {
  /**
   * Login user with email and password
   */
  async login(email, password) {
    const result = await pool.query(
      'SELECT id, email, password_hash, first_name, last_name, role, status FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const user = result.rows[0];

    if (user.status !== 'ACTIVE') {
      const error = new Error('Account is not active. Contact administrator.');
      error.statusCode = 403;
      error.code = 'ACCOUNT_INACTIVE';
      throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token in DB
    const expiresAt = getRefreshTokenExpiry();
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, refreshToken, expiresAt]
    );

    // Update last login
    await pool.query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    };
  }

  /**
   * Register a new student
   */
  async registerStudent({ email, password, firstName, lastName, phone }) {
    // Check if email already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      const error = new Error('Email already registered');
      error.statusCode = 409;
      error.code = 'DUPLICATE_ENTRY';
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status)
       VALUES ($1, $2, $3, $4, $5, 'STUDENT', 'ACTIVE')
       RETURNING id, email, first_name, last_name, role`,
      [email, passwordHash, firstName, lastName, phone || null]
    );

    const user = result.rows[0];

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    const expiresAt = getRefreshTokenExpiry();
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, refreshToken, expiresAt]
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshTokenStr) {
    // Check if refresh token exists in DB
    const tokenResult = await pool.query(
      'SELECT * FROM refresh_tokens WHERE token = $1',
      [refreshTokenStr]
    );

    if (tokenResult.rows.length === 0) {
      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      error.code = 'INVALID_REFRESH_TOKEN';
      throw error;
    }

    const storedToken = tokenResult.rows[0];

    // Check if token is expired
    if (new Date(storedToken.expires_at) < new Date()) {
      // Delete expired token
      await pool.query('DELETE FROM refresh_tokens WHERE id = $1', [storedToken.id]);
      const error = new Error('Refresh token expired');
      error.statusCode = 401;
      error.code = 'TOKEN_EXPIRED';
      throw error;
    }

    // Verify the JWT
    let decoded;
    try {
      decoded = verifyToken(refreshTokenStr);
    } catch {
      await pool.query('DELETE FROM refresh_tokens WHERE id = $1', [storedToken.id]);
      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      error.code = 'INVALID_REFRESH_TOKEN';
      throw error;
    }

    // Get current user data
    const userResult = await pool.query(
      'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userResult.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const user = userResult.rows[0];

    // Generate new access token
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    const accessToken = generateAccessToken(tokenPayload);

    return { accessToken };
  }

  /**
   * Get current user profile
   */
  async getProfile(userId) {
    const result = await pool.query(
      `SELECT id, email, first_name, last_name, phone, role, status, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const user = result.rows[0];
    return {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
    };
  }

  /**
   * Change user password
   */
  async changePassword(userId, oldPassword, newPassword) {
    const result = await pool.query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isPasswordValid) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, userId]
    );

    return true;
  }

  /**
   * Logout - delete refresh token
   */
  async logout(userId, refreshTokenStr) {
    if (refreshTokenStr) {
      await pool.query(
        'DELETE FROM refresh_tokens WHERE user_id = $1 AND token = $2',
        [userId, refreshTokenStr]
      );
    } else {
      // If no specific token provided, delete all refresh tokens for user
      await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
    }
    return true;
  }
}

module.exports = new AuthService();
