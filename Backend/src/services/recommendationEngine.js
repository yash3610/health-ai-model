/**
 * =============================================================================
 * Recommendation Engine Service
 * =============================================================================
 * Rule-based recommendation system for diet, workout, and lifestyle tips
 */

class RecommendationEngine {
    // =========================================================================
    // DIET PLANS
    // =========================================================================
    static getDietPlan(preference, calories, conditions = []) {
        const plans = {
            vegetarian: {
                breakfast: [
                    { item: 'Oatmeal with fruits and nuts', calories: 350 },
                    { item: 'Greek yogurt parfait', calories: 300 },
                    { item: 'Whole grain toast with avocado', calories: 320 },
                    { item: 'Smoothie bowl with granola', calories: 380 },
                    { item: 'Vegetable upma with coconut chutney', calories: 340 }
                ],
                lunch: [
                    { item: 'Quinoa salad with chickpeas', calories: 450 },
                    { item: 'Vegetable stir-fry with tofu', calories: 400 },
                    { item: 'Lentil soup with whole grain bread', calories: 420 },
                    { item: 'Buddha bowl with tahini dressing', calories: 480 },
                    { item: 'Paneer tikka with brown rice', calories: 500 }
                ],
                dinner: [
                    { item: 'Grilled vegetables with hummus', calories: 350 },
                    { item: 'Vegetable curry with quinoa', calories: 400 },
                    { item: 'Stuffed bell peppers', calories: 380 },
                    { item: 'Dal tadka with roti', calories: 420 },
                    { item: 'Mediterranean pasta salad', calories: 450 }
                ],
                snacks: [
                    { item: 'Mixed nuts and seeds', calories: 150 },
                    { item: 'Fresh fruit', calories: 100 },
                    { item: 'Vegetable sticks with hummus', calories: 120 },
                    { item: 'Protein smoothie', calories: 180 }
                ]
            },
            non_vegetarian: {
                breakfast: [
                    { item: 'Scrambled eggs with whole grain toast', calories: 400 },
                    { item: 'Chicken sausage with vegetables', calories: 380 },
                    { item: 'Protein pancakes', calories: 420 },
                    { item: 'Egg white omelette with spinach', calories: 300 },
                    { item: 'Turkey bacon with eggs', calories: 350 }
                ],
                lunch: [
                    { item: 'Grilled chicken salad', calories: 450 },
                    { item: 'Fish tacos with slaw', calories: 480 },
                    { item: 'Turkey wrap with vegetables', calories: 420 },
                    { item: 'Salmon with quinoa', calories: 520 },
                    { item: 'Chicken stir-fry with brown rice', calories: 500 }
                ],
                dinner: [
                    { item: 'Baked salmon with vegetables', calories: 450 },
                    { item: 'Grilled chicken breast with salad', calories: 400 },
                    { item: 'Lean beef stir-fry', calories: 480 },
                    { item: 'Shrimp and vegetable skewers', calories: 350 },
                    { item: 'Turkey meatballs with zucchini noodles', calories: 420 }
                ],
                snacks: [
                    { item: 'Greek yogurt', calories: 120 },
                    { item: 'Boiled eggs', calories: 140 },
                    { item: 'Protein bar', calories: 200 },
                    { item: 'Cottage cheese with berries', calories: 150 }
                ]
            }
        };

        const plan = plans[preference] || plans.non_vegetarian;
        
        // Adjust portions based on calorie target
        const multiplier = calories / 2000;
        
        return {
            type: preference,
            dailyCalories: calories,
            meals: [
                {
                    name: 'Breakfast',
                    time: '7:00 - 8:00 AM',
                    items: plan.breakfast.slice(0, 2).map(i => i.item),
                    calories: Math.round(calories * 0.25)
                },
                {
                    name: 'Mid-Morning Snack',
                    time: '10:00 - 10:30 AM',
                    items: plan.snacks.slice(0, 1).map(i => i.item),
                    calories: Math.round(calories * 0.1)
                },
                {
                    name: 'Lunch',
                    time: '12:30 - 1:30 PM',
                    items: plan.lunch.slice(0, 2).map(i => i.item),
                    calories: Math.round(calories * 0.3)
                },
                {
                    name: 'Evening Snack',
                    time: '4:00 - 4:30 PM',
                    items: plan.snacks.slice(1, 2).map(i => i.item),
                    calories: Math.round(calories * 0.1)
                },
                {
                    name: 'Dinner',
                    time: '7:00 - 8:00 PM',
                    items: plan.dinner.slice(0, 2).map(i => i.item),
                    calories: Math.round(calories * 0.25)
                }
            ],
            macros: {
                protein: Math.round((calories * 0.25) / 4), // 25% protein
                carbs: Math.round((calories * 0.45) / 4),   // 45% carbs
                fats: Math.round((calories * 0.30) / 9)     // 30% fats
            },
            tips: this.getDietTips(conditions)
        };
    }

