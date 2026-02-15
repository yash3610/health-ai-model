/**
 * =============================================================================
 * Prediction Controller
 * =============================================================================
 * Handles ML prediction requests by calling the Flask API
 */

const axios = require('axios');
const { validationResult } = require('express-validator');
const HealthRecord = require('../models/HealthRecord.model');
const RecommendationEngine = require('../services/recommendationEngine');

// Flask ML API URL
const ML_API_URL = process.env.ML_API_URL || 'http://localhost:5001';

// =============================================================================
// OBESITY PREDICTION
// =============================================================================
exports.predictObesity = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const obesityData = {
            Gender: req.body.Gender,
            Age: parseFloat(req.body.Age),
            Height: parseFloat(req.body.Height),
            Weight: parseFloat(req.body.Weight),
            family_history_with_overweight: req.body.family_history_with_overweight || 'no',
            FAVC: req.body.FAVC || 'no',
            FCVC: parseFloat(req.body.FCVC) || 2,
            NCP: parseFloat(req.body.NCP) || 3,
            CAEC: req.body.CAEC || 'Sometimes',
            SMOKE: req.body.SMOKE || 'no',
            CH2O: parseFloat(req.body.CH2O) || 2,
            SCC: req.body.SCC || 'no',
            FAF: parseFloat(req.body.FAF) || 1,
            TUE: parseFloat(req.body.TUE) || 1,
            CALC: req.body.CALC || 'Sometimes',
            MTRANS: req.body.MTRANS || 'Public_Transportation'
        };

        // Call Flask API
        const response = await axios.post(`${ML_API_URL}/predict/obesity`, obesityData);
        
        // Generate recommendations based on prediction
        const recommendations = RecommendationEngine.getObesityRecommendations(
            response.data.prediction,
            req.body
        );

        res.json({
            success: true,
            prediction: response.data.prediction,
            probabilities: response.data.probabilities,
            recommendations
        });
    } catch (error) {
        console.error('Obesity prediction error:', error.message);
        
        // If Flask API is not available, return error
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                success: false,
                error: 'ML service is currently unavailable. Please try again later.'
            });
        }

        res.status(500).json({
            success: false,
            error: error.response?.data?.error || 'Prediction failed'
        });
    }
};

// =============================================================================
// DIABETES PREDICTION
// =============================================================================
exports.predictDiabetes = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const diabetesData = {
            Pregnancies: parseInt(req.body.Pregnancies) || 0,
            Glucose: parseFloat(req.body.Glucose),
            BloodPressure: parseFloat(req.body.BloodPressure),
            SkinThickness: parseFloat(req.body.SkinThickness) || 0,
            Insulin: parseFloat(req.body.Insulin) || 0,
            BMI: parseFloat(req.body.BMI),
            DiabetesPedigreeFunction: parseFloat(req.body.DiabetesPedigreeFunction) || 0.5,
            Age: parseInt(req.body.Age)
        };

        // Call Flask API
        const response = await axios.post(`${ML_API_URL}/predict/diabetes`, diabetesData);
        
        // Generate recommendations
        const recommendations = RecommendationEngine.getDiabetesRecommendations(
            response.data.prediction,
            req.body
        );

        res.json({
            success: true,
            prediction: response.data.prediction,
            probabilities: response.data.probabilities,
            recommendations
        });
    } catch (error) {
        console.error('Diabetes prediction error:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                success: false,
                error: 'ML service is currently unavailable. Please try again later.'
            });
        }

        res.status(500).json({
            success: false,
            error: error.response?.data?.error || 'Prediction failed'
        });
    }
};

