/**
 * =============================================================================
 * Calorie Calculator Controller
 * =============================================================================
 * Uses Mifflin-St Jeor formula for BMR calculation
 */

const { validationResult } = require('express-validator');

// Activity level multipliers for TDEE calculation
const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,          // Little or no exercise
    lightly_active: 1.375,   // Light exercise 1-3 days/week
    moderately_active: 1.55, // Moderate exercise 3-5 days/week
    very_active: 1.725,      // Hard exercise 6-7 days/week
    extra_active: 1.9        // Very hard exercise, physical job
};

// =============================================================================
// CALCULATE CALORIES
// =============================================================================
exports.calculateCalories = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { weight, height, age, gender, activityLevel = 'moderately_active' } = req.body;
        
        // Convert height to cm if in meters
        const heightCm = parseFloat(height) < 3 ? parseFloat(height) * 100 : parseFloat(height);
        const weightKg = parseFloat(weight);
        const ageYears = parseInt(age);
        const genderLower = gender.toLowerCase();

        // ===========================================
        // Mifflin-St Jeor Formula for BMR
        // ===========================================
        // Male:   BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age) + 5
        // Female: BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age) − 161

        let bmr;
        if (genderLower === 'male') {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) + 5;
        } else {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) - 161;
        }

        // Calculate TDEE (Total Daily Energy Expenditure)
        const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderately_active;
        const tdee = bmr * multiplier;

        // Calculate calories for different goals
        const maintenanceCalories = Math.round(tdee);
        const weightLossCalories = Math.round(tdee - 500);    // 0.5 kg/week loss
        const mildWeightLoss = Math.round(tdee - 250);        // 0.25 kg/week loss
        const weightGainCalories = Math.round(tdee + 500);    // 0.5 kg/week gain
        const mildWeightGain = Math.round(tdee + 250);        // 0.25 kg/week gain

        // Calculate BMI
        const heightM = heightCm / 100;
        const bmi = weightKg / (heightM * heightM);
        
        let bmiCategory;
        if (bmi < 18.5) bmiCategory = 'Underweight';
        else if (bmi < 25) bmiCategory = 'Normal';
        else if (bmi < 30) bmiCategory = 'Overweight';
        else bmiCategory = 'Obese';

        // Calculate ideal weight range (BMI 18.5-24.9)
        const idealWeightMin = 18.5 * heightM * heightM;
        const idealWeightMax = 24.9 * heightM * heightM;

        res.json({
            success: true,
            results: {
                bmr: Math.round(bmr),
                tdee: maintenanceCalories,
                calories: {
                    maintenance: maintenanceCalories,
                    mildWeightLoss: mildWeightLoss,
                    weightLoss: weightLossCalories,
                    extremeWeightLoss: Math.round(tdee - 1000),
                    mildWeightGain: mildWeightGain,
                    weightGain: weightGainCalories
                },
                bmi: {
                    value: Math.round(bmi * 10) / 10,
                    category: bmiCategory
                },
                idealWeight: {
                    min: Math.round(idealWeightMin * 10) / 10,
                    max: Math.round(idealWeightMax * 10) / 10
                },
                activityLevel,
                formula: 'Mifflin-St Jeor',
                notes: [
                    'BMR is the calories your body burns at complete rest',
                    'TDEE includes your activity level',
                    '500 calorie deficit/surplus = ~0.5kg change per week',
                    'Minimum recommended intake: 1200 cal (women), 1500 cal (men)'
                ]
            }
        });
    } catch (error) {
        console.error('Calculate calories error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate calories'
        });
    }
};