    static getDietTips(conditions) {
        const tips = [
            'Drink a glass of water before each meal',
            'Eat slowly and chew your food thoroughly',
            'Include fiber-rich foods in every meal',
            'Limit processed foods and added sugars',
            'Prepare meals at home when possible'
        ];

        if (conditions.includes('diabetes')) {
            tips.push('Choose low glycemic index foods');
            tips.push('Avoid sugary beverages and desserts');
            tips.push('Include protein with every meal to stabilize blood sugar');
        }

        if (conditions.includes('heart')) {
            tips.push('Reduce sodium intake to less than 2300mg/day');
            tips.push('Choose healthy fats like olive oil and avocados');
            tips.push('Include omega-3 rich foods like fatty fish');
        }

        if (conditions.includes('obesity')) {
            tips.push('Practice portion control');
            tips.push('Use smaller plates to manage portions');
            tips.push('Avoid eating late at night');
        }

        return tips;
    }

    // =========================================================================
    // WORKOUT PLANS
    // =========================================================================
    static getWorkoutPlan(age, fitnessLevel = 'beginner', conditions = []) {
        let ageGroup;
        if (age < 30) ageGroup = 'young';
        else if (age < 50) ageGroup = 'middle';
        else ageGroup = 'senior';

        const basePlans = {
            young: {
                beginner: {
                    daysPerWeek: 4,
                    exercises: [
                        { name: 'Brisk Walking', duration: 30, caloriesBurned: 150 },
                        { name: 'Bodyweight Squats', sets: 3, reps: 12, caloriesBurned: 50 },
                        { name: 'Push-ups (Modified)', sets: 3, reps: 10, caloriesBurned: 40 },
                        { name: 'Lunges', sets: 3, reps: 10, caloriesBurned: 45 },
                        { name: 'Plank', duration: 30, caloriesBurned: 30 },
                        { name: 'Stretching', duration: 10, caloriesBurned: 20 }
                    ]
                },
                intermediate: {
                    daysPerWeek: 5,
                    exercises: [
                        { name: 'Jogging', duration: 30, caloriesBurned: 300 },
                        { name: 'Squats with Weights', sets: 4, reps: 12, caloriesBurned: 80 },
                        { name: 'Push-ups', sets: 4, reps: 15, caloriesBurned: 60 },
                        { name: 'Deadlifts', sets: 4, reps: 10, caloriesBurned: 100 },
                        { name: 'Burpees', sets: 3, reps: 10, caloriesBurned: 80 },
                        { name: 'Core Workout', duration: 15, caloriesBurned: 50 }
                    ]
                },
                advanced: {
                    daysPerWeek: 6,
                    exercises: [
                        { name: 'HIIT Training', duration: 45, caloriesBurned: 500 },
                        { name: 'Heavy Squats', sets: 5, reps: 8, caloriesBurned: 120 },
                        { name: 'Bench Press', sets: 5, reps: 8, caloriesBurned: 100 },
                        { name: 'Pull-ups', sets: 4, reps: 12, caloriesBurned: 80 },
                        { name: 'Box Jumps', sets: 4, reps: 10, caloriesBurned: 70 },
                        { name: 'Advanced Core', duration: 20, caloriesBurned: 60 }
                    ]
                }
            },
            middle: {
                beginner: {
                    daysPerWeek: 3,
                    exercises: [
                        { name: 'Walking', duration: 30, caloriesBurned: 120 },
                        { name: 'Light Squats', sets: 2, reps: 10, caloriesBurned: 40 },
                        { name: 'Wall Push-ups', sets: 2, reps: 10, caloriesBurned: 25 },
                        { name: 'Stretching', duration: 15, caloriesBurned: 25 },
                        { name: 'Light Yoga', duration: 20, caloriesBurned: 50 }
                    ]
                },
                intermediate: {
                    daysPerWeek: 4,
                    exercises: [
                        { name: 'Brisk Walking', duration: 35, caloriesBurned: 180 },
                        { name: 'Dumbbell Exercises', sets: 3, reps: 12, caloriesBurned: 80 },
                        { name: 'Push-ups', sets: 3, reps: 12, caloriesBurned: 45 },
                        { name: 'Swimming', duration: 30, caloriesBurned: 200 },
                        { name: 'Core Exercises', duration: 15, caloriesBurned: 45 }
                    ]
                },
                advanced: {
                    daysPerWeek: 5,
                    exercises: [
                        { name: 'Jogging', duration: 40, caloriesBurned: 350 },
                        { name: 'Weight Training', sets: 4, reps: 10, caloriesBurned: 100 },
                        { name: 'Cycling', duration: 30, caloriesBurned: 250 },
                        { name: 'Core Workout', duration: 20, caloriesBurned: 60 },
                        { name: 'Flexibility Training', duration: 15, caloriesBurned: 30 }
                    ]
                }
            },
            senior: {
                beginner: {
                    daysPerWeek: 3,
                    exercises: [
                        { name: 'Gentle Walking', duration: 20, caloriesBurned: 80 },
                        { name: 'Chair Exercises', duration: 15, caloriesBurned: 40 },
                        { name: 'Light Stretching', duration: 15, caloriesBurned: 25 },
                        { name: 'Balance Exercises', duration: 10, caloriesBurned: 20 },
                        { name: 'Breathing Exercises', duration: 10, caloriesBurned: 15 }
                    ]
                },
                intermediate: {
                    daysPerWeek: 4,
                    exercises: [
                        { name: 'Walking', duration: 30, caloriesBurned: 120 },
                        { name: 'Light Resistance Bands', sets: 2, reps: 10, caloriesBurned: 50 },
                        { name: 'Tai Chi', duration: 20, caloriesBurned: 80 },
                        { name: 'Gentle Yoga', duration: 20, caloriesBurned: 60 },
                        { name: 'Balance Training', duration: 15, caloriesBurned: 30 }
                    ]
                },
                advanced: {
                    daysPerWeek: 5,
                    exercises: [
                        { name: 'Brisk Walking', duration: 35, caloriesBurned: 150 },
                        { name: 'Light Weight Training', sets: 3, reps: 10, caloriesBurned: 70 },
                        { name: 'Swimming', duration: 25, caloriesBurned: 150 },
                        { name: 'Yoga', duration: 25, caloriesBurned: 80 },
                        { name: 'Stretching', duration: 15, caloriesBurned: 25 }
                    ]
                }
            }
        };

        const plan = basePlans[ageGroup]?.[fitnessLevel] || basePlans.middle.beginner;
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        const weeklySchedule = days.map((day, index) => {
            const isRestDay = index >= plan.daysPerWeek;
            return {
                day,
                restDay: isRestDay,
                exercises: isRestDay ? [] : plan.exercises,
                totalDuration: isRestDay ? 0 : plan.exercises.reduce((sum, e) => sum + (e.duration || 5), 0)
            };
        });

        return {
            ageGroup,
            fitnessLevel,
            weeklySchedule,
            tips: this.getWorkoutTips(ageGroup, conditions)
        };
    }

