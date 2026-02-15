/**
 * =============================================================================
 * Weekly Progress Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const progressController = require('../controllers/progress.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// Get current week progress
router.get('/current', progressController.getCurrentWeek);

// Get progress for specific week
router.get('/week/:year/:weekNumber', progressController.getWeekProgress);

// Get last N weeks for graphs
router.get('/recent/:weeks?', progressController.getRecentWeeks);

// Add daily entry
router.post('/daily', [
    body('date').optional().isISO8601(),
    body('weight').optional().isNumeric(),
    body('bloodPressure.systolic').optional().isNumeric(),
    body('bloodPressure.diastolic').optional().isNumeric()
], progressController.addDailyEntry);

// Update daily entry
router.put('/daily/:date', progressController.updateDailyEntry);

// Set weekly goals
router.put('/goals', progressController.setWeeklyGoals);

// Get progress graph data
router.get('/graph/:metric', progressController.getGraphData);

// Get insights and trends
router.get('/insights', progressController.getInsights);

module.exports = router;
