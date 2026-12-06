const express = require('express');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/error.middleware');

/**
 * Create a pure API Express application (no static UI coupling).
 * @returns {import('express').Express}
 */
function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Mount modular API routes
  app.use('/api', apiRoutes);

  // Centralized error handling
  app.use(errorHandler);

  return app;
}

const app = createApp();
app.createApp = createApp;

module.exports = app;