    static getWorkoutTips(ageGroup, conditions) {
        const tips = [
            'Always warm up before exercising',
            'Stay hydrated during workouts',
            'Listen to your body and rest when needed',
            'Consistency is more important than intensity',
            'Cool down and stretch after exercise'
        ];

        if (ageGroup === 'senior') {
            tips.push('Focus on balance and flexibility');
            tips.push('Avoid high-impact exercises');
            tips.push('Exercise with a partner for safety');
        }

        if (conditions.includes('heart')) {
            tips.push('Monitor your heart rate during exercise');
            tips.push('Avoid sudden intense activities');
            tips.push('Stop if you feel chest pain or dizziness');
        }

        if (conditions.includes('obesity')) {
            tips.push('Start with low-impact exercises');
            tips.push('Gradually increase intensity');
            tips.push('Focus on sustainable activities you enjoy');
        }

        return tips;
    }

    // =========================================================================
    // LIFESTYLE TIPS
    // =========================================================================
    static getLifestyleTips(conditions = []) {
        const tips = [
            {
                category: 'sleep',
                tip: 'Aim for 7-8 hours of quality sleep each night',
                priority: 'high'
            },
            {
                category: 'stress',
                tip: 'Practice deep breathing or meditation for 10 minutes daily',
                priority: 'medium'
            },
            {
                category: 'hydration',
                tip: 'Drink at least 8 glasses of water daily',
                priority: 'high'
            },
            {
                category: 'habits',
                tip: 'Take regular breaks from sitting every hour',
                priority: 'medium'
            },
            {
                category: 'mental_health',
                tip: 'Spend time outdoors in nature regularly',
                priority: 'medium'
            }
        ];

        if (conditions.includes('diabetes')) {
            tips.push({
                category: 'habits',
                tip: 'Monitor blood sugar levels regularly',
                priority: 'high'
            });
            tips.push({
                category: 'habits',
                tip: 'Take medications as prescribed',
                priority: 'high'
            });
        }

        if (conditions.includes('heart')) {
            tips.push({
                category: 'stress',
                tip: 'Manage stress through relaxation techniques',
                priority: 'high'
            });
            tips.push({
                category: 'habits',
                tip: 'Avoid smoking and limit alcohol consumption',
                priority: 'high'
            });
        }

        if (conditions.includes('obesity')) {
            tips.push({
                category: 'habits',
                tip: 'Keep a food diary to track eating habits',
                priority: 'high'
            });
            tips.push({
                category: 'mental_health',
                tip: 'Address emotional eating patterns',
                priority: 'medium'
            });
        }

        return tips;
    }

