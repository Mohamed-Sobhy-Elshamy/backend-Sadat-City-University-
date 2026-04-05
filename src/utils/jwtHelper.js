const jwt = require('jsonwebtoken');
const env = require('../config/environment');

/**
 * Generate an access token
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRY });
};

/**
 * Generate a refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.REFRESH_TOKEN_EXPIRY });
};

/**
 * Verify a JWT token
 */
const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};

/**
 * Decode token without verification (for inspecting expired tokens)
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Calculate refresh token expiry date
 */
const getRefreshTokenExpiry = () => {
  const expiry = env.REFRESH_TOKEN_EXPIRY;
  const match = expiry.match(/^(\d+)([dhms])$/);
  if (!match) {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // default 7 days
  }
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = {
    d: 24 * 60 * 60 * 1000,
    h: 60 * 60 * 1000,
    m: 60 * 1000,
    s: 1000,
  };
  return new Date(Date.now() + value * multipliers[unit]);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  getRefreshTokenExpiry,
};
