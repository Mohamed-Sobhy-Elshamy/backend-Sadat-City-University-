const { pool } = require('../config/database');

/**
 * Reusable audit log helper
 * Tracks all CREATE, UPDATE, DELETE actions
 * @param {Object} options - Audit log details
 * @param {number} options.userId - User performing the action
 * @param {string} options.action - Action name (e.g., CREATE_USER)
 * @param {string} options.tableName - Affected table
 * @param {number} options.recordId - Affected record ID
 * @param {Object} [options.oldValues] - Previous values for updates/deletes
 * @param {Object} [options.newValues] - New values for creates/updates
 * @param {string} options.ipAddress - User IP Address
 * @param {string} options.userAgent - User Agent string
 */
const auditLog = async (userId, action, tableName, recordId, oldValues, newValues, ipAddress, userAgent) => {
  try {
    await pool.query(
      `INSERT INTO audit_log (user_id, action, table_name, record_id, old_values, new_values, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId || null,
        action,
        tableName || null,
        recordId || null,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress || null,
        userAgent || null
      ]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

module.exports = auditLog;
