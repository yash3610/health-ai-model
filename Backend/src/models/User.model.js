/**
 * =============================================================================
 * User Model - MongoDB Schema
 * =============================================================================
 * Stores user authentication and profile information
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // Personal Information
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't return password by default
    },
    
    // Profile Information
    dateOfBirth: {
        type: Date
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other']
    },
    phone: {
        type: String,
        trim: true
    },
    
    // Physical Attributes
    height: {
        type: Number, // in meters
        min: [0.5, 'Height must be at least 0.5m'],
        max: [3, 'Height cannot exceed 3m']
    },
    weight: {
        type: Number, // in kg
        min: [10, 'Weight must be at least 10kg'],
        max: [500, 'Weight cannot exceed 500kg']
    },
    
    // Health Information
    activityLevel: {
        type: String,
        enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'],
        default: 'moderately_active'
    },
    healthGoals: [{
        type: String,
        enum: ['weight_loss', 'weight_gain', 'maintain_weight', 'build_muscle', 'improve_fitness', 'manage_diabetes', 'heart_health']
    }],
    dietaryPreference: {
        type: String,
        enum: ['vegetarian', 'non_vegetarian', 'vegan', 'pescatarian', 'flexitarian'],
        default: 'non_vegetarian'
    },
    
    // Medical History
    medicalConditions: [{
        type: String
    }],
    allergies: [{
        type: String
    }],
    medications: [{
        type: String
    }],
    
    // Account Status
    isActive: {
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    
    // Tokens
    refreshToken: {
        type: String,
        select: false
    },
    passwordResetToken: String,
    passwordResetExpires: Date
    
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// =============================================================================
// VIRTUAL PROPERTIES
// =============================================================================

// Full Name Virtual
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Age Virtual
userSchema.virtual('age').get(function() {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
});

// BMI Virtual
userSchema.virtual('bmi').get(function() {
    if (!this.height || !this.weight) return null;
    const bmi = this.weight / (this.height * this.height);
    return Math.round(bmi * 10) / 10;
});

// =============================================================================
// PRE-SAVE MIDDLEWARE
// =============================================================================

// Hash password before saving
userSchema.pre('save', async function(next) {
    // Only hash if password is modified
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// =============================================================================
// INSTANCE METHODS
// =============================================================================

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Generate password reset token
userSchema.methods.createPasswordResetToken = function() {
    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    this.passwordResetToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
    
    this.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    return resetToken;
};

// =============================================================================
// STATIC METHODS
// =============================================================================

// Find user by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// =============================================================================
// INDEXES
// =============================================================================

userSchema.index({ email: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
