/**
 * =============================================================================
 * Water Intake Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const waterController = require('../controllers/water.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

// Calculate recommended water intake
router.post('/calculate', optionalAuth, [
    body('weight').isNumeric().withMessage('Weight is required')
], waterController.calculateWaterIntake);

// Protected routes (require authentication)
router.use(protect);

// Get today's water intake
router.get('/today', waterController.getTodayIntake);

// Add water entry
router.post('/add', [
    body('amount').isNumeric().withMessage('Amount is required')
], waterController.addWaterEntry);

// Get water history
router.get('/history', waterController.getWaterHistory);

// Get weekly summary
router.get('/weekly-summary', waterController.getWeeklySummary);

// Set daily goal
router.put('/goal', [
    body('dailyGoal').isNumeric().withMessage('Daily goal is required')
], waterController.setDailyGoal);

module.exports = router;
