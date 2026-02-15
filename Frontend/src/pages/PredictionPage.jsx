/**
 * =============================================================================
 * Prediction Page - Multi-Step Health Assessment Form
 * =============================================================================
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Activity, 
  Heart, 
  Droplet, 
  ArrowRight, 
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useHealth } from '../context/HealthContext';
import { predictAPI } from '../services/api';

const PredictionPage = () => {
  const navigate = useNavigate();
  const { 
    healthData, 
    updatePersonalInfo, 
    updateObesityData, 
    updateDiabetesData, 
    updateHeartData,
    setPredictions,
    setRecommendations,
    setLoading,
    loading
  } = useHealth();

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});

  const totalSteps = 4;

  // Form data state
  const [formData, setFormData] = useState({
    // Personal Info
    gender: healthData.personalInfo.gender || '',
    age: healthData.personalInfo.age || '',
    height: healthData.personalInfo.height || '',
    weight: healthData.personalInfo.weight || '',
    activityLevel: healthData.personalInfo.activityLevel || 'moderately_active',
    dietaryPreference: healthData.personalInfo.dietaryPreference || 'non_vegetarian',

    // Obesity Factors
    familyHistoryWithOverweight: 'yes',
    favc: 'yes',
    fcvc: '2',
    ncp: '3',
    caec: 'Sometimes',
    smoke: 'no',
    ch2o: '2',
    scc: 'no',
    faf: '1',
    tue: '1',
    calc: 'Sometimes',
    mtrans: 'Public_Transportation',

    // Diabetes Factors
    pregnancies: '0',
    glucose: '100',
    bloodPressure: '70',
    skinThickness: '20',
    insulin: '80',
    bmi: '',
    diabetesPedigreeFunction: '0.5',

    // Heart Disease Factors
    chestPainType: 'ATA',
    restingBP: '120',
    cholesterol: '200',
    fastingBS: '0',
    restingECG: 'Normal',
    maxHR: '150',
    exerciseAngina: 'N',
    oldpeak: '0',
    stSlope: 'Up'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep = () => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.gender) newErrors.gender = 'Please select gender';
      if (!formData.age || formData.age < 1 || formData.age > 120) {
        newErrors.age = 'Please enter a valid age (1-120)';
      }
      if (!formData.height || formData.height < 50 || formData.height > 250) {
        newErrors.height = 'Please enter a valid height (50-250 cm)';
      }
      if (!formData.weight || formData.weight < 20 || formData.weight > 500) {
        newErrors.weight = 'Please enter a valid weight (20-500 kg)';
      }
    }

    if (currentStep === 2) {
      if (!formData.fcvc) newErrors.fcvc = 'Please select vegetable consumption';
      if (!formData.ch2o) newErrors.ch2o = 'Please select water intake';
      if (!formData.faf) newErrors.faf = 'Please select physical activity';
    }

    if (currentStep === 3) {
      if (!formData.glucose || formData.glucose < 0) {
        newErrors.glucose = 'Please enter a valid glucose level';
      }
      if (!formData.bloodPressure || formData.bloodPressure < 0) {
        newErrors.bloodPressure = 'Please enter a valid blood pressure';
      }
    }

    if (currentStep === 4) {
      if (!formData.cholesterol || formData.cholesterol < 0) {
        newErrors.cholesterol = 'Please enter a valid cholesterol level';
      }
      if (!formData.maxHR || formData.maxHR < 60 || formData.maxHR > 220) {
        newErrors.maxHR = 'Please enter a valid max heart rate (60-220)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const calculateBMI = () => {
    const heightM = parseFloat(formData.height) / 100;
    const weight = parseFloat(formData.weight);
    if (heightM > 0 && weight > 0) {
      return (weight / (heightM * heightM)).toFixed(2);
    }
    return '0';
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setLoading(true);
    const bmi = calculateBMI();

    try {
      // Prepare combined data
      const combinedData = {
        personalInfo: {
          gender: formData.gender,
          age: parseInt(formData.age),
          height: parseFloat(formData.height),
          weight: parseFloat(formData.weight),
          bmi: parseFloat(bmi),
          activityLevel: formData.activityLevel,
          dietaryPreference: formData.dietaryPreference
        },
        obesityData: {
          Gender: formData.gender === 'male' ? 'Male' : 'Female',
          Age: parseFloat(formData.age),
          Height: parseFloat(formData.height) / 100, // Convert to meters
          Weight: parseFloat(formData.weight),
          family_history_with_overweight: formData.familyHistoryWithOverweight,
          FAVC: formData.favc,
          FCVC: parseFloat(formData.fcvc),
          NCP: parseFloat(formData.ncp),
          CAEC: formData.caec,
          SMOKE: formData.smoke,
          CH2O: parseFloat(formData.ch2o),
          SCC: formData.scc,
          FAF: parseFloat(formData.faf),
          TUE: parseFloat(formData.tue),
          CALC: formData.calc,
          MTRANS: formData.mtrans
        },
        diabetesData: {
          Pregnancies: parseInt(formData.pregnancies),
          Glucose: parseFloat(formData.glucose),
          BloodPressure: parseFloat(formData.bloodPressure),
          SkinThickness: parseFloat(formData.skinThickness),
          Insulin: parseFloat(formData.insulin),
          BMI: parseFloat(bmi),
          DiabetesPedigreeFunction: parseFloat(formData.diabetesPedigreeFunction),
          Age: parseInt(formData.age)
        },
        heartData: {
          Age: parseInt(formData.age),
          Sex: formData.gender === 'male' ? 'M' : 'F',
          ChestPainType: formData.chestPainType,
          RestingBP: parseInt(formData.restingBP),
          Cholesterol: parseInt(formData.cholesterol),
          FastingBS: parseInt(formData.fastingBS),
          RestingECG: formData.restingECG,
          MaxHR: parseInt(formData.maxHR),
          ExerciseAngina: formData.exerciseAngina,
          Oldpeak: parseFloat(formData.oldpeak),
          ST_Slope: formData.stSlope
        }
      };

      // Make API call
      const response = await predictAPI.combined(combinedData);

      if (response.data.success) {
        setPredictions(response.data.predictions);
        setRecommendations(response.data.recommendations);
        
        // Update context with form data
        updatePersonalInfo(combinedData.personalInfo);
        updateObesityData(combinedData.obesityData);
        updateDiabetesData(combinedData.diabetesData);
        updateHeartData(combinedData.heartData);

        toast.success('Health assessment completed!');
        navigate('/results');
      } else {
        toast.error(response.data.message || 'Failed to get predictions');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error(error.response?.data?.message || 'Failed to process health data');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, title: 'Personal Info', icon: User },
    { number: 2, title: 'Lifestyle', icon: Activity },
    { number: 3, title: 'Diabetes', icon: Droplet },
    { number: 4, title: 'Heart Health', icon: Heart }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Health Assessment</h1>
          <p className="text-gray-600 mt-2">Complete all steps for a comprehensive health analysis</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <React.Fragment key={step.number}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isActive
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <Icon className="h-6 w-6" />}
                    </div>
                    <span className={`mt-2 text-sm font-medium ${
                      isActive ? 'text-primary-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 rounded ${
                      currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <AnimatePresence mode="wait">
            {/* Step 1: Personal Info */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <User className="h-5 w-5 mr-2 text-primary-600" />
                  Personal Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <div className="flex gap-4">
                      {['male', 'female'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => handleInputChange({ target: { name: 'gender', value: g }})}
                          className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                            formData.gender === g
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {g.charAt(0).toUpperCase() + g.slice(1)}
                        </button>
                      ))}
                    </div>
                    {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender}</p>}
                  </div>

                  {/* Age */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age (years) *</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      placeholder="25"
                      className="input-field"
                      min="1"
                      max="120"
                    />
                    {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
                  </div>

                  {/* Height */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm) *</label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleInputChange}
                      placeholder="170"
                      className="input-field"
                      min="50"
                      max="250"
                    />
                    {errors.height && <p className="text-red-500 text-sm mt-1">{errors.height}</p>}
                  </div>

                  {/* Weight */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg) *</label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      placeholder="70"
                      className="input-field"
                      min="20"
                      max="500"
                    />
                    {errors.weight && <p className="text-red-500 text-sm mt-1">{errors.weight}</p>}
                  </div>

                  {/* Activity Level */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
                    <select
                      name="activityLevel"
                      value={formData.activityLevel}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="sedentary">Sedentary (little or no exercise)</option>
                      <option value="lightly_active">Lightly Active (1-3 days/week)</option>
                      <option value="moderately_active">Moderately Active (3-5 days/week)</option>
                      <option value="very_active">Very Active (6-7 days/week)</option>
                      <option value="extra_active">Extra Active (very hard exercise)</option>
                    </select>
                  </div>

                  {/* Dietary Preference */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Preference</label>
                    <select
                      name="dietaryPreference"
                      value={formData.dietaryPreference}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="vegetarian">Vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="non_vegetarian">Non-Vegetarian</option>
                      <option value="pescatarian">Pescatarian</option>
                    </select>
                  </div>
                </div>

                {/* BMI Display */}
                {formData.height && formData.weight && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Calculated BMI:</strong> {calculateBMI()} kg/m²
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 2: Lifestyle & Obesity Factors */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-primary-600" />
                  Lifestyle & Habits
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Family History */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Family history of overweight?
                    </label>
                    <select
                      name="familyHistoryWithOverweight"
                      value={formData.familyHistoryWithOverweight}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* High Caloric Food */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frequent consumption of high caloric food?
                    </label>
                    <select
                      name="favc"
                      value={formData.favc}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Vegetable Consumption */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vegetable consumption (1-3 servings/day) *
                    </label>
                    <select
                      name="fcvc"
                      value={formData.fcvc}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="1">1 - Rarely</option>
                      <option value="2">2 - Sometimes</option>
                      <option value="3">3 - Always</option>
                    </select>
                    {errors.fcvc && <p className="text-red-500 text-sm mt-1">{errors.fcvc}</p>}
                  </div>

                  {/* Meals per Day */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Main meals per day
                    </label>
                    <select
                      name="ncp"
                      value={formData.ncp}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="1">1 meal</option>
                      <option value="2">2 meals</option>
                      <option value="3">3 meals</option>
                      <option value="4">More than 3 meals</option>
                    </select>
                  </div>

                  {/* Eating Between Meals */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Eating between meals
                    </label>
                    <select
                      name="caec"
                      value={formData.caec}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="no">Never</option>
                      <option value="Sometimes">Sometimes</option>
                      <option value="Frequently">Frequently</option>
                      <option value="Always">Always</option>
                    </select>
                  </div>

                  {/* Smoking */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Do you smoke?
                    </label>
                    <select
                      name="smoke"
                      value={formData.smoke}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </div>

                  {/* Water Intake */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Daily water intake (liters) *
                    </label>
                    <select
                      name="ch2o"
                      value={formData.ch2o}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="1">Less than 1L</option>
                      <option value="2">1-2L</option>
                      <option value="3">More than 2L</option>
                    </select>
                    {errors.ch2o && <p className="text-red-500 text-sm mt-1">{errors.ch2o}</p>}
                  </div>

                  {/* Physical Activity */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Physical activity (days/week) *
                    </label>
                    <select
                      name="faf"
                      value={formData.faf}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="0">0 - No exercise</option>
                      <option value="1">1-2 days</option>
                      <option value="2">3-4 days</option>
                      <option value="3">5+ days</option>
                    </select>
                    {errors.faf && <p className="text-red-500 text-sm mt-1">{errors.faf}</p>}
                  </div>

                  {/* Screen Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Time using technology devices (hours/day)
                    </label>
                    <select
                      name="tue"
                      value={formData.tue}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="0">0-2 hours</option>
                      <option value="1">2-4 hours</option>
                      <option value="2">More than 4 hours</option>
                    </select>
                  </div>

                  {/* Alcohol */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alcohol consumption
                    </label>
                    <select
                      name="calc"
                      value={formData.calc}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="no">Never</option>
                      <option value="Sometimes">Sometimes</option>
                      <option value="Frequently">Frequently</option>
                      <option value="Always">Daily</option>
                    </select>
                  </div>

                  {/* Transportation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary mode of transportation
                    </label>
                    <select
                      name="mtrans"
                      value={formData.mtrans}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="Walking">Walking</option>
                      <option value="Bike">Bike</option>
                      <option value="Public_Transportation">Public Transportation</option>
                      <option value="Motorbike">Motorbike</option>
                      <option value="Automobile">Car</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Diabetes Factors */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Droplet className="h-5 w-5 mr-2 text-primary-600" />
                  Diabetes Risk Factors
                </h2>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
                    <p className="text-sm text-yellow-700">
                      If you don't know these values, you can use the default values or get them from a recent blood test.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pregnancies (for females) */}
                  {formData.gender === 'female' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Pregnancies
                      </label>
                      <input
                        type="number"
                        name="pregnancies"
                        value={formData.pregnancies}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="input-field"
                        min="0"
                        max="20"
                      />
                    </div>
                  )}

                  {/* Glucose */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Glucose Level (mg/dL) *
                    </label>
                    <input
                      type="number"
                      name="glucose"
                      value={formData.glucose}
                      onChange={handleInputChange}
                      placeholder="100"
                      className="input-field"
                      min="0"
                      max="300"
                    />
                    <p className="text-xs text-gray-500 mt-1">Normal: 70-100 mg/dL (fasting)</p>
                    {errors.glucose && <p className="text-red-500 text-sm mt-1">{errors.glucose}</p>}
                  </div>

                  {/* Blood Pressure */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Blood Pressure (mm Hg) *
                    </label>
                    <input
                      type="number"
                      name="bloodPressure"
                      value={formData.bloodPressure}
                      onChange={handleInputChange}
                      placeholder="70"
                      className="input-field"
                      min="0"
                      max="200"
                    />
                    <p className="text-xs text-gray-500 mt-1">Diastolic - Normal: 60-80 mm Hg</p>
                    {errors.bloodPressure && <p className="text-red-500 text-sm mt-1">{errors.bloodPressure}</p>}
                  </div>

                  {/* Skin Thickness */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Skin Thickness (mm)
                    </label>
                    <input
                      type="number"
                      name="skinThickness"
                      value={formData.skinThickness}
                      onChange={handleInputChange}
                      placeholder="20"
                      className="input-field"
                      min="0"
                      max="100"
                    />
                    <p className="text-xs text-gray-500 mt-1">Triceps skin fold - Normal: 10-50 mm</p>
                  </div>

                  {/* Insulin */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Insulin Level (μU/mL)
                    </label>
                    <input
                      type="number"
                      name="insulin"
                      value={formData.insulin}
                      onChange={handleInputChange}
                      placeholder="80"
                      className="input-field"
                      min="0"
                      max="1000"
                    />
                    <p className="text-xs text-gray-500 mt-1">Normal: 16-166 μU/mL</p>
                  </div>

                  {/* Diabetes Pedigree Function */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Diabetes Pedigree Function
                    </label>
                    <input
                      type="number"
                      name="diabetesPedigreeFunction"
                      value={formData.diabetesPedigreeFunction}
                      onChange={handleInputChange}
                      placeholder="0.5"
                      className="input-field"
                      min="0"
                      max="2.5"
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500 mt-1">Family history score (0.0 - 2.5)</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Heart Disease Factors */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Heart className="h-5 w-5 mr-2 text-primary-600" />
                  Heart Health Factors
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Chest Pain Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chest Pain Type
                    </label>
                    <select
                      name="chestPainType"
                      value={formData.chestPainType}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="TA">Typical Angina</option>
                      <option value="ATA">Atypical Angina</option>
                      <option value="NAP">Non-Anginal Pain</option>
                      <option value="ASY">Asymptomatic</option>
                    </select>
                  </div>

                  {/* Resting BP */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resting Blood Pressure (mm Hg)
                    </label>
                    <input
                      type="number"
                      name="restingBP"
                      value={formData.restingBP}
                      onChange={handleInputChange}
                      placeholder="120"
                      className="input-field"
                      min="80"
                      max="200"
                    />
                    <p className="text-xs text-gray-500 mt-1">Systolic - Normal: 90-120 mm Hg</p>
                  </div>

                  {/* Cholesterol */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cholesterol (mg/dL) *
                    </label>
                    <input
                      type="number"
                      name="cholesterol"
                      value={formData.cholesterol}
                      onChange={handleInputChange}
                      placeholder="200"
                      className="input-field"
                      min="0"
                      max="600"
                    />
                    <p className="text-xs text-gray-500 mt-1">Normal: below 200 mg/dL</p>
                    {errors.cholesterol && <p className="text-red-500 text-sm mt-1">{errors.cholesterol}</p>}
                  </div>

                  {/* Fasting Blood Sugar */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fasting Blood Sugar &gt; 120 mg/dL?
                    </label>
                    <select
                      name="fastingBS"
                      value={formData.fastingBS}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="0">No</option>
                      <option value="1">Yes</option>
                    </select>
                  </div>

                  {/* Resting ECG */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resting ECG Results
                    </label>
                    <select
                      name="restingECG"
                      value={formData.restingECG}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="Normal">Normal</option>
                      <option value="ST">ST-T Wave Abnormality</option>
                      <option value="LVH">Left Ventricular Hypertrophy</option>
                    </select>
                  </div>

                  {/* Max Heart Rate */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Heart Rate *
                    </label>
                    <input
                      type="number"
                      name="maxHR"
                      value={formData.maxHR}
                      onChange={handleInputChange}
                      placeholder="150"
                      className="input-field"
                      min="60"
                      max="220"
                    />
                    <p className="text-xs text-gray-500 mt-1">During exercise (60-220 bpm)</p>
                    {errors.maxHR && <p className="text-red-500 text-sm mt-1">{errors.maxHR}</p>}
                  </div>

                  {/* Exercise Angina */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Exercise-Induced Angina?
                    </label>
                    <select
                      name="exerciseAngina"
                      value={formData.exerciseAngina}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="N">No</option>
                      <option value="Y">Yes</option>
                    </select>
                  </div>

                  {/* Oldpeak */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ST Depression (Oldpeak)
                    </label>
                    <input
                      type="number"
                      name="oldpeak"
                      value={formData.oldpeak}
                      onChange={handleInputChange}
                      placeholder="0"
                      className="input-field"
                      min="-5"
                      max="10"
                      step="0.1"
                    />
                    <p className="text-xs text-gray-500 mt-1">ST segment depression value</p>
                  </div>

                  {/* ST Slope */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ST Slope
                    </label>
                    <select
                      name="stSlope"
                      value={formData.stSlope}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="Up">Upsloping</option>
                      <option value="Flat">Flat</option>
                      <option value="Down">Downsloping</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Previous
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={nextStep}
                className="flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-all"
              >
                Next Step
                <ArrowRight className="h-5 w-5 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Get Results
                    <CheckCircle2 className="h-5 w-5 ml-2" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;
