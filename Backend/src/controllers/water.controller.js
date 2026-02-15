/**
 * =============================================================================
 * Water Intake Controller
 * =============================================================================
 * Formula: Water (ml) = weight × 35
 */

const { validationResult } = require('express-validator');
const WaterIntake = require('../models/WaterIntake.model');

// =============================================================================
// CALCULATE WATER INTAKE
// =============================================================================
exports.calculateWaterIntake = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { weight, activityLevel, climate } = req.body;
        const weightKg = parseFloat(weight);

        // Base formula: Weight (kg) × 35 = ml per day
        let baseWaterIntake = weightKg * 35;

        // Adjust for activity level
        const activityMultipliers = {
            sedentary: 1.0,
            lightly_active: 1.1,
            moderately_active: 1.2,
            very_active: 1.3,
            extra_active: 1.4
        };

        const activityMultiplier = activityMultipliers[activityLevel] || 1.0;
        let adjustedIntake = baseWaterIntake * activityMultiplier;

        // Adjust for climate
        if (climate === 'hot' || climate === 'humid') {
            adjustedIntake *= 1.2;
        } else if (climate === 'cold') {
            adjustedIntake *= 0.95;
        }

        // Round to nearest 50ml
        adjustedIntake = Math.round(adjustedIntake / 50) * 50;

        // Calculate glasses (250ml per glass)
        const glasses = Math.round(adjustedIntake / 250);

        res.json({
            success: true,
            results: {
                dailyIntake: {
                    ml: adjustedIntake,
                    liters: Math.round(adjustedIntake / 100) / 10,
                    glasses: glasses,
                    cups: Math.round(adjustedIntake / 240) // 240ml per cup
                },
                breakdown: {
                    baseIntake: Math.round(baseWaterIntake),
                    activityAdjustment: activityLevel || 'not specified',
                    climateAdjustment: climate || 'temperate'
                },
                schedule: [
                    { time: 'Wake up (7 AM)', amount: 250, note: 'Start your day hydrated' },
                    { time: 'Mid-morning (10 AM)', amount: Math.round(adjustedIntake * 0.15), note: 'Before snack' },
                    { time: 'Before Lunch (12 PM)', amount: 250, note: 'Aids digestion' },
                    { time: 'After Lunch (1 PM)', amount: Math.round(adjustedIntake * 0.12), note: 'Post-meal hydration' },
                    { time: 'Afternoon (3 PM)', amount: Math.round(adjustedIntake * 0.15), note: 'Beat the afternoon slump' },
                    { time: 'Before Dinner (6 PM)', amount: 250, note: 'Pre-dinner glass' },
                    { time: 'After Dinner (8 PM)', amount: Math.round(adjustedIntake * 0.1), note: 'Light evening hydration' },
                    { time: 'Before Bed (10 PM)', amount: 200, note: 'Small amount before sleep' }
                ],
                tips: [
                    'Drink water first thing in the morning',
                    'Keep a water bottle with you throughout the day',
                    'Set reminders to drink water regularly',
                    'Drink before, during, and after exercise',
                    'Increase intake in hot weather or when exercising',
                    'Monitor urine color - pale yellow indicates good hydration'
                ],
                formula: 'Weight (kg) × 35 = Daily water intake (ml)'
            }
        });
    } catch (error) {
        console.error('Calculate water intake error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate water intake'
        });
    }
};

// =============================================================================
// GET TODAY'S WATER INTAKE
// =============================================================================
exports.getTodayIntake = async (req, res) => {
    try {
        const intake = await WaterIntake.getOrCreateToday(req.user.id, 2500);

        res.json({
            success: true,
            intake
        });
    } catch (error) {
        console.error('Get today intake error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get today\'s water intake'
        });
    }
};

// =============================================================================
// ADD WATER ENTRY
// =============================================================================
exports.addWaterEntry = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { amount, source = 'water', note } = req.body;

        // Get or create today's entry
        const intake = await WaterIntake.getOrCreateToday(req.user.id, 2500);

        // Add new entry
        intake.entries.push({
            time: new Date(),
            amount: parseInt(amount),
            source,
            note
        });

        await intake.save();

        res.json({
            success: true,
            message: `Added ${amount}ml of ${source}`,
            intake
        });
    } catch (error) {
        console.error('Add water entry error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to add water entry'
        });
    }
};

// =============================================================================
// GET WATER HISTORY
// =============================================================================
exports.getWaterHistory = async (req, res) => {
    try {
        const { days = 7 } = req.query;
        
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));
        startDate.setHours(0, 0, 0, 0);

        const history = await WaterIntake.getByDateRange(req.user.id, startDate, new Date());

        // Format for graph display
        const graphData = history.map(entry => ({
            date: entry.date.toISOString().split('T')[0],
            intake: entry.totalIntake,
            goal: entry.dailyGoal,
            percentage: entry.percentageAchieved,
            goalMet: entry.goalAchieved
        }));

        res.json({
            success: true,
            history: graphData,
            summary: {
                totalDays: history.length,
                goalsAchieved: history.filter(h => h.goalAchieved).length,
                avgIntake: history.length > 0 
                    ? Math.round(history.reduce((sum, h) => sum + h.totalIntake, 0) / history.length)
                    : 0
            }
        });
    } catch (error) {
        console.error('Get water history error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get water history'
        });
    }
};

// =============================================================================
// GET WEEKLY SUMMARY
// =============================================================================
exports.getWeeklySummary = async (req, res) => {
    try {
        const summary = await WaterIntake.getWeeklySummary(req.user.id);

        res.json({
            success: true,
            summary
        });
    } catch (error) {
        console.error('Get weekly summary error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get weekly summary'
        });
    }
};

// =============================================================================
// SET DAILY GOAL
// =============================================================================
exports.setDailyGoal = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { dailyGoal } = req.body;
        
        const intake = await WaterIntake.getOrCreateToday(req.user.id, parseInt(dailyGoal));
        intake.dailyGoal = parseInt(dailyGoal);
        await intake.save();

        res.json({
            success: true,
            message: `Daily goal set to ${dailyGoal}ml`,
            intake
        });
    } catch (error) {
        console.error('Set daily goal error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to set daily goal'
        });
    }
};
