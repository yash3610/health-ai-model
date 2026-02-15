/**
 * =============================================================================
 * Health Record Model - MongoDB Schema
 * =============================================================================
 * Stores individual health assessments and ML prediction results
 */

const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
    // Reference to User
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    
    // Assessment Date
    assessmentDate: {
        type: Date,
        default: Date.now
    },
    
    // ===========================================
    // Physical Measurements
    // ===========================================
    physicalData: {
        height: { type: Number }, // meters
        weight: { type: Number }, // kg
        bmi: { type: Number },
        waistCircumference: { type: Number }, // cm
        hipCircumference: { type: Number } // cm
    },
    
    // ===========================================
    // Vital Signs
    // ===========================================
    vitalSigns: {
        bloodPressure: {
            systolic: { type: Number },
            diastolic: { type: Number }
        },
        heartRate: { type: Number }, // bpm
        temperature: { type: Number }, // °C
        respiratoryRate: { type: Number } // breaths per minute
    },
    
    // ===========================================
    // Blood Work Results
    // ===========================================
    bloodWork: {
        glucose: { type: Number },
        cholesterol: { type: Number },
        triglycerides: { type: Number },
        hdl: { type: Number },
        ldl: { type: Number },
        insulin: { type: Number },
        hba1c: { type: Number }
    },
    
    // ===========================================
    // Lifestyle Factors
    // ===========================================
    lifestyle: {
        smokingStatus: {
            type: String,
            enum: ['never', 'former', 'current']
        },
        alcoholConsumption: {
            type: String,
            enum: ['none', 'occasional', 'moderate', 'frequent']
        },
        exerciseFrequency: {
            type: Number, // days per week
            min: 0,
            max: 7
        },
        sleepHours: { type: Number },
        stressLevel: {
            type: String,
            enum: ['low', 'moderate', 'high', 'very_high']
        },
        waterIntake: { type: Number }, // ml per day
        calorieIntake: { type: Number }
    },
    
    // ===========================================
    // ML Prediction Results
    // ===========================================
    predictions: {
        // Obesity Prediction
        obesity: {
            prediction: { type: String },
            riskLevel: { type: String },
            riskScore: { type: Number },
            confidence: { type: Number },
            probabilities: { type: mongoose.Schema.Types.Mixed }
        },
        
        // Diabetes Prediction
        diabetes: {
            prediction: { type: String },
            hasDiabetes: { type: Boolean },
            riskLevel: { type: String },
            riskScore: { type: Number },
            confidence: { type: Number },
            probabilities: { type: mongoose.Schema.Types.Mixed }
        },
        
        // Heart Disease Prediction
        heart: {
            prediction: { type: String },
            hasHeartDisease: { type: Boolean },
            riskLevel: { type: String },
            riskScore: { type: Number },
            confidence: { type: Number },
            probabilities: { type: mongoose.Schema.Types.Mixed }
        },
        
        // Overall Health Score (0-100)
        overallHealthScore: { type: Number }
    },
    
    // ===========================================
    // AI-Generated Recommendations
    // ===========================================
    recommendations: {
        // Diet Plan
        dietPlan: {
            type: { type: String, enum: ['vegetarian', 'non_vegetarian', 'vegan', 'combo'] },
            dailyCalories: { type: Number },
            macros: {
                protein: { type: Number }, // grams
                carbs: { type: Number },
                fats: { type: Number }
            },
            meals: [{
                name: String,
                time: String,
                items: [String],
                calories: Number
            }],
            restrictions: [String],
            tips: [String]
        },
        
        // Workout Plan
        workoutPlan: {
            ageGroup: { type: String },
            fitnessLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
            weeklySchedule: [{
                day: String,
                exercises: [{
                    name: String,
                    duration: Number, // minutes
                    sets: Number,
                    reps: Number,
                    caloriesBurned: Number
                }],
                totalDuration: Number,
                restDay: Boolean
            }],
            tips: [String]
        },
        
        // Lifestyle Tips
        lifestyleTips: [{
            category: { type: String, enum: ['sleep', 'stress', 'hydration', 'habits', 'mental_health'] },
            tip: String,
            priority: { type: String, enum: ['high', 'medium', 'low'] }
        }],
        
        // Medical Recommendations
        medicalAdvice: [{
            concern: String,
            recommendation: String,
            urgency: { type: String, enum: ['immediate', 'soon', 'routine'] }
        }]
    },
    
    // ===========================================
    // Calorie & Water Calculations
    // ===========================================
    calculations: {
        bmr: { type: Number },
        tdee: { type: Number },
        maintenanceCalories: { type: Number },
        weightLossCalories: { type: Number },
        weightGainCalories: { type: Number },
        recommendedWaterIntake: { type: Number } // ml
    },
    
    // ===========================================
    // Notes & Metadata
    // ===========================================
    notes: {
        type: String,
        maxlength: 1000
    },
    source: {
        type: String,
        enum: ['web_app', 'mobile_app', 'api'],
        default: 'web_app'
    },
    isComplete: {
        type: Boolean,
        default: true
    }
    
}, {
    timestamps: true
});

// =============================================================================
// INDEXES
// =============================================================================

healthRecordSchema.index({ user: 1, assessmentDate: -1 });
healthRecordSchema.index({ createdAt: -1 });

// =============================================================================
// VIRTUAL PROPERTIES
// =============================================================================

// Calculate age at assessment
healthRecordSchema.virtual('bmiCategory').get(function() {
    const bmi = this.physicalData?.bmi;
    if (!bmi) return null;
    
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    if (bmi < 35) return 'Obese Class I';
    if (bmi < 40) return 'Obese Class II';
    return 'Obese Class III';
});

// =============================================================================
// STATIC METHODS
// =============================================================================

// Get user's latest health record
healthRecordSchema.statics.getLatest = function(userId) {
    return this.findOne({ user: userId })
        .sort({ assessmentDate: -1 })
        .limit(1);
};

// Get user's health records for date range
healthRecordSchema.statics.getByDateRange = function(userId, startDate, endDate) {
    return this.find({
        user: userId,
        assessmentDate: {
            $gte: startDate,
            $lte: endDate
        }
    }).sort({ assessmentDate: -1 });
};

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