// =============================================================================
// HEART DISEASE PREDICTION
// =============================================================================
exports.predictHeart = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const heartData = {
            age: parseInt(req.body.age),
            sex: req.body.sex,
            chest_pain_type: req.body.chest_pain_type,
            resting_blood_pressure: parseFloat(req.body.resting_blood_pressure) || 120,
            cholestoral: parseFloat(req.body.cholestoral) || 200,
            fasting_blood_sugar: req.body.fasting_blood_sugar || 'Lower than 120 mg/ml',
            rest_ecg: req.body.rest_ecg || 'Normal',
            Max_heart_rate: parseFloat(req.body.Max_heart_rate) || 150,
            exercise_induced_angina: req.body.exercise_induced_angina || 'No',
            oldpeak: parseFloat(req.body.oldpeak) || 0,
            slope: req.body.slope || 'Flat',
            vessels_colored_by_flourosopy: req.body.vessels_colored_by_flourosopy || 'Zero',
            thalassemia: req.body.thalassemia || 'Normal'
        };

        // Call Flask API
        const response = await axios.post(`${ML_API_URL}/predict/heart`, heartData);
        
        // Generate recommendations
        const recommendations = RecommendationEngine.getHeartRecommendations(
            response.data.prediction,
            req.body
        );

        res.json({
            success: true,
            prediction: response.data.prediction,
            probabilities: response.data.probabilities,
            recommendations
        });
    } catch (error) {
        console.error('Heart prediction error:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                success: false,
                error: 'ML service is currently unavailable. Please try again later.'
            });
        }

        res.status(500).json({
            success: false,
            error: error.response?.data?.error || 'Prediction failed'
        });
    }
};

