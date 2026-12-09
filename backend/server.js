const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const { ensureHelpContent } = require('./services/helpSeed');
const { ensureSavedContentIntegrity } = require('./services/savedContentSync');

// Load environment variables
dotenv.config();

// Connect to MongoDB, then make sure FYN's help database exists and saved
// content has no duplicates blocking its unique index.
connectDB().then(async () => {
  try {
    await ensureSavedContentIntegrity();
  } catch (error) {
    console.error('[saved-content] Integrity check failed at startup:', error.message);
  }
  return ensureHelpContent();
});

const app = express();

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[Server] Incoming Request: ${req.method} ${req.url}`);
  console.log(`[Server] Headers:`, JSON.stringify(req.headers, null, 2));
  next();
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/project', require('./routes/projectRoutes'));
app.use('/api/surveys', require('./routes/surveyRoutes'));
app.use('/api/analysis', require('./routes/analysisRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/conversations', require('./routes/conversationRoutes'));
app.use('/api/saved-content', require('./routes/savedContentRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/help', require('./routes/helpRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'FinalYearNG API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 FinalYearNG Server running on port ${PORT}`);
  });
}

module.exports = app;
