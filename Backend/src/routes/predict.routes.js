/**
 * =============================================================================
 * Prediction Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const predictController = require('../controllers/predict.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

// Obesity Prediction
router.post('/obesity', optionalAuth, [
    body('Gender').notEmpty().withMessage('Gender is required'),
    body('Age').isNumeric().withMessage('Age must be a number'),
    body('Height').isNumeric().withMessage('Height must be a number'),
    body('Weight').isNumeric().withMessage('Weight must be a number')
], predictController.predictObesity);

// Diabetes Prediction
router.post('/diabetes', optionalAuth, [
    body('Glucose').isNumeric().withMessage('Glucose is required'),
    body('BloodPressure').isNumeric().withMessage('Blood pressure is required'),
    body('BMI').isNumeric().withMessage('BMI is required'),
    body('Age').isNumeric().withMessage('Age is required')
], predictController.predictDiabetes);

// Heart Disease Prediction
router.post('/heart', optionalAuth, [
    body('age').isNumeric().withMessage('Age is required'),
    body('sex').notEmpty().withMessage('Sex is required'),
    body('chest_pain_type').notEmpty().withMessage('Chest pain type is required')
], predictController.predictHeart);

// Combined Prediction (All three)
router.post('/combined', optionalAuth, predictController.predictCombined);

// Get prediction history
router.get('/history', protect, predictController.getPredictionHistory);

module.exports = router;