// =============================================================================
// GET CALORIES BY GOAL
// =============================================================================
exports.getCaloriesByGoal = async (req, res) => {
    try {
        const { weight, height, age, gender, activityLevel, goal } = req.body;

        if (!weight || !height || !age || !gender || !goal) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }

        const heightCm = parseFloat(height) < 3 ? parseFloat(height) * 100 : parseFloat(height);
        const weightKg = parseFloat(weight);
        const ageYears = parseInt(age);
        const genderLower = gender.toLowerCase();

        // Calculate BMR
        let bmr;
        if (genderLower === 'male') {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) + 5;
        } else {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) - 161;
        }

        const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderately_active;
        const tdee = bmr * multiplier;

        // Determine target calories based on goal
        let targetCalories;
        let recommendation;

        switch (goal) {
            case 'lose_weight_fast':
                targetCalories = Math.round(tdee - 1000);
                recommendation = 'Aggressive weight loss (not recommended long-term)';
                break;
            case 'lose_weight':
                targetCalories = Math.round(tdee - 500);
                recommendation = 'Steady weight loss of ~0.5kg per week';
                break;
            case 'lose_weight_slow':
                targetCalories = Math.round(tdee - 250);
                recommendation = 'Gradual weight loss of ~0.25kg per week';
                break;
            case 'maintain':
                targetCalories = Math.round(tdee);
                recommendation = 'Maintain current weight';
                break;
            case 'gain_weight_slow':
                targetCalories = Math.round(tdee + 250);
                recommendation = 'Gradual weight gain of ~0.25kg per week';
                break;
            case 'gain_weight':
                targetCalories = Math.round(tdee + 500);
                recommendation = 'Steady weight gain of ~0.5kg per week';
                break;
            case 'build_muscle':
                targetCalories = Math.round(tdee + 300);
                recommendation = 'Lean muscle gain with moderate surplus';
                break;
            default:
                targetCalories = Math.round(tdee);
                recommendation = 'Maintain current weight';
        }

        // Ensure minimum calories
        const minCalories = genderLower === 'male' ? 1500 : 1200;
        if (targetCalories < minCalories) {
            targetCalories = minCalories;
            recommendation += ` (adjusted to minimum safe intake of ${minCalories} calories)`;
        }

        res.json({
            success: true,
            goal,
            targetCalories,
            recommendation,
            breakdown: {
                bmr: Math.round(bmr),
                tdee: Math.round(tdee),
                deficit_surplus: targetCalories - Math.round(tdee)
            }
        });
    } catch (error) {
        console.error('Get calories by goal error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate calories for goal'
        });
    }
};

// =============================================================================
// GET MACRO DISTRIBUTION
// =============================================================================
exports.getMacroDistribution = async (req, res) => {
    try {
        const { calories, goal, dietType = 'balanced' } = req.body;

        if (!calories) {
            return res.status(400).json({
                success: false,
                error: 'Calories is required'
            });
        }

        const totalCalories = parseInt(calories);

        // Macro ratios based on diet type
        const macroRatios = {
            balanced: { protein: 0.25, carbs: 0.50, fats: 0.25 },
            low_carb: { protein: 0.35, carbs: 0.25, fats: 0.40 },
            high_protein: { protein: 0.40, carbs: 0.35, fats: 0.25 },
            keto: { protein: 0.25, carbs: 0.05, fats: 0.70 },
            mediterranean: { protein: 0.20, carbs: 0.45, fats: 0.35 }
        };

        const ratios = macroRatios[dietType] || macroRatios.balanced;

        // Calculate grams (protein & carbs = 4 cal/g, fat = 9 cal/g)
        const macros = {
            protein: {
                percentage: ratios.protein * 100,
                calories: Math.round(totalCalories * ratios.protein),
                grams: Math.round((totalCalories * ratios.protein) / 4)
            },
            carbs: {
                percentage: ratios.carbs * 100,
                calories: Math.round(totalCalories * ratios.carbs),
                grams: Math.round((totalCalories * ratios.carbs) / 4)
            },
            fats: {
                percentage: ratios.fats * 100,
                calories: Math.round(totalCalories * ratios.fats),
                grams: Math.round((totalCalories * ratios.fats) / 9)
            }
        };

        // Add fiber recommendation (14g per 1000 calories)
        macros.fiber = {
            grams: Math.round((totalCalories / 1000) * 14),
            note: 'Recommended fiber intake'
        };

        res.json({
            success: true,
            totalCalories,
            dietType,
            macros,
            tips: [
                'Spread protein intake throughout the day',
                'Choose complex carbs over simple sugars',
                'Include healthy fats like omega-3s',
                'Stay hydrated for optimal nutrient absorption'
            ]
        });
    } catch (error) {
        console.error('Get macro distribution error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate macros'
        });
    }
};
