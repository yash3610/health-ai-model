/**
 * =============================================================================
 * Weekly Progress Model - MongoDB Schema
 * =============================================================================
 * Stores weekly health metrics for progress tracking and visualization
 */

const mongoose = require('mongoose');

const weeklyProgressSchema = new mongoose.Schema({
    // Reference to User
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    
    // Week Information
    weekNumber: {
        type: Number,
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    weekStartDate: {
        type: Date,
        required: true
    },
    weekEndDate: {
        type: Date,
        required: true
    },
    
    // ===========================================
    // Daily Entries
    // ===========================================
    dailyEntries: [{
        date: {
            type: Date,
            required: true
        },
        dayOfWeek: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        
        // Physical Measurements
        weight: { type: Number },
        
        // Vital Signs
        bloodPressure: {
            systolic: { type: Number },
            diastolic: { type: Number }
        },
        heartRate: { type: Number },
        
        // Blood Sugar (for diabetics)
        bloodSugar: {
            fasting: { type: Number },
            postMeal: { type: Number }
        },
        
        // Nutrition
        caloriesConsumed: { type: Number },
        caloriesBurned: { type: Number },
        calorieBalance: { type: Number },
        
        // Hydration
        waterIntake: { type: Number }, // ml
        waterGoal: { type: Number },
        waterGoalMet: { type: Boolean },
        
        // Activity
        stepsCount: { type: Number },
        exerciseMinutes: { type: Number },
        exerciseType: [String],
        
        // Sleep
        sleepHours: { type: Number },
        sleepQuality: {
            type: String,
            enum: ['poor', 'fair', 'good', 'excellent']
        },
        
        // Mood & Energy
        mood: {
            type: String,
            enum: ['very_low', 'low', 'neutral', 'good', 'excellent']
        },
        energyLevel: {
            type: Number,
            min: 1,
            max: 10
        },
        
        // Notes
        notes: { type: String }
    }],
    
    // ===========================================
    // Weekly Summaries
    // ===========================================
    summary: {
        // Weight Progress
        startWeight: { type: Number },
        endWeight: { type: Number },
        weightChange: { type: Number },
        avgWeight: { type: Number },
        
        // Blood Pressure
        avgSystolic: { type: Number },
        avgDiastolic: { type: Number },
        avgHeartRate: { type: Number },
        
        // Blood Sugar
        avgFastingSugar: { type: Number },
        avgPostMealSugar: { type: Number },
        
        // Nutrition
        totalCaloriesConsumed: { type: Number },
        totalCaloriesBurned: { type: Number },
        avgDailyCalories: { type: Number },
        avgCalorieBalance: { type: Number },
        
        // Hydration
        totalWaterIntake: { type: Number },
        avgDailyWater: { type: Number },
        waterGoalDaysAchieved: { type: Number },
        
        // Activity
        totalSteps: { type: Number },
        avgDailySteps: { type: Number },
        totalExerciseMinutes: { type: Number },
        avgDailyExercise: { type: Number },
        activeDays: { type: Number },
        
        // Sleep
        avgSleepHours: { type: Number },
        
        // Compliance Score (0-100)
        complianceScore: { type: Number },
        
        // Goals Achievement
        goalsAchieved: [{
            goal: String,
            achieved: Boolean,
            progress: Number // percentage
        }]
    },
    
    // ===========================================
    // Weekly Goals
    // ===========================================
    goals: {
        targetWeight: { type: Number },
        targetCalories: { type: Number },
        targetWater: { type: Number },
        targetSteps: { type: Number },
        targetExerciseMinutes: { type: Number },
        targetSleepHours: { type: Number }
    },
    
    // ===========================================
    // Insights & Recommendations
    // ===========================================
    insights: [{
        category: {
            type: String,
            enum: ['weight', 'nutrition', 'hydration', 'activity', 'sleep', 'vitals']
        },
        insight: String,
        trend: {
            type: String,
            enum: ['improving', 'stable', 'declining']
        },
        priority: {
            type: String,
            enum: ['high', 'medium', 'low']
        }
    }],
    
    // Week Status
    isComplete: {
        type: Boolean,
        default: false
    }
    
}, {
    timestamps: true
});

// =============================================================================
// INDEXES
// =============================================================================

weeklyProgressSchema.index({ user: 1, year: -1, weekNumber: -1 });
weeklyProgressSchema.index({ user: 1, weekStartDate: -1 });

// =============================================================================
// METHODS
// =============================================================================

// Calculate weekly summary
weeklyProgressSchema.methods.calculateSummary = function() {
    const entries = this.dailyEntries;
    if (!entries || entries.length === 0) return;
    
    const validWeights = entries.filter(e => e.weight).map(e => e.weight);
    const validSystolic = entries.filter(e => e.bloodPressure?.systolic).map(e => e.bloodPressure.systolic);
    const validDiastolic = entries.filter(e => e.bloodPressure?.diastolic).map(e => e.bloodPressure.diastolic);
    const validCalories = entries.filter(e => e.caloriesConsumed).map(e => e.caloriesConsumed);
    const validWater = entries.filter(e => e.waterIntake).map(e => e.waterIntake);
    const validSteps = entries.filter(e => e.stepsCount).map(e => e.stepsCount);
    const validExercise = entries.filter(e => e.exerciseMinutes).map(e => e.exerciseMinutes);
    const validSleep = entries.filter(e => e.sleepHours).map(e => e.sleepHours);
    
    const avg = arr => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const sum = arr => arr.reduce((a, b) => a + b, 0);
    
    this.summary = {
        startWeight: validWeights[0],
        endWeight: validWeights[validWeights.length - 1],
        weightChange: validWeights.length >= 2 ? validWeights[validWeights.length - 1] - validWeights[0] : 0,
        avgWeight: avg(validWeights),
        
        avgSystolic: avg(validSystolic),
        avgDiastolic: avg(validDiastolic),
        
        totalCaloriesConsumed: sum(validCalories),
        avgDailyCalories: avg(validCalories),
        
        totalWaterIntake: sum(validWater),
        avgDailyWater: avg(validWater),
        waterGoalDaysAchieved: entries.filter(e => e.waterGoalMet).length,
        
        totalSteps: sum(validSteps),
        avgDailySteps: avg(validSteps),
        
        totalExerciseMinutes: sum(validExercise),
        avgDailyExercise: avg(validExercise),
        activeDays: entries.filter(e => e.exerciseMinutes > 0).length,
        
        avgSleepHours: avg(validSleep)
    };
    
    return this.summary;
};

// =============================================================================
// STATIC METHODS
// =============================================================================

// Get current week progress
weeklyProgressSchema.statics.getCurrentWeek = function(userId) {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1); // Monday
    weekStart.setHours(0, 0, 0, 0);
    
    return this.findOne({
        user: userId,
        weekStartDate: { $lte: now },
        weekEndDate: { $gte: now }
    });
};

// Get progress for last N weeks
weeklyProgressSchema.statics.getRecentWeeks = function(userId, numWeeks = 4) {
    return this.find({ user: userId })
        .sort({ weekStartDate: -1 })
        .limit(numWeeks);
};

// Get or create current week
weeklyProgressSchema.statics.getOrCreateCurrentWeek = async function(userId) {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    
    // Get ISO week number
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const weekNumber = Math.ceil(((now - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
    
    let progress = await this.findOne({
        user: userId,
        weekStartDate: { $lte: now },
        weekEndDate: { $gte: now }
    });
    
    if (!progress) {
        progress = await this.create({
            user: userId,
            weekNumber,
            year: now.getFullYear(),
            weekStartDate: weekStart,
            weekEndDate: weekEnd,
            dailyEntries: [],
            summary: {},
            goals: {}
        });
    }
    
    return progress;
};

module.exports = mongoose.model('WeeklyProgress', weeklyProgressSchema);
