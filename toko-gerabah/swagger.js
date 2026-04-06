// swagger.js
const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Toko Gerabah API',
      version: '1.0.0',
      description: 'API Backend untuk Toko Gerabah - Node.js, Express, PostgreSQL, JWT',
    },
    servers: [
      {
        url: 'http://localhost:5173',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            username: { type: 'string', example: 'admin_salwa' },
            role: { type: 'string', example: 'admin' },
            is_active: { type: 'boolean', example: true },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Gelas Gerabah' },
            description: { type: 'string', example: 'Koleksi gelas buatan tangan' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Gelas Mini Polos' },
            price: { type: 'number', format: 'float', example: 15000 },
            stock: { type: 'integer', example: 50 },
            category_id: { type: 'integer', example: 1 },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            user_id: { type: 'integer', example: 2 },
            customer_id: { type: 'integer', example: 1 },
            total: { type: 'number', format: 'float', example: 95000 },
            created_at: { type: 'string', format: 'date-time', example: '2025-10-01T10:00:00Z' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./routes/*.js'], // path ke file routes
};

module.exports = swaggerJsDoc(swaggerOptions);
