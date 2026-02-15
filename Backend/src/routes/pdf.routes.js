/**
 * =============================================================================
 * PDF Generation Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdf.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

// Generate health report PDF
router.post('/generate', optionalAuth, pdfController.generateHealthReport);

// Download existing report
router.get('/download/:reportId', pdfController.downloadReport);

// Get list of generated reports (requires auth)
router.get('/reports', protect, pdfController.getReportsList);

module.exports = router;