    // =========================================================================
    // CONDITION-SPECIFIC RECOMMENDATIONS
    // =========================================================================
    static getObesityRecommendations(prediction, inputData) {
        const riskLevel = prediction?.risk_level || prediction?.class || 'Unknown';
        const recommendations = {
            dietPlan: this.getDietPlan(
                inputData.dietaryPreference || 'non_vegetarian',
                1800, // Default calorie deficit for weight loss
                ['obesity']
            ),
            workoutPlan: this.getWorkoutPlan(
                parseInt(inputData.Age) || 30,
                'beginner',
                ['obesity']
            ),
            lifestyleTips: this.getLifestyleTips(['obesity']),
            medicalAdvice: []
        };

        if (riskLevel.includes('Obesity_Type_II') || riskLevel.includes('Obesity_Type_III')) {
            recommendations.medicalAdvice.push({
                concern: 'High Obesity Risk',
                recommendation: 'Consult with a healthcare provider for a comprehensive weight management plan',
                urgency: 'soon'
            });
        }

        return recommendations;
    }

    static getDiabetesRecommendations(prediction, inputData) {
        const hasDiabetes = prediction?.has_diabetes || prediction?.hasDiabetes;
        const recommendations = {
            dietPlan: this.getDietPlan(
                inputData.dietaryPreference || 'non_vegetarian',
                1800,
                ['diabetes']
            ),
            workoutPlan: this.getWorkoutPlan(
                parseInt(inputData.Age) || 30,
                'beginner',
                ['diabetes']
            ),
            lifestyleTips: this.getLifestyleTips(['diabetes']),
            medicalAdvice: []
        };

        if (hasDiabetes) {
            recommendations.medicalAdvice.push({
                concern: 'Diabetes Risk',
                recommendation: 'Schedule an appointment with an endocrinologist for proper diabetes management',
                urgency: 'soon'
            });
            recommendations.medicalAdvice.push({
                concern: 'Blood Sugar Monitoring',
                recommendation: 'Monitor blood glucose levels regularly and maintain a log',
                urgency: 'routine'
            });
        }

        return recommendations;
    }

