const app = require('./src/app');
const env = require('./src/config/environment');
const { testConnection } = require('./src/config/database');

const PORT = env.PORT;

const startServer = async () => {
  try {
    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ Failed to connect to database. Exiting...');
      process.exit(1);
    }

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🎓 SADAT University Management System                  ║
║   🚀 Server running on port ${PORT}                        ║
║   📦 Environment: ${env.NODE_ENV.padEnd(20)}              ║
║   🔗 API: http://localhost:${PORT}/api                     ║
║   ❤️  Health: http://localhost:${PORT}/api/health            ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

startServer();
