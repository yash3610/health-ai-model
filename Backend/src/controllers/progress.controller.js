/**
 * =============================================================================
 * Weekly Progress Controller
 * =============================================================================
 */

const { validationResult } = require('express-validator');
const WeeklyProgress = require('../models/WeeklyProgress.model');

// =============================================================================
// GET CURRENT WEEK
// =============================================================================
exports.getCurrentWeek = async (req, res) => {
    try {
        const progress = await WeeklyProgress.getOrCreateCurrentWeek(req.user.id);

        res.json({
            success: true,
            progress
        });
    } catch (error) {
        console.error('Get current week error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get current week progress'
        });
    }
};

// =============================================================================
// GET SPECIFIC WEEK
// =============================================================================
exports.getWeekProgress = async (req, res) => {
    try {
        const { year, weekNumber } = req.params;

        const progress = await WeeklyProgress.findOne({
            user: req.user.id,
            year: parseInt(year),
            weekNumber: parseInt(weekNumber)
        });

        if (!progress) {
            return res.status(404).json({
                success: false,
                error: 'Progress for this week not found'
            });
        }

        res.json({
            success: true,
            progress
        });
    } catch (error) {
        console.error('Get week progress error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get week progress'
        });
    }
};

// =============================================================================
// GET RECENT WEEKS
// =============================================================================
exports.getRecentWeeks = async (req, res) => {
    try {
        const weeks = parseInt(req.params.weeks) || 4;
        
        const progress = await WeeklyProgress.getRecentWeeks(req.user.id, weeks);

        res.json({
            success: true,
            progress
        });
    } catch (error) {
        console.error('Get recent weeks error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get recent weeks'
        });
    }
};

// =============================================================================
// ADD DAILY ENTRY
// =============================================================================
exports.addDailyEntry = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const entryDate = req.body.date ? new Date(req.body.date) : new Date();
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        const entryData = {
            date: entryDate,
            dayOfWeek: dayNames[entryDate.getDay()],
            weight: req.body.weight,
            bloodPressure: req.body.bloodPressure,
            heartRate: req.body.heartRate,
            bloodSugar: req.body.bloodSugar,
            caloriesConsumed: req.body.caloriesConsumed,
            caloriesBurned: req.body.caloriesBurned,
            waterIntake: req.body.waterIntake,
            stepsCount: req.body.stepsCount,
            exerciseMinutes: req.body.exerciseMinutes,
            exerciseType: req.body.exerciseType,
            sleepHours: req.body.sleepHours,
            sleepQuality: req.body.sleepQuality,
            mood: req.body.mood,
            energyLevel: req.body.energyLevel,
            notes: req.body.notes
        };

        // Calculate calorie balance
        if (entryData.caloriesConsumed && entryData.caloriesBurned) {
            entryData.calorieBalance = entryData.caloriesConsumed - entryData.caloriesBurned;
        }

        // Get or create current week
        const progress = await WeeklyProgress.getOrCreateCurrentWeek(req.user.id);

        // Check if entry for this date already exists
        const existingIndex = progress.dailyEntries.findIndex(
            e => e.date.toDateString() === entryDate.toDateString()
        );

        if (existingIndex >= 0) {
            // Update existing entry
            progress.dailyEntries[existingIndex] = {
                ...progress.dailyEntries[existingIndex].toObject(),
                ...entryData
            };
        } else {
            // Add new entry
            progress.dailyEntries.push(entryData);
        }

        // Recalculate summary
        progress.calculateSummary();

        await progress.save();

        res.json({
            success: true,
            message: 'Daily entry added successfully',
            progress
        });
    } catch (error) {
        console.error('Add daily entry error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to add daily entry'
        });
    }
};

// =============================================================================
// UPDATE DAILY ENTRY
// =============================================================================
exports.updateDailyEntry = async (req, res) => {
    try {
        const entryDate = new Date(req.params.date);
        
        const progress = await WeeklyProgress.findOne({
            user: req.user.id,
            weekStartDate: { $lte: entryDate },
            weekEndDate: { $gte: entryDate }
        });

        if (!progress) {
            return res.status(404).json({
                success: false,
                error: 'Week progress not found for this date'
            });
        }

        const entryIndex = progress.dailyEntries.findIndex(
            e => e.date.toDateString() === entryDate.toDateString()
        );

        if (entryIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Daily entry not found'
            });
        }

        // Update entry
        Object.keys(req.body).forEach(key => {
            if (key !== 'date') {
                progress.dailyEntries[entryIndex][key] = req.body[key];
            }
        });

        // Recalculate summary
        progress.calculateSummary();

        await progress.save();

        res.json({
            success: true,
            message: 'Daily entry updated successfully',
            progress
        });
    } catch (error) {
        console.error('Update daily entry error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update daily entry'
        });
    }
};

// =============================================================================
// SET WEEKLY GOALS
// =============================================================================
exports.setWeeklyGoals = async (req, res) => {
    try {
        const progress = await WeeklyProgress.getOrCreateCurrentWeek(req.user.id);

        const goals = {
            targetWeight: req.body.targetWeight,
            targetCalories: req.body.targetCalories,
            targetWater: req.body.targetWater,
            targetSteps: req.body.targetSteps,
            targetExerciseMinutes: req.body.targetExerciseMinutes,
            targetSleepHours: req.body.targetSleepHours
        };

        progress.goals = { ...progress.goals, ...goals };
        await progress.save();

        res.json({
            success: true,
            message: 'Weekly goals updated successfully',
            goals: progress.goals
        });
    } catch (error) {
        console.error('Set weekly goals error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to set weekly goals'
        });
    }
};

