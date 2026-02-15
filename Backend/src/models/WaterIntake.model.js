/**
 * =============================================================================
 * Water Intake Model - MongoDB Schema
 * =============================================================================
 * Stores daily water intake tracking data
 */

const mongoose = require('mongoose');

const waterIntakeSchema = new mongoose.Schema({
    // Reference to User
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    
    // Date of entry
    date: {
        type: Date,
        required: true,
        index: true
    },
    
    // Daily Goal
    dailyGoal: {
        type: Number, // ml
        required: true
    },
    
    // Total intake for the day
    totalIntake: {
        type: Number, // ml
        default: 0
    },
    
    // Individual entries throughout the day
    entries: [{
        time: {
            type: Date,
            default: Date.now
        },
        amount: {
            type: Number, // ml
            required: true
        },
        source: {
            type: String,
            enum: ['water', 'tea', 'coffee', 'juice', 'soup', 'other'],
            default: 'water'
        },
        note: String
    }],
    
    // Goal Achievement
    goalAchieved: {
        type: Boolean,
        default: false
    },
    
    // Percentage of goal reached
    percentageAchieved: {
        type: Number,
        default: 0
    },
    
    // Reminders sent
    remindersSent: {
        type: Number,
        default: 0
    }
    
}, {
    timestamps: true
});

// =============================================================================
// INDEXES
// =============================================================================

waterIntakeSchema.index({ user: 1, date: -1 });

// =============================================================================
// PRE-SAVE MIDDLEWARE
// =============================================================================

waterIntakeSchema.pre('save', function(next) {
    // Calculate total intake from entries
    this.totalIntake = this.entries.reduce((sum, entry) => sum + entry.amount, 0);
    
    // Calculate percentage
    this.percentageAchieved = Math.min(100, Math.round((this.totalIntake / this.dailyGoal) * 100));
    
    // Check if goal achieved
    this.goalAchieved = this.totalIntake >= this.dailyGoal;
    
    next();
});

// =============================================================================
// STATIC METHODS
// =============================================================================

// Get today's water intake
waterIntakeSchema.statics.getToday = function(userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return this.findOne({
        user: userId,
        date: { $gte: today, $lt: tomorrow }
    });
};

// Get or create today's entry
waterIntakeSchema.statics.getOrCreateToday = async function(userId, dailyGoal = 2500) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    let entry = await this.findOne({
        user: userId,
        date: { $gte: today, $lt: tomorrow }
    });
    
    if (!entry) {
        entry = await this.create({
            user: userId,
            date: today,
            dailyGoal,
            totalIntake: 0,
            entries: []
        });
    }
    
    return entry;
};

// Get water intake for date range
waterIntakeSchema.statics.getByDateRange = function(userId, startDate, endDate) {
    return this.find({
        user: userId,
        date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });
};

// Get weekly summary
waterIntakeSchema.statics.getWeeklySummary = async function(userId) {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const entries = await this.find({
        user: userId,
        date: { $gte: weekAgo }
    });
    
    const totalIntake = entries.reduce((sum, e) => sum + e.totalIntake, 0);
    const daysLogged = entries.length;
    const goalsAchieved = entries.filter(e => e.goalAchieved).length;
    
    return {
        totalIntake,
        daysLogged,
        avgDailyIntake: daysLogged > 0 ? Math.round(totalIntake / daysLogged) : 0,
        goalsAchieved,
        goalAchievementRate: daysLogged > 0 ? Math.round((goalsAchieved / daysLogged) * 100) : 0
    };
};

module.exports = mongoose.model('WaterIntake', waterIntakeSchema);