// =============================================================================
// COMBINED PREDICTION
// =============================================================================
exports.predictCombined = async (req, res) => {
    try {
        const results = {
            obesity: null,
            diabetes: null,
            heart: null,
            overallHealthScore: 0
        };

        // Helper function to safely call Flask API
        const callFlaskAPI = async (endpoint, data) => {
            try {
                const response = await axios.post(`${ML_API_URL}/predict/${endpoint}`, data, {
                    timeout: 10000
                });
                return response.data;
            } catch (error) {
                console.error(`${endpoint} prediction error:`, error.message);
                return null;
            }
        };

        // Extract data from nested structure (frontend sends nested format)
        const inputData = req.body;
        const obesityInput = inputData.obesityData || inputData;
        const diabetesInput = inputData.diabetesData || inputData;
        const heartInput = inputData.heartData || inputData;
        const personalInfo = inputData.personalInfo || {};

        console.log('Received prediction request:', JSON.stringify(req.body, null, 2));

        // Obesity Prediction
        if (obesityInput.Gender || obesityInput.gender || personalInfo.gender) {
            const obesityData = {
                Gender: obesityInput.Gender || (personalInfo.gender === 'male' ? 'Male' : 'Female'),
                Age: parseFloat(obesityInput.Age || personalInfo.age) || 30,
                Height: parseFloat(obesityInput.Height || personalInfo.height / 100) || 1.7,
                Weight: parseFloat(obesityInput.Weight || personalInfo.weight) || 70,
                family_history_with_overweight: obesityInput.family_history_with_overweight || 'no',
                FAVC: obesityInput.FAVC || 'no',
                FCVC: parseFloat(obesityInput.FCVC) || 2,
                NCP: parseFloat(obesityInput.NCP) || 3,
                CAEC: obesityInput.CAEC || 'Sometimes',
                SMOKE: obesityInput.SMOKE || 'no',
                CH2O: parseFloat(obesityInput.CH2O) || 2,
                SCC: obesityInput.SCC || 'no',
                FAF: parseFloat(obesityInput.FAF) || 1,
                TUE: parseFloat(obesityInput.TUE) || 1,
                CALC: obesityInput.CALC || 'Sometimes',
                MTRANS: obesityInput.MTRANS || 'Public_Transportation'
            };
            console.log('Calling obesity API with:', obesityData);
            results.obesity = await callFlaskAPI('obesity', obesityData);
            console.log('Obesity result:', results.obesity);
        }

        // Diabetes Prediction
        if (diabetesInput.Glucose || diabetesInput.glucose) {
            const diabetesData = {
                Pregnancies: parseInt(diabetesInput.Pregnancies) || 0,
                Glucose: parseFloat(diabetesInput.Glucose) || 100,
                BloodPressure: parseFloat(diabetesInput.BloodPressure) || 80,
                SkinThickness: parseFloat(diabetesInput.SkinThickness) || 20,
                Insulin: parseFloat(diabetesInput.Insulin) || 80,
                BMI: parseFloat(diabetesInput.BMI || personalInfo.bmi) || 25,
                DiabetesPedigreeFunction: parseFloat(diabetesInput.DiabetesPedigreeFunction) || 0.5,
                Age: parseInt(diabetesInput.Age || personalInfo.age) || 30
            };
            console.log('Calling diabetes API with:', diabetesData);
            results.diabetes = await callFlaskAPI('diabetes', diabetesData);
            console.log('Diabetes result:', results.diabetes);
        }

        // Heart Disease Prediction
        if (heartInput.ChestPainType || heartInput.chest_pain_type) {
            const heartData = {
                age: parseInt(heartInput.Age || personalInfo.age) || 50,
                sex: heartInput.Sex || (personalInfo.gender === 'male' ? 'Male' : 'Female'),
                chest_pain_type: heartInput.ChestPainType || heartInput.chest_pain_type || 'ATA',
                resting_blood_pressure: parseFloat(heartInput.RestingBP || heartInput.resting_blood_pressure) || 120,
                cholestoral: parseFloat(heartInput.Cholesterol || heartInput.cholestoral) || 200,
                fasting_blood_sugar: heartInput.FastingBS === 1 || heartInput.FastingBS === '1' ? 'Greater than 120 mg/ml' : 'Lower than 120 mg/ml',
                rest_ecg: heartInput.RestingECG || heartInput.rest_ecg || 'Normal',
                Max_heart_rate: parseFloat(heartInput.MaxHR || heartInput.Max_heart_rate) || 150,
                exercise_induced_angina: heartInput.ExerciseAngina === 'Y' ? 'Yes' : 'No',
                oldpeak: parseFloat(heartInput.Oldpeak || heartInput.oldpeak) || 0,
                slope: heartInput.ST_Slope || heartInput.slope || 'Flat',
                vessels_colored_by_flourosopy: heartInput.vessels_colored_by_flourosopy || 'Zero',
                thalassemia: heartInput.thalassemia || 'Normal'
            };
            console.log('Calling heart API with:', heartData);
            results.heart = await callFlaskAPI('heart', heartData);
            console.log('Heart result:', results.heart);
        }

        // Calculate overall health score
        let totalScore = 100;
        let deductions = 0;

        // Obesity score
        if (results.obesity?.prediction) {
            const obesityRisk = results.obesity.prediction.toLowerCase();
            if (obesityRisk.includes('obesity_type_iii')) deductions += 30;
            else if (obesityRisk.includes('obesity_type_ii')) deductions += 25;
            else if (obesityRisk.includes('obesity_type_i')) deductions += 20;
            else if (obesityRisk.includes('overweight')) deductions += 10;
        }

        // Diabetes score
        if (results.diabetes?.prediction) {
            if (results.diabetes.prediction === 1 || results.diabetes.prediction === 'Diabetic') {
                deductions += 25;
            }
        }

        // Heart score
        if (results.heart?.prediction) {
            if (results.heart.prediction === 1 || results.heart.prediction === 'Heart Disease') {
                deductions += 30;
            }
        }

        results.overallHealthScore = Math.max(0, totalScore - deductions);

        // Generate comprehensive recommendations
        const recommendations = RecommendationEngine.getCombinedRecommendations(
            results,
            inputData
        );

        // Save to database if user is authenticated
        if (req.user) {
            try {
                await HealthRecord.create({
                    user: req.user.id,
                    physicalData: {
                        height: parseFloat(personalInfo.height),
                        weight: parseFloat(personalInfo.weight),
                        bmi: parseFloat(personalInfo.bmi)
                    },
                    predictions: {
                        obesity: results.obesity?.prediction,
                        diabetes: results.diabetes?.prediction,
                        heart: results.heart?.prediction,
                        overallHealthScore: results.overallHealthScore
                    },
                    recommendations: recommendations
                });
            } catch (dbError) {
                console.error('Failed to save health record:', dbError);
            }
        }

        // Return in format expected by frontend
        res.json({
            success: true,
            predictions: {
                obesity: results.obesity,
                diabetes: results.diabetes,
                heart: results.heart,
                overallHealthScore: results.overallHealthScore
            },
            recommendations: recommendations
        });
    } catch (error) {
        console.error('Combined prediction error:', error);
        res.status(500).json({
            success: false,
            error: 'Combined prediction failed'
        });
    }
};

// =============================================================================
// GET PREDICTION HISTORY
// =============================================================================
exports.getPredictionHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        
        const records = await HealthRecord.find({ user: req.user.id })
            .sort({ assessmentDate: -1 })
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
        console.error('Get prediction history error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get prediction history'
        });
    }
};
