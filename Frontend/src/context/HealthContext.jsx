/**
 * =============================================================================
 * Health Context - Global State Management
 * =============================================================================
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

const HealthContext = createContext();

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
};

export const HealthProvider = ({ children }) => {
  // User data
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Health data
  const [healthData, setHealthData] = useState({
    personalInfo: {
      gender: '',
      age: '',
      height: '',
      weight: '',
      activityLevel: 'moderately_active',
      dietaryPreference: 'non_vegetarian'
    },
    obesityData: {},
    diabetesData: {},
    heartData: {}
  });

  // Prediction results
  const [predictions, setPredictions] = useState(null);
  const [recommendations, setRecommendations] = useState(null);

  // Water tracking
  const [waterIntake, setWaterIntake] = useState({
    dailyGoal: 2500,
    currentIntake: 0,
    entries: []
  });

  // Calorie data
  const [calorieData, setCalorieData] = useState(null);

  // Weekly progress
  const [weeklyProgress, setWeeklyProgress] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(false);

  // Load saved data from localStorage
  useEffect(() => {
    const savedHealthData = localStorage.getItem('healthData');
    const savedPredictions = localStorage.getItem('predictions');
    const savedWaterIntake = localStorage.getItem('waterIntake');

    if (savedHealthData) {
      try {
        setHealthData(JSON.parse(savedHealthData));
      } catch (e) {
        console.error('Error loading health data:', e);
      }
    }

    if (savedPredictions) {
      try {
        setPredictions(JSON.parse(savedPredictions));
      } catch (e) {
        console.error('Error loading predictions:', e);
      }
    }

    if (savedWaterIntake) {
      try {
        const saved = JSON.parse(savedWaterIntake);
        // Reset if it's a new day
        const today = new Date().toDateString();
        if (saved.date === today) {
          setWaterIntake(saved);
        }
      } catch (e) {
        console.error('Error loading water intake:', e);
      }
    }
  }, []);

  // Save health data to localStorage
  useEffect(() => {
    localStorage.setItem('healthData', JSON.stringify(healthData));
  }, [healthData]);

  // Save predictions to localStorage
  useEffect(() => {
    if (predictions) {
      localStorage.setItem('predictions', JSON.stringify(predictions));
    }
  }, [predictions]);

  // Save water intake to localStorage
  useEffect(() => {
    localStorage.setItem('waterIntake', JSON.stringify({
      ...waterIntake,
      date: new Date().toDateString()
    }));
  }, [waterIntake]);

  // Update personal info
  const updatePersonalInfo = (data) => {
    setHealthData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...data }
    }));
  };

  // Update obesity data
  const updateObesityData = (data) => {
    setHealthData(prev => ({
      ...prev,
      obesityData: { ...prev.obesityData, ...data }
    }));
  };

  // Update diabetes data
  const updateDiabetesData = (data) => {
    setHealthData(prev => ({
      ...prev,
      diabetesData: { ...prev.diabetesData, ...data }
    }));
  };

  // Update heart data
  const updateHeartData = (data) => {
    setHealthData(prev => ({
      ...prev,
      heartData: { ...prev.heartData, ...data }
    }));
  };

  // Add water entry
  const addWaterEntry = (amount, source = 'water') => {
    const newEntry = {
      id: Date.now(),
      time: new Date().toISOString(),
      amount,
      source
    };

    setWaterIntake(prev => ({
      ...prev,
      currentIntake: prev.currentIntake + amount,
      entries: [...prev.entries, newEntry]
    }));
  };

  // Reset water for new day
  const resetWaterIntake = () => {
    setWaterIntake({
      dailyGoal: waterIntake.dailyGoal,
      currentIntake: 0,
      entries: []
    });
  };

  // Set water goal
  const setWaterGoal = (goal) => {
    setWaterIntake(prev => ({
      ...prev,
      dailyGoal: goal
    }));
  };

  // Clear all data
  const clearAllData = () => {
    setHealthData({
      personalInfo: {
        gender: '',
        age: '',
        height: '',
        weight: '',
        activityLevel: 'moderately_active',
        dietaryPreference: 'non_vegetarian'
      },
      obesityData: {},
      diabetesData: {},
      heartData: {}
    });
    setPredictions(null);
    setRecommendations(null);
    setCalorieData(null);
    localStorage.removeItem('healthData');
    localStorage.removeItem('predictions');
  };

  const value = {
    // State
    user,
    setUser,
    isAuthenticated,
    setIsAuthenticated,
    healthData,
    setHealthData,
    predictions,
    setPredictions,
    recommendations,
    setRecommendations,
    waterIntake,
    setWaterIntake,
    calorieData,
    setCalorieData,
    weeklyProgress,
    setWeeklyProgress,
    loading,
    setLoading,

    // Actions
    updatePersonalInfo,
    updateObesityData,
    updateDiabetesData,
    updateHeartData,
    addWaterEntry,
    resetWaterIntake,
    setWaterGoal,
    clearAllData
  };

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  );
};
