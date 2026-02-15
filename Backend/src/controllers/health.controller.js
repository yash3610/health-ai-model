/**
 * =============================================================================
 * Health Records Controller
 * =============================================================================
 */

const HealthRecord = require('../models/HealthRecord.model');

// Get all health records for user
exports.getAllRecords = async (req, res) => {
    try {
        const { page = 1, limit = 10, sortBy = 'assessmentDate', order = 'desc' } = req.query;
        
        const records = await HealthRecord.find({ user: req.user.id })
            .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await HealthRecord.countDocuments({ user: req.user.id });

        res.json({
            success: true,
            records,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total
            }
        });
    } catch (error) {
        console.error('Get all records error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get health records'
        });
    }
};

// Get latest health record
exports.getLatestRecord = async (req, res) => {
    try {
        const record = await HealthRecord.getLatest(req.user.id);
        
        if (!record) {
            return res.status(404).json({
                success: false,
                error: 'No health records found'
            });
        }

        res.json({
            success: true,
            record
        });
    } catch (error) {
        console.error('Get latest record error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get latest record'
        });
    }
};

// Get specific health record
exports.getRecordById = async (req, res) => {
    try {
        const record = await HealthRecord.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                error: 'Health record not found'
            });
        }

        res.json({
            success: true,
            record
        });
    } catch (error) {
        console.error('Get record by ID error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get health record'
        });
    }
};

// Create new health record
exports.createRecord = async (req, res) => {
    try {
        const recordData = {
            user: req.user.id,
            ...req.body
        };

        const record = await HealthRecord.create(recordData);

        res.status(201).json({
            success: true,
            message: 'Health record created successfully',
            record
        });
    } catch (error) {
        console.error('Create record error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create health record'
        });
    }
};

// Update health record
exports.updateRecord = async (req, res) => {
    try {
        const record = await HealthRecord.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                error: 'Health record not found'
            });
        }

        res.json({
            success: true,
            message: 'Health record updated successfully',
            record
        });
    } catch (error) {
        console.error('Update record error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update health record'
        });
    }
};

// Delete health record
exports.deleteRecord = async (req, res) => {
    try {
        const record = await HealthRecord.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                error: 'Health record not found'
            });
        }

        res.json({
            success: true,
            message: 'Health record deleted successfully'
        });
    } catch (error) {
        console.error('Delete record error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete health record'
        });
    }
};

// Get health summary
exports.getHealthSummary = async (req, res) => {
    try {
        const records = await HealthRecord.find({ user: req.user.id })
            .sort({ assessmentDate: -1 })
            .limit(10);

        if (records.length === 0) {
            return res.json({
                success: true,
                summary: null,
                message: 'No health records to summarize'
            });
        }

        const latestRecord = records[0];
        
        // Calculate averages and trends
        const avgHealthScore = records
            .filter(r => r.predictions?.overallHealthScore)
            .reduce((sum, r) => sum + r.predictions.overallHealthScore, 0) / records.length;

        const summary = {
            totalRecords: records.length,
            latestAssessment: latestRecord.assessmentDate,
            currentHealthScore: latestRecord.predictions?.overallHealthScore,
            averageHealthScore: Math.round(avgHealthScore),
            latestPredictions: {
                obesity: latestRecord.predictions?.obesity?.risk_level,
                diabetes: latestRecord.predictions?.diabetes?.risk_level,
                heart: latestRecord.predictions?.heart?.risk_level
            },
            physicalStats: latestRecord.physicalData,
            trend: this.calculateTrend(records)
        };

        res.json({
            success: true,
            summary
        });
    } catch (error) {
        console.error('Get health summary error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get health summary'
        });
    }
};

// Helper function to calculate health trend
exports.calculateTrend = (records) => {
    if (records.length < 2) return 'stable';
    
    const scores = records
        .filter(r => r.predictions?.overallHealthScore)
        .map(r => r.predictions.overallHealthScore);
    
    if (scores.length < 2) return 'stable';
    
    const recentAvg = scores.slice(0, Math.ceil(scores.length / 2))
        .reduce((a, b) => a + b, 0) / Math.ceil(scores.length / 2);
    
    const olderAvg = scores.slice(Math.ceil(scores.length / 2))
        .reduce((a, b) => a + b, 0) / Math.floor(scores.length / 2);
    
    if (recentAvg > olderAvg + 5) return 'improving';
    if (recentAvg < olderAvg - 5) return 'declining';
    return 'stable';
};
