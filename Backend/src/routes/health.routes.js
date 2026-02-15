/**
 * =============================================================================
 * Health Records Routes
 * =============================================================================
 */

const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// Get all health records
router.get('/', healthController.getAllRecords);

// Get latest health record
router.get('/latest', healthController.getLatestRecord);

// Get specific health record
router.get('/:id', healthController.getRecordById);

// Create new health record
router.post('/', healthController.createRecord);

// Update health record
router.put('/:id', healthController.updateRecord);

// Delete health record
router.delete('/:id', healthController.deleteRecord);

// Get health summary
router.get('/summary/overview', healthController.getHealthSummary);

module.exports = router;
