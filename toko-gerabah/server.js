require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');
const customerRoutes = require('./routes/customers');
const notificationRoutes = require('./routes/notifications');

const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 4000;

// ==========================================
// 1. CEK ENVIRONMENT VARIABLES
// ==========================================
const requiredEnv = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DB_NAME'];
requiredEnv.forEach(envVar => {
  if (!process.env[envVar]) {
    console.error(`⚠️ FATAL ERROR: ${envVar} tidak ditemukan di .env!`);
    process.exit(1);
  }
});

// ==========================================
// 2. BUAT FOLDER UPLOADS
// ==========================================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Folder uploads dibuat');
}

// ==========================================
// 3. MIDDLEWARE
// ==========================================
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================================
// 4. SWAGGER SETUP
// ==========================================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Toko Gerabah API',
      version: '1.0.0',
      description: 'Dokumentasi API Toko Gerabah dengan Role Admin, Kasir & Customer',
    },
    servers: [
      { url: `http://localhost:${PORT}` },
      { url: `http://localhost:${PORT}/api` }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./routes/*.js'],
};

try {
  const swaggerDocs = swaggerJsDoc(swaggerOptions);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
  console.log('📚 Swagger docs tersedia di /api-docs');
} catch (err) {
  console.warn('⚠️ Swagger error:', err.message);
}

// ==========================================
// 5. ROUTES - SEMUA MENGGUNAKAN PREFIX /api
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/notifications', notificationRoutes);

// ==========================================
// 6. ROOT ENDPOINT (INFO API)
// ==========================================
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'API Toko Gerabah berjalan',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      categories: '/api/categories',
      products: '/api/products',
      transactions: '/api/transactions',
      customers: '/api/customers',
      notifications: '/api/notifications'
    }
  });
});

// ==========================================
// 7. HEALTH CHECK
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// ==========================================
// 8. TEST DATABASE
// ==========================================
app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'success',
      message: 'Koneksi database berhasil!',
      time: result.rows[0].now
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Koneksi database gagal',
      error: err.message
    });
  }
});

// ==========================================
// 9. REDIRECT UNTUK COMPATIBILITY
// ==========================================
app.get('/products', (req, res) => {
  res.redirect('/api/products');
});

app.get('/categories', (req, res) => {
  res.redirect('/api/categories');
});

// ==========================================
// 10. ERROR HANDLING
// ==========================================
// 404 handler - Endpoint tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    status: "failed",
    message: "Endpoint tidak ditemukan!",
    path: req.originalUrl
  });
});

// Global error handler
app.use((err, req, res, next) => {
  // Log error
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ Error stack:', err.stack);
  } else {
    console.error('❌ Error:', err.message);
  }

  // Multer error handling
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      status: 'failed',
      message: 'File terlalu besar. Maksimal 2MB'
    });
  }

  if (err.message && err.message.includes('file gambar')) {
    return res.status(400).json({
      status: 'failed',
      message: err.message
    });
  }

  res.status(err.status || 500).json({
    status: "error",
    message: err.message || "Terjadi kesalahan pada server",
  });
});

// ==========================================
// 11. START SERVER
// ==========================================
const server = app.listen(PORT, () => {
  console.log('\n=================================');
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📚 Dokumentasi API: http://localhost:${PORT}/api-docs`);
  console.log(`🖼️  Uploads folder: ${uploadsDir}`);
  console.log(`📊 Test database: http://localhost:${PORT}/db-test`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log(`📦 API Base URL: http://localhost:${PORT}/api`);
  console.log('=================================\n');
});

// ==========================================
// 12. GRACEFUL SHUTDOWN
// ==========================================
process.on('SIGTERM', () => {
  console.log('📦 SIGTERM signal received: closing HTTP server');
  server.close(() => {
    pool.end();
    console.log('✅ HTTP server and DB pool closed');
  });
});

process.on('SIGINT', () => {
  console.log('📦 SIGINT signal received: closing HTTP server');
  server.close(() => {
    pool.end();
    console.log('✅ HTTP server and DB pool closed');
    process.exit(0);
  });
});

module.exports = app;