    static getHeartRecommendations(prediction, inputData) {
        const hasHeartDisease = prediction?.has_heart_disease || prediction?.hasHeartDisease;
        const recommendations = {
            dietPlan: this.getDietPlan(
                inputData.dietaryPreference || 'non_vegetarian',
                1800,
                ['heart']
            ),
            workoutPlan: this.getWorkoutPlan(
                parseInt(inputData.age || inputData.Age) || 50,
                'beginner',
                ['heart']
            ),
            lifestyleTips: this.getLifestyleTips(['heart']),
            medicalAdvice: []
        };

        if (hasHeartDisease) {
            recommendations.medicalAdvice.push({
                concern: 'Heart Disease Risk',
                recommendation: 'Consult a cardiologist for comprehensive heart health evaluation',
                urgency: 'immediate'
            });
            recommendations.medicalAdvice.push({
                concern: 'Blood Pressure Monitoring',
                recommendation: 'Monitor blood pressure daily and maintain healthy levels',
                urgency: 'routine'
            });
        }

        return recommendations;
    }

    static getCombinedRecommendations(results, inputData) {
        const conditions = [];
        
        // Check obesity condition with severity
        const obesityPred = results.obesity?.prediction;
        let obesitySeverity = 'none';
        if (obesityPred && typeof obesityPred === 'string') {
            if (obesityPred.toLowerCase().includes('obesity_type_iii')) {
                conditions.push('obesity');
                obesitySeverity = 'severe';
            } else if (obesityPred.toLowerCase().includes('obesity_type_ii')) {
                conditions.push('obesity');
                obesitySeverity = 'high';
            } else if (obesityPred.toLowerCase().includes('obesity_type_i')) {
                conditions.push('obesity');
                obesitySeverity = 'moderate';
            } else if (obesityPred.toLowerCase().includes('overweight')) {
                conditions.push('overweight');
                obesitySeverity = 'low';
            } else if (obesityPred.toLowerCase().includes('normal')) {
                obesitySeverity = 'normal';
            } else if (obesityPred.toLowerCase().includes('insufficient')) {
                conditions.push('underweight');
                obesitySeverity = 'underweight';
            }
        }
        
        // Check diabetes condition with probability
        const diabetesPred = results.diabetes?.prediction;
        const diabetesProb = results.diabetes?.probability || 0;
        let diabetesSeverity = 'none';
        if (diabetesPred === 1 || diabetesPred === 'Diabetic' || diabetesPred === true) {
            conditions.push('diabetes');
            diabetesSeverity = diabetesProb > 0.7 ? 'high' : 'moderate';
        }
        
        // Check heart condition with probability
        const heartPred = results.heart?.prediction;
        const heartProb = results.heart?.probability || 0;
        let heartSeverity = 'none';
        if (heartPred === 1 || heartPred === 'Heart Disease' || heartPred === true) {
            conditions.push('heart');
            heartSeverity = heartProb > 0.7 ? 'high' : 'moderate';
        }

        console.log('Detected conditions:', conditions, { obesitySeverity, diabetesSeverity, heartSeverity });

        // Calculate appropriate calories based on conditions
        let targetCalories = 2000;
        if (obesitySeverity === 'severe') targetCalories = 1400;
        else if (obesitySeverity === 'high') targetCalories = 1500;
        else if (obesitySeverity === 'moderate') targetCalories = 1600;
        else if (conditions.includes('overweight')) targetCalories = 1800;
        else if (conditions.includes('underweight')) targetCalories = 2500;
        else if (conditions.includes('diabetes')) targetCalories = 1800;

        // Get personalized diet recommendations
        const dietTips = this.getPersonalizedDietTips(conditions, obesitySeverity, diabetesSeverity, heartSeverity);
        
        // Get personalized workout recommendations
        const age = parseInt(inputData.personalInfo?.age || inputData.Age || inputData.age) || 30;
        const workoutTips = this.getPersonalizedWorkoutTips(conditions, age, obesitySeverity, heartSeverity);
        
        // Get personalized lifestyle tips
        const lifestyleTips = this.getPersonalizedLifestyleTips(conditions, obesitySeverity, diabetesSeverity, heartSeverity);

        // Get diet and workout plans for detailed view
        const dietPlan = this.getDietPlan(
            inputData.personalInfo?.dietaryPreference || inputData.dietaryPreference || 'non_vegetarian',
            targetCalories,
            conditions
        );

        const workoutPlan = this.getWorkoutPlan(age, 'beginner', conditions);

        // Return in format expected by frontend
        return {
            // Dynamic personalized arrays for frontend display
            diet: dietTips,
            workout: workoutTips,
            lifestyle: lifestyleTips,
            // Detailed plans for advanced features
            dietPlan: dietPlan,
            workoutPlan: workoutPlan,
            lifestyleTips: this.getLifestyleTips(conditions),
            medicalAdvice: this.getMedicalAdvice(conditions, results),
            conditions: conditions,
            severity: { obesitySeverity, diabetesSeverity, heartSeverity }
        };
    }