// =============================================================================
// GET GRAPH DATA
// =============================================================================
exports.getGraphData = async (req, res) => {
    try {
        const { metric } = req.params;
        const { weeks = 4 } = req.query;

        const progressData = await WeeklyProgress.getRecentWeeks(req.user.id, parseInt(weeks));

        // Extract requested metric data
        const graphData = [];

        progressData.forEach(week => {
            week.dailyEntries.forEach(entry => {
                let value;
                switch (metric) {
                    case 'weight':
                        value = entry.weight;
                        break;
                    case 'bloodPressure':
                        value = entry.bloodPressure?.systolic;
                        break;
                    case 'bloodSugar':
                        value = entry.bloodSugar?.fasting;
                        break;
                    case 'calories':
                        value = entry.caloriesConsumed;
                        break;
                    case 'water':
                        value = entry.waterIntake;
                        break;
                    case 'steps':
                        value = entry.stepsCount;
                        break;
                    case 'sleep':
                        value = entry.sleepHours;
                        break;
                    case 'exercise':
                        value = entry.exerciseMinutes;
                        break;
                    default:
                        value = null;
                }

                if (value !== undefined && value !== null) {
                    graphData.push({
                        date: entry.date.toISOString().split('T')[0],
                        value,
                        dayOfWeek: entry.dayOfWeek
                    });
                }
            });
        });

        // Sort by date
        graphData.sort((a, b) => new Date(a.date) - new Date(b.date));

        res.json({
            success: true,
            metric,
            data: graphData,
            summary: {
                count: graphData.length,
                min: graphData.length > 0 ? Math.min(...graphData.map(d => d.value)) : 0,
                max: graphData.length > 0 ? Math.max(...graphData.map(d => d.value)) : 0,
                avg: graphData.length > 0 
                    ? Math.round(graphData.reduce((sum, d) => sum + d.value, 0) / graphData.length * 10) / 10
                    : 0
            }
        });
    } catch (error) {
        console.error('Get graph data error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get graph data'
        });
    }
};

// =============================================================================
// GET INSIGHTS
// =============================================================================
exports.getInsights = async (req, res) => {
    try {
        const recentWeeks = await WeeklyProgress.getRecentWeeks(req.user.id, 4);
        
        if (recentWeeks.length < 2) {
            return res.json({
                success: true,
                insights: [],
                message: 'Not enough data for insights. Keep tracking for at least 2 weeks.'
            });
        }

        const insights = [];
        const currentWeek = recentWeeks[0];
        const previousWeek = recentWeeks[1];

        // Weight trend
        if (currentWeek.summary?.avgWeight && previousWeek.summary?.avgWeight) {
            const weightChange = currentWeek.summary.avgWeight - previousWeek.summary.avgWeight;
            insights.push({
                category: 'weight',
                insight: weightChange > 0 
                    ? `Your weight increased by ${Math.abs(weightChange).toFixed(1)}kg this week`
                    : weightChange < 0
                    ? `Great job! You lost ${Math.abs(weightChange).toFixed(1)}kg this week`
                    : 'Your weight remained stable this week',
                trend: weightChange > 0 ? 'declining' : weightChange < 0 ? 'improving' : 'stable',
                priority: Math.abs(weightChange) > 1 ? 'high' : 'medium'
            });
        }

        // Activity trend
        if (currentWeek.summary?.avgDailySteps && previousWeek.summary?.avgDailySteps) {
            const stepsChange = currentWeek.summary.avgDailySteps - previousWeek.summary.avgDailySteps;
            insights.push({
                category: 'activity',
                insight: stepsChange > 0
                    ? `You're walking ${Math.round(stepsChange)} more steps daily than last week!`
                    : stepsChange < 0
                    ? `Try to increase your daily steps - you're walking ${Math.abs(Math.round(stepsChange))} fewer steps than last week`
                    : 'Your activity level is consistent',
                trend: stepsChange > 0 ? 'improving' : stepsChange < 0 ? 'declining' : 'stable',
                priority: stepsChange < -1000 ? 'high' : 'medium'
            });
        }

        // Sleep trend
        if (currentWeek.summary?.avgSleepHours) {
            const sleepHours = currentWeek.summary.avgSleepHours;
            insights.push({
                category: 'sleep',
                insight: sleepHours >= 7 && sleepHours <= 9
                    ? `Excellent! You're averaging ${sleepHours.toFixed(1)} hours of sleep`
                    : sleepHours < 7
                    ? `You're only getting ${sleepHours.toFixed(1)} hours of sleep. Aim for 7-9 hours.`
                    : `You're sleeping ${sleepHours.toFixed(1)} hours - that might be too much!`,
                trend: sleepHours >= 7 && sleepHours <= 9 ? 'stable' : 'declining',
                priority: sleepHours < 6 ? 'high' : 'medium'
            });
        }

        // Hydration trend
        if (currentWeek.summary?.waterGoalDaysAchieved !== undefined) {
            const goalDays = currentWeek.summary.waterGoalDaysAchieved;
            insights.push({
                category: 'hydration',
                insight: goalDays >= 5
                    ? `Great hydration! You met your water goal ${goalDays} days this week`
                    : `You only met your water goal ${goalDays} days this week. Try to drink more water!`,
                trend: goalDays >= 5 ? 'improving' : 'declining',
                priority: goalDays < 3 ? 'high' : 'low'
            });
        }

        res.json({
            success: true,
            insights
        });
    } catch (error) {
        console.error('Get insights error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get insights'
        });
    }
};
