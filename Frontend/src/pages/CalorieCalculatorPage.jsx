/**
 * =============================================================================
 * Calorie Calculator Page
 * =============================================================================
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calculator, 
  Flame, 
  Target, 
  Scale,
  Activity,
  TrendingDown,
  TrendingUp,
  Minus,
  Info
} from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import toast from 'react-hot-toast';

const CalorieCalculatorPage = () => {
  const { healthData, setCalorieData, calorieData } = useHealth();

  const [formData, setFormData] = useState({
    gender: healthData.personalInfo.gender || 'male',
    age: healthData.personalInfo.age || '',
    weight: healthData.personalInfo.weight || '',
    height: healthData.personalInfo.height || '',
    activityLevel: healthData.personalInfo.activityLevel || 'moderately_active'
  });

  const [results, setResults] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState('maintain');

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary', description: 'Little or no exercise', multiplier: 1.2 },
    { value: 'lightly_active', label: 'Lightly Active', description: 'Light exercise 1-3 days/week', multiplier: 1.375 },
    { value: 'moderately_active', label: 'Moderately Active', description: 'Moderate exercise 3-5 days/week', multiplier: 1.55 },
    { value: 'very_active', label: 'Very Active', description: 'Hard exercise 6-7 days/week', multiplier: 1.725 },
    { value: 'extra_active', label: 'Extra Active', description: 'Very hard exercise & physical job', multiplier: 1.9 }
  ];

  const goals = [
    { id: 'extreme_loss', label: 'Extreme Loss', description: '-1 kg/week', factor: 0.75, icon: TrendingDown, color: 'text-red-600 bg-red-50' },
    { id: 'moderate_loss', label: 'Moderate Loss', description: '-0.5 kg/week', factor: 0.85, icon: TrendingDown, color: 'text-orange-600 bg-orange-50' },
    { id: 'mild_loss', label: 'Mild Loss', description: '-0.25 kg/week', factor: 0.925, icon: TrendingDown, color: 'text-yellow-600 bg-yellow-50' },
    { id: 'maintain', label: 'Maintain', description: 'Keep current weight', factor: 1, icon: Minus, color: 'text-green-600 bg-green-50' },
    { id: 'mild_gain', label: 'Mild Gain', description: '+0.25 kg/week', factor: 1.075, icon: TrendingUp, color: 'text-blue-600 bg-blue-50' },
    { id: 'moderate_gain', label: 'Moderate Gain', description: '+0.5 kg/week', factor: 1.15, icon: TrendingUp, color: 'text-purple-600 bg-purple-50' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateCalories = () => {
    const { gender, age, weight, height, activityLevel } = formData;

    // Validate inputs
    if (!age || !weight || !height) {
      toast.error('Please fill in all fields');
      return;
    }

    const ageNum = parseFloat(age);
    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);

    if (ageNum <= 0 || weightNum <= 0 || heightNum <= 0) {
      toast.error('Please enter valid positive numbers');
      return;
    }

    // Calculate BMR using Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
      // BMR for men = (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) + 5
      bmr = (10 * weightNum) + (6.25 * heightNum) - (5 * ageNum) + 5;
    } else {
      // BMR for women = (10 × weight in kg) + (6.25 × height in cm) − (5 × age in years) − 161
      bmr = (10 * weightNum) + (6.25 * heightNum) - (5 * ageNum) - 161;
    }

    // Get activity multiplier
    const activity = activityLevels.find(a => a.value === activityLevel);
    const activityMultiplier = activity ? activity.multiplier : 1.55;

    // Calculate TDEE (Total Daily Energy Expenditure)
    const tdee = bmr * activityMultiplier;

    // Calculate BMI
    const bmi = weightNum / Math.pow(heightNum / 100, 2);

    // Calculate goal-based calories
    const goalCalories = {};
    goals.forEach(goal => {
      goalCalories[goal.id] = Math.round(tdee * goal.factor);
    });

    // Calculate macros for selected goal
    const selectedCalories = goalCalories[selectedGoal];
    const macros = {
      protein: Math.round((selectedCalories * 0.25) / 4), // 25% of calories, 4 cal/g
      carbs: Math.round((selectedCalories * 0.50) / 4),   // 50% of calories, 4 cal/g
      fat: Math.round((selectedCalories * 0.25) / 9)      // 25% of calories, 9 cal/g
    };

    const calculatedResults = {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      bmi: bmi.toFixed(1),
      goalCalories,
      macros,
      selectedGoal,
      selectedCalories
    };

    setResults(calculatedResults);
    setCalorieData(calculatedResults);
    toast.success('Calories calculated successfully!');
  };

  useEffect(() => {
    if (results) {
      const selectedCalories = results.goalCalories[selectedGoal];
      const macros = {
        protein: Math.round((selectedCalories * 0.25) / 4),
        carbs: Math.round((selectedCalories * 0.50) / 4),
        fat: Math.round((selectedCalories * 0.25) / 9)
      };
      setResults(prev => ({
        ...prev,
        selectedGoal,
        selectedCalories,
        macros
      }));
    }
  }, [selectedGoal]);

  const getBMICategory = (bmi) => {
    const bmiNum = parseFloat(bmi);
    if (bmiNum < 18.5) return { label: 'Underweight', color: 'text-blue-600' };
    if (bmiNum < 25) return { label: 'Normal', color: 'text-green-600' };
    if (bmiNum < 30) return { label: 'Overweight', color: 'text-yellow-600' };
    return { label: 'Obese', color: 'text-red-600' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">Calorie Calculator</h1>
          <p className="text-gray-600 mt-2">
            Calculate your daily calorie needs using the Mifflin-St Jeor equation
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
              <Calculator className="h-5 w-5 mr-2 text-orange-600" />
              Your Details
            </h2>

            <div className="space-y-5">
              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <div className="flex gap-4">
                  {['male', 'female'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleInputChange({ target: { name: 'gender', value: g }})}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all font-medium ${
                        formData.gender === g
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      {g === 'male' ? '👨 Male' : '👩 Female'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age (years)</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="25"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  min="10"
                  max="100"
                />
              </div>

              {/* Weight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="70"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  min="20"
                  max="300"
                />
              </div>

              {/* Height */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="170"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  min="100"
                  max="250"
                />
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
                <select
                  name="activityLevel"
                  value={formData.activityLevel}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  {activityLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label} - {level.description}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={calculateCalories}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center"
              >
                <Flame className="h-5 w-5 mr-2" />
                Calculate Calories
              </button>
            </div>

            {/* Formula Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <div className="flex items-start">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium mb-1">Mifflin-St Jeor Equation:</p>
                  <p className="text-xs">
                    Male: (10 × weight) + (6.25 × height) − (5 × age) + 5<br/>
                    Female: (10 × weight) + (6.25 × height) − (5 × age) − 161
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {results ? (
              <>
                {/* Main Stats */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <Flame className="h-5 w-5 mr-2 text-orange-600" />
                    Your Results
                  </h2>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-orange-50 rounded-xl">
                      <p className="text-2xl font-bold text-orange-600">{results.bmr}</p>
                      <p className="text-xs text-gray-600">BMR (kcal)</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-xl">
                      <p className="text-2xl font-bold text-red-600">{results.tdee}</p>
                      <p className="text-xs text-gray-600">TDEE (kcal)</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <p className={`text-2xl font-bold ${getBMICategory(results.bmi).color}`}>
                        {results.bmi}
                      </p>
                      <p className="text-xs text-gray-600">BMI ({getBMICategory(results.bmi).label})</p>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-600">
                      <strong>BMR</strong> = Basal Metabolic Rate (calories burned at rest)<br/>
                      <strong>TDEE</strong> = Total Daily Energy Expenditure (including activity)
                    </p>
                  </div>
                </div>

                {/* Goal Selection */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <Target className="h-5 w-5 mr-2 text-orange-600" />
                    Choose Your Goal
                  </h2>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {goals.map((goal) => {
                      const Icon = goal.icon;
                      return (
                        <button
                          key={goal.id}
                          onClick={() => setSelectedGoal(goal.id)}
                          className={`p-3 rounded-xl border-2 transition-all text-left ${
                            selectedGoal === goal.id
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`inline-flex p-1.5 rounded-lg ${goal.color} mb-2`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <p className="font-medium text-gray-800 text-sm">{goal.label}</p>
                          <p className="text-xs text-gray-500">{goal.description}</p>
                          <p className="text-lg font-bold text-gray-900 mt-1">
                            {results.goalCalories[goal.id]}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Macros */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Daily Macros for {results.selectedCalories} kcal
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Protein (25%)</span>
                        <span className="font-medium">{results.macros.protein}g</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: '25%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Carbohydrates (50%)</span>
                        <span className="font-medium">{results.macros.carbs}g</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '50%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Fat (25%)</span>
                        <span className="font-medium">{results.macros.fat}g</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500 rounded-full" style={{ width: '25%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <Scale className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Results Yet</h3>
                <p className="text-gray-500">
                  Enter your details and click "Calculate Calories" to see your personalized results.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white"
        >
          <h3 className="text-lg font-semibold mb-4">💡 Tips for Success</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/20 rounded-xl p-4">
              <p className="font-medium mb-1">Track Your Food</p>
              <p className="text-sm text-white/80">Use a food diary to monitor your daily intake</p>
            </div>
            <div className="bg-white/20 rounded-xl p-4">
              <p className="font-medium mb-1">Stay Consistent</p>
              <p className="text-sm text-white/80">Small daily habits lead to big results over time</p>
            </div>
            <div className="bg-white/20 rounded-xl p-4">
              <p className="font-medium mb-1">Adjust as Needed</p>
              <p className="text-sm text-white/80">Recalculate every 4-6 weeks as your weight changes</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CalorieCalculatorPage;