    // =========================================================================
    // PERSONALIZED DYNAMIC RECOMMENDATIONS
    // =========================================================================
    static getPersonalizedDietTips(conditions, obesitySeverity, diabetesSeverity, heartSeverity) {
        const tips = [];

        // No conditions - healthy lifestyle
        if (conditions.length === 0) {
            return [
                '🥗 Maintain balanced diet with all food groups',
                '🍎 Eat 5 servings of fruits and vegetables daily',
                '💧 Drink 8-10 glasses of water daily',
                '🍳 Include lean protein in every meal',
                '🌾 Choose whole grains over refined carbs',
                '🥜 Snack on nuts and seeds in moderation'
            ];
        }

        // Underweight tips
        if (conditions.includes('underweight')) {
            tips.push('🍚 Increase calorie intake with nutrient-dense foods');
            tips.push('🥜 Add healthy fats like nuts, avocados, olive oil');
            tips.push('🍗 Eat protein-rich foods at every meal');
            tips.push('🍌 Have calorie-rich smoothies between meals');
            tips.push('🧀 Include dairy or alternatives for extra calories');
            tips.push('🍞 Choose whole grain breads and pasta');
            return tips;
        }

        // Obesity specific tips based on severity
        if (conditions.includes('obesity')) {
            if (obesitySeverity === 'severe') {
                tips.push('⚠️ Strict portion control - use smaller plates');
                tips.push('🚫 Completely avoid sugary drinks and desserts');
                tips.push('🥬 Fill half your plate with non-starchy vegetables');
                tips.push('⏰ Stop eating 3 hours before bedtime');
                tips.push('📝 Keep a detailed food diary daily');
            } else if (obesitySeverity === 'high') {
                tips.push('📏 Reduce portion sizes by 25%');
                tips.push('🚫 Avoid fried foods and fast food');
                tips.push('🥗 Start meals with salad or soup');
                tips.push('⏰ Eat meals at fixed times daily');
            } else {
                tips.push('📏 Practice mindful eating - eat slowly');
                tips.push('🍽️ Use smaller plates for portion control');
                tips.push('🥗 Include vegetables in every meal');
            }
        }

        if (conditions.includes('overweight')) {
            tips.push('📏 Reduce portion sizes by 15%');
            tips.push('🚶 Walk for 10 mins after each meal');
            tips.push('🥗 Choose salads over heavy sides');
        }

        // Diabetes specific tips
        if (conditions.includes('diabetes')) {
            if (diabetesSeverity === 'high') {
                tips.push('🔴 Strictly avoid refined sugar and sweets');
                tips.push('📊 Monitor carb intake - max 45g per meal');
                tips.push('🍞 Choose only low glycemic index foods');
                tips.push('⏰ Eat at consistent times to regulate blood sugar');
                tips.push('🥦 Non-starchy vegetables should be 50% of meal');
            } else {
                tips.push('🍚 Choose complex carbs over simple carbs');
                tips.push('🍬 Limit sugary foods and beverages');
                tips.push('🥗 Include fiber with every meal');
            }
        }

        // Heart specific tips
        if (conditions.includes('heart')) {
            if (heartSeverity === 'high') {
                tips.push('🧂 Strictly limit sodium to 1500mg/day');
                tips.push('❌ Avoid all processed and packaged foods');
                tips.push('🐟 Eat fatty fish 3x per week for omega-3');
                tips.push('🫒 Use only olive oil for cooking');
                tips.push('🥑 Include heart-healthy fats daily');
            } else {
                tips.push('🧂 Reduce salt intake - avoid added salt');
                tips.push('🐟 Include fish twice a week');
                tips.push('🥜 Snack on unsalted nuts');
            }
        }

        // Ensure minimum tips
        if (tips.length < 4) {
            tips.push('💧 Drink water before meals');
            tips.push('🍽️ Chew food thoroughly - 20 times');
        }

        return tips.slice(0, 8);
    }

