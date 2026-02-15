/**
 * =============================================================================
 * AI-Powered Health Recommendation System - Express Server
 * =============================================================================
 * Main entry point for the Node.js backend server.
 * Handles all API routes, middleware setup, and database connection.
 * 
 * Author: Health AI System
 * Date: February 2026
 * =============================================================================
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/auth.routes');
const predictRoutes = require('./routes/predict.routes');
const healthRoutes = require('./routes/health.routes');
const calorieRoutes = require('./routes/calorie.routes');
const waterRoutes = require('./routes/water.routes');
const progressRoutes = require('./routes/progress.routes');
const pdfRoutes = require('./routes/pdf.routes');

// Import Error Handler
const errorHandler = require('./middleware/errorHandler');

// Initialize Express App
const app = express();

// =============================================================================
// MIDDLEWARE SETUP
// =============================================================================

// Security Headers
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));

// Request Logging
app.use(morgan('dev'));

// CORS Configuration
const corsOptions = {
    origin: function (origin, callback) {
        const allowedOrigins = process.env.CORS_ORIGINS?.split(',') || [
            'http://localhost:3000',
            'http://localhost:5173'
        ];
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Body Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/', limiter);

// Static Files (for generated PDFs)
app.use('/static', express.static(path.join(__dirname, 'public')));

// =============================================================================
// DATABASE CONNECTION
// =============================================================================

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/health_ai_db';
        
        await mongoose.connect(mongoURI, {
            // These options are deprecated in Mongoose 6+ but kept for backwards compatibility
        });
        
        console.log('✅ MongoDB Connected Successfully');
        console.log(`   📍 Database: ${mongoose.connection.name}`);
        console.log(`   🔗 Host: ${mongoose.connection.host}`);
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        // Exit process with failure
        process.exit(1);
    }
};

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB error:', err);
});

// =============================================================================
// API ROUTES
// =============================================================================

// Health Check Route
app.get('/', (req, res) => {
    res.json({
        name: 'AI Health Recommendation System API',
        version: '1.0.0',
        status: 'running',
        timestamp: new Date().toISOString(),
        endpoints: {
            auth: '/api/auth',
            predict: '/api/predict',
            health: '/api/health',
            calories: '/api/calories',
            water: '/api/water',
            progress: '/api/progress',
            pdf: '/api/pdf'
        }
    });
});

// API Version Prefix
app.get('/api', (req, res) => {
    res.json({
        message: 'Welcome to Health AI API v1.0',
        documentation: '/api/docs'
    });
});

// Mount Routes
app.use('/api/auth', authRoutes);           // Authentication routes
app.use('/api/predict', predictRoutes);     // ML Prediction routes
app.use('/api/health', healthRoutes);       // Health records routes
app.use('/api/calories', calorieRoutes);    // Calorie calculator routes
app.use('/api/water', waterRoutes);         // Water intake routes
app.use('/api/progress', progressRoutes);   // Weekly progress routes
app.use('/api/pdf', pdfRoutes);             // PDF generation routes

// =============================================================================
// ERROR HANDLING
// =============================================================================

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path,
        method: req.method
    });
});

// Global Error Handler
app.use(errorHandler);

// =============================================================================
// SERVER STARTUP
// =============================================================================

const PORT = process.env.PORT || 3001;

const startServer = async () => {
    // Connect to Database
    await connectDB();
    
    // Start Server
    app.listen(PORT, () => {
        console.log('\n' + '='.repeat(60));
        console.log('  🏥 AI Health Recommendation System - Backend Server');
        console.log('='.repeat(60));
        console.log(`  📍 Server running on: http://localhost:${PORT}`);
        console.log(`  🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`  🤖 ML API URL: ${process.env.ML_API_URL || 'http://localhost:5000'}`);
        console.log('='.repeat(60));
        console.log('  📋 Available Endpoints:');
        console.log('     - POST /api/auth/register     - User registration');
        console.log('     - POST /api/auth/login        - User login');
        console.log('     - POST /api/predict           - Health predictions');
        console.log('     - POST /api/calories/calculate - Calculate calories');
        console.log('     - POST /api/water/calculate   - Calculate water intake');
        console.log('     - GET  /api/progress          - Get weekly progress');
        console.log('     - POST /api/pdf/generate      - Generate health report');
        console.log('='.repeat(60) + '\n');
    });
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.error('❌ Unhandled Promise Rejection:', err.message);
    // Close server & exit process
    // server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    process.exit(1);
});

// Start the server
startServer();

module.exports = app;
