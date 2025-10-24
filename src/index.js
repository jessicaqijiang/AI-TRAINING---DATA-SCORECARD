import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import apiRoutes from './api/routes.js';
import logger from './alerts/logger.js';
import emailService from './alerts/email.js';
import { loadConfig } from './config/loader.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Data Scorecard MVP',
    version: '1.0.0',
    description: 'Data quality monitoring and validation system',
    endpoints: {
      health: 'GET /api/health',
      run_scorecard: 'POST /api/scorecards/run',
      get_all_runs: 'GET /api/scorecards',
      get_run_details: 'GET /api/scorecards/:run_id'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Initialize email service
async function initializeServices() {
  try {
    const config = loadConfig();
    if (config.alerts && config.alerts.email) {
      await emailService.initialize(config.alerts.email);
    }
  } catch (error) {
    logger.error(`Failed to initialize services: ${error.message}`);
  }
}

// Start server
app.listen(PORT, async () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║           DATA SCORECARD MVP - SERVER STARTED             ║
║                                                           ║
║  Port: ${PORT}                                              ║
║  API Base URL: http://localhost:${PORT}/api                  ║
║                                                           ║
║  Endpoints:                                               ║
║  • POST /api/scorecards/run    - Run assessment           ║
║  • GET  /api/scorecards        - Get all runs             ║
║  • GET  /api/scorecards/:id    - Get run details          ║
║  • GET  /api/health            - Health check             ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  logger.info('Data Scorecard MVP server is ready');

  // Initialize email alerts
  await initializeServices();
});

export default app;