    static getPersonalizedWorkoutTips(conditions, age, obesitySeverity, heartSeverity) {
        const tips = [];

        // Age-based adjustments
        const isYoung = age < 30;
        const isMiddle = age >= 30 && age < 50;
        const isSenior = age >= 50;

        // No conditions - fitness based
        if (conditions.length === 0) {
            if (isYoung) {
                return [
                    '🏃 Jogging or running - 30 mins, 5x/week',
                    '💪 Strength training - 45 mins, 3x/week',
                    '🏋️ HIIT workout - 20 mins, 2x/week',
                    '🧘 Yoga or stretching - 20 mins daily',
                    '🚴 Cycling or swimming - 45 mins, 2x/week'
                ];
            } else if (isMiddle) {
                return [
                    '🚶 Brisk walking - 40 mins, 5x/week',
                    '💪 Moderate weight training - 30 mins, 3x/week',
                    '🏊 Swimming - 30 mins, 2x/week',
                    '🧘 Yoga - 30 mins, 3x/week',
                    '🚴 Light cycling - 30 mins, 2x/week'
                ];
            } else {
                return [
                    '🚶 Walking - 30 mins, daily',
                    '🧘 Chair yoga - 20 mins, daily',
                    '🏊 Water aerobics - 30 mins, 3x/week',
                    '⚖️ Balance exercises - 15 mins, daily',
                    '🤸 Light stretching - 15 mins, twice daily'
                ];
            }
        }

        // Heart condition - gentle exercises
        if (conditions.includes('heart')) {
            if (heartSeverity === 'high') {
                tips.push('⚠️ Consult doctor before starting exercise');
                tips.push('🚶 Slow walking only - 15 mins, 2x/day');
                tips.push('🧘 Deep breathing exercises - 10 mins, 3x/day');
                tips.push('🪑 Seated exercises - 15 mins, daily');
                tips.push('⏸️ Rest immediately if breathless');
                return tips;
            } else {
                tips.push('🚶 Light walking - 20 mins, daily');
                tips.push('🧘 Gentle yoga - 20 mins, 3x/week');
                tips.push('💓 Monitor heart rate during exercise');
            }
        }

        // Obesity - low impact
        if (conditions.includes('obesity')) {
            if (obesitySeverity === 'severe') {
                tips.push('🏊 Swimming or water walking - 30 mins, 5x/week');
                tips.push('🚶 Walking on flat ground - 20 mins, twice daily');
                tips.push('🪑 Seated exercises - 20 mins, daily');
                tips.push('🧘 Chair yoga - 15 mins, daily');
                tips.push('⚠️ Avoid high-impact activities');
            } else if (obesitySeverity === 'high') {
                tips.push('🚶 Brisk walking - 30 mins, daily');
                tips.push('🏊 Swimming - 30 mins, 3x/week');
                tips.push('🚴 Stationary cycling - 20 mins, 4x/week');
                tips.push('💪 Light resistance training - 20 mins, 3x/week');
            } else {
                tips.push('🚶 Walking - 40 mins, 5x/week');
                tips.push('🏋️ Bodyweight exercises - 30 mins, 3x/week');
                tips.push('🚴 Cycling - 30 mins, 3x/week');
            }
        }

        if (conditions.includes('overweight')) {
            tips.push('🚶 Brisk walking - 30 mins, 5x/week');
            tips.push('💪 Light strength training - 25 mins, 3x/week');
            tips.push('🧘 Active yoga - 30 mins, 2x/week');
        }

        // Diabetes - consistent exercise
        if (conditions.includes('diabetes')) {
            tips.push('⏰ Exercise at same time daily for blood sugar control');
            tips.push('🚶 Post-meal walk - 15 mins after each meal');
            if (!conditions.includes('heart') && !conditions.includes('obesity')) {
                tips.push('🏋️ Resistance training - 20 mins, 3x/week');
            }
        }

        // Senior adjustments
        if (isSenior && tips.length < 4) {
            tips.push('⚖️ Balance exercises - 10 mins, daily');
            tips.push('🤸 Gentle stretching - morning and evening');
        }

        // Ensure minimum tips
        if (tips.length < 4) {
            tips.push('🧘 Stretching - 10 mins daily');
            tips.push('🚶 Walking - 30 mins daily');
        }

        return tips.slice(0, 6);
    }

