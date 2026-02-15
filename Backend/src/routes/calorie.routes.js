/**
 * =============================================================================
 * Calorie Calculator Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const calorieController = require('../controllers/calorie.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

// Calculate calories
router.post('/calculate', optionalAuth, [
    body('weight').isNumeric().withMessage('Weight is required'),
    body('height').isNumeric().withMessage('Height is required'),
    body('age').isNumeric().withMessage('Age is required'),
    body('gender').isIn(['male', 'female', 'Male', 'Female']).withMessage('Gender must be male or female'),
    body('activityLevel').optional().isIn([
        'sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'
    ])
], calorieController.calculateCalories);

// Get calorie breakdown by goal
router.post('/goals', optionalAuth, calorieController.getCaloriesByGoal);

// Get macronutrient distribution
router.post('/macros', optionalAuth, calorieController.getMacroDistribution);

module.exports = router;
