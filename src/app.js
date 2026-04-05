const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/environment');
const { errorHandler } = require('./middleware/error.middleware');
const { pool } = require('./config/database');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const superAdminRoutes = require('./modules/super-admin/superAdmin.routes');
const facultyAdminRoutes = require('./modules/faculty-admin/facultyAdmin.routes');
const doctorRoutes = require('./modules/doctor/doctor.routes');
const studentRoutes = require('./modules/student/student.routes');

const app = express();

// ========================
// SECURITY MIDDLEWARE
// ========================
app.use(helmet());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ========================
// RATE LIMITING
// ========================
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ========================
// BODY PARSING
// ========================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ========================
// LOGGING
// ========================
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ========================
// HEALTH CHECK
// ========================
app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    environment: env.NODE_ENV,
  });
});

// ========================
// API ROUTES
// ========================
app.use('/api/auth', authRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/faculty-admin', facultyAdminRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/student', studentRoutes);

// ========================
// 404 HANDLER
// ========================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    code: 'ROUTE_NOT_FOUND',
  });
});

// ========================
// GLOBAL ERROR HANDLER
// ========================
app.use(errorHandler);

module.exports = app;