    static getPersonalizedLifestyleTips(conditions, obesitySeverity, diabetesSeverity, heartSeverity) {
        const tips = [];

        // No conditions
        if (conditions.length === 0) {
            return [
                '😴 Get 7-8 hours of quality sleep nightly',
                '💧 Stay hydrated throughout the day',
                '🧘 Practice stress management techniques',
                '👥 Maintain active social connections',
                '🌳 Spend 30 mins outdoors in nature daily',
                '📱 Limit screen time before bed'
            ];
        }

        // Heart condition lifestyle
        if (conditions.includes('heart')) {
            tips.push('🩺 Monitor blood pressure twice daily');
            tips.push('💊 Take prescribed medications on time');
            tips.push('🚭 Absolutely no smoking or tobacco');
            tips.push('🍷 Completely avoid alcohol');
            tips.push('😰 Avoid stressful situations when possible');
            if (heartSeverity === 'high') {
                tips.push('⚠️ Keep emergency contacts readily available');
                tips.push('🏥 Schedule regular cardiac checkups');
            }
        }

        // Diabetes lifestyle
        if (conditions.includes('diabetes')) {
            tips.push('🩸 Check blood sugar as advised by doctor');
            tips.push('💊 Never skip diabetes medications');
            tips.push('🦶 Check feet daily for any wounds');
            tips.push('😴 Maintain consistent sleep schedule');
            if (diabetesSeverity === 'high') {
                tips.push('🍬 Carry glucose tablets for emergencies');
                tips.push('📋 Keep a blood sugar log');
            }
        }

        // Obesity lifestyle
        if (conditions.includes('obesity') || conditions.includes('overweight')) {
            tips.push('📝 Track what you eat in a food diary');
            tips.push('⚖️ Weigh yourself weekly at same time');
            tips.push('🍽️ Plan meals in advance for the week');
            tips.push('🛒 Don\'t grocery shop when hungry');
            if (obesitySeverity === 'severe' || obesitySeverity === 'high') {
                tips.push('🧠 Address emotional eating triggers');
                tips.push('👨‍⚕️ Consider professional nutrition counseling');
            }
        }

        // Underweight lifestyle
        if (conditions.includes('underweight')) {
            tips.push('🍽️ Eat 5-6 smaller meals throughout day');
            tips.push('💪 Focus on strength training to build muscle');
            tips.push('😴 Get adequate rest for recovery');
        }

        // Common tips if space remains
        if (tips.length < 5) {
            tips.push('😴 Prioritize 7-8 hours of quality sleep');
            tips.push('🧘 Practice deep breathing for 5 mins daily');
        }

        return tips.slice(0, 7);
    }

    static getMedicalAdvice(conditions, results) {
        const advice = [];

        if (conditions.length === 0) {
            advice.push({
                concern: 'General Health',
                recommendation: 'Maintain your healthy lifestyle with regular checkups',
                urgency: 'routine'
            });
        }

        if (conditions.length >= 2) {
            advice.push({
                concern: 'Multiple Health Risks',
                recommendation: 'Schedule a comprehensive health checkup with your physician',
                urgency: 'soon'
            });
        }

        return advice;
    }
}

module.exports = RecommendationEngine;
