/**
 * =============================================================================
 * Water Tracker Page
 * =============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Droplet, 
  Plus, 
  Minus, 
  Target, 
  Clock,
  TrendingUp,
  Award,
  Trash2,
  Bell,
  BellOff,
  Settings
} from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import toast from 'react-hot-toast';

const WaterTrackerPage = () => {
  const { 
    waterIntake, 
    addWaterEntry, 
    setWaterGoal, 
    resetWaterIntake,
    healthData 
  } = useHealth();

  const [customAmount, setCustomAmount] = useState('');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoal, setNewGoal] = useState(waterIntake.dailyGoal);
  
  // Reminder states
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(60); // minutes
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState('default');
  const [nextReminderTime, setNextReminderTime] = useState(null);

  // Check notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
    
    // Load saved reminder settings
    const savedReminder = localStorage.getItem('waterReminderEnabled');
    const savedInterval = localStorage.getItem('waterReminderInterval');
    if (savedReminder === 'true') {
      setReminderEnabled(true);
    }
    if (savedInterval) {
      setReminderInterval(parseInt(savedInterval));
    }
  }, []);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      return permission === 'granted';
    }
    return false;
  };

  // Send notification
  const sendNotification = useCallback(() => {
    if (notificationPermission === 'granted' && reminderEnabled) {
      const remaining = Math.max(waterIntake.dailyGoal - waterIntake.currentIntake, 0);
      const remainingLiters = (remaining / 1000).toFixed(1);
      
      new Notification('💧 Time to Drink Water!', {
        body: remaining > 0 
          ? `You still need ${remainingLiters}L to reach your goal!` 
          : '🎉 You\'ve reached your goal! Keep staying hydrated!',
        icon: '/favicon.ico',
        tag: 'water-reminder',
        requireInteraction: false
      });
      
      // Also show toast in case user is on the page
      toast('💧 Don\'t forget to drink water!', {
        icon: '⏰',
        duration: 5000
      });
    }
  }, [notificationPermission, reminderEnabled, waterIntake.dailyGoal, waterIntake.currentIntake]);

  // Set up reminder interval
  useEffect(() => {
    let intervalId = null;
    
    if (reminderEnabled && notificationPermission === 'granted') {
      // Calculate next reminder time
      const nextTime = new Date(Date.now() + reminderInterval * 60 * 1000);
      setNextReminderTime(nextTime);
      
      intervalId = setInterval(() => {
        sendNotification();
        // Update next reminder time
        const newNextTime = new Date(Date.now() + reminderInterval * 60 * 1000);
        setNextReminderTime(newNextTime);
      }, reminderInterval * 60 * 1000);
    } else {
      setNextReminderTime(null);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [reminderEnabled, reminderInterval, notificationPermission, sendNotification]);

  // Toggle reminder
  const toggleReminder = async () => {
    if (!reminderEnabled) {
      // Turning on
      const hasPermission = notificationPermission === 'granted' || await requestNotificationPermission();
      if (hasPermission) {
        setReminderEnabled(true);
        localStorage.setItem('waterReminderEnabled', 'true');
        toast.success(`Reminders set for every ${reminderInterval} minutes! 🔔`);
      } else {
        toast.error('Please allow notifications to enable reminders');
      }
    } else {
      // Turning off
      setReminderEnabled(false);
      localStorage.setItem('waterReminderEnabled', 'false');
      toast.success('Reminders disabled');
    }
  };

  // Save reminder interval
  const saveReminderSettings = () => {
    localStorage.setItem('waterReminderInterval', reminderInterval.toString());
    if (reminderEnabled) {
      toast.success(`Reminder interval updated to ${reminderInterval} minutes`);
    }
    setShowReminderModal(false);
  };

  // Quick add amounts
  const quickAmounts = [
    { label: '150ml', value: 150, icon: '🥤' },
    { label: '250ml', value: 250, icon: '🥛' },
    { label: '500ml', value: 500, icon: '🍶' },
    { label: '750ml', value: 750, icon: '🫗' }
  ];

  // Calculate recommended water intake based on weight
  const calculateRecommendedIntake = () => {
    const weight = parseFloat(healthData.personalInfo.weight);
    if (weight > 0) {
      return Math.round(weight * 35); // ml
    }
    return 2500; // Default
  };

  const recommendedIntake = calculateRecommendedIntake();
  const progressPercentage = Math.min((waterIntake.currentIntake / waterIntake.dailyGoal) * 100, 100);
  const remaining = Math.max(waterIntake.dailyGoal - waterIntake.currentIntake, 0);

  const handleQuickAdd = (amount) => {
    addWaterEntry(amount);
    toast.success(`Added ${amount}ml of water! 💧`);
  };

  const handleCustomAdd = () => {
    const amount = parseInt(customAmount);
    if (amount > 0 && amount <= 5000) {
      addWaterEntry(amount);
      setCustomAmount('');
      toast.success(`Added ${amount}ml of water! 💧`);
    } else {
      toast.error('Please enter a valid amount (1-5000ml)');
    }
  };

  const handleSetGoal = () => {
    if (newGoal >= 500 && newGoal <= 10000) {
      setWaterGoal(newGoal);
      setShowGoalModal(false);
      toast.success(`Daily goal updated to ${newGoal}ml`);
    } else {
      toast.error('Please enter a valid goal (500-10000ml)');
    }
  };

  const getMotivationalMessage = () => {
    if (progressPercentage >= 100) return "🎉 Amazing! You've reached your daily goal!";
    if (progressPercentage >= 75) return "💪 Almost there! Keep going!";
    if (progressPercentage >= 50) return "🌊 Halfway there! You're doing great!";
    if (progressPercentage >= 25) return "💧 Good start! Keep hydrating!";
    return "☀️ Start your day with some water!";
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  const waterWaves = Array.from({ length: 3 }, (_, i) => (
    <motion.div
      key={i}
      className="absolute bottom-0 left-0 right-0 h-full bg-cyan-400 opacity-30"
      style={{
        clipPath: 'url(#wave)',
        bottom: `${i * 2}%`
      }}
      animate={{
        x: ['-50%', '0%'],
      }}
      transition={{
        duration: 3 + i,
        repeat: Infinity,
        ease: 'linear'
      }}
    />
  ));

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-white py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">Water Tracker</h1>
          <p className="text-gray-600 mt-2">{getMotivationalMessage()}</p>
        </motion.div>

        {/* Main Progress Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 mb-8 overflow-hidden relative"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            {/* Water Glass Visual */}
            <div className="relative mb-8 md:mb-0">
              <div className="relative w-48 h-64 bg-gradient-to-b from-cyan-100 to-cyan-50 rounded-b-3xl rounded-t-lg border-4 border-cyan-200 overflow-hidden">
                {/* Water fill */}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-500 to-cyan-300"
                  initial={{ height: 0 }}
                  animate={{ height: `${progressPercentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
                
                {/* Bubbles */}
                {progressPercentage > 10 && (
                  <>
                    <motion.div
                      className="absolute w-3 h-3 bg-white rounded-full opacity-40"
                      style={{ left: '20%', bottom: '10%' }}
                      animate={{ y: [-10, -50], opacity: [0.4, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <motion.div
                      className="absolute w-2 h-2 bg-white rounded-full opacity-40"
                      style={{ left: '60%', bottom: '20%' }}
                      animate={{ y: [-10, -40], opacity: [0.4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    />
                    <motion.div
                      className="absolute w-4 h-4 bg-white rounded-full opacity-30"
                      style={{ left: '40%', bottom: '5%' }}
                      animate={{ y: [-10, -60], opacity: [0.3, 0] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
                    />
                  </>
                )}

                {/* Percentage overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl font-bold text-white drop-shadow-lg">
                    {Math.round(progressPercentage)}%
                  </span>
                </div>
              </div>
              
              {/* Droplet icon */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Droplet className="h-10 w-10 text-cyan-500" fill="#06b6d4" />
                </motion.div>
              </div>
            </div>

            {/* Stats */}
            <div className="text-center md:text-left md:ml-12 flex-1">
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-1">Current Intake</p>
                <p className="text-5xl font-bold text-cyan-600">
                  {(waterIntake.currentIntake / 1000).toFixed(1)}
                  <span className="text-2xl text-gray-400 ml-1">L</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-cyan-50 rounded-xl p-4">
                  <Target className="h-5 w-5 text-cyan-600 mb-1" />
                  <p className="text-sm text-gray-600">Daily Goal</p>
                  <p className="text-xl font-semibold text-gray-800">
                    {(waterIntake.dailyGoal / 1000).toFixed(1)}L
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4">
                  <TrendingUp className="h-5 w-5 text-blue-600 mb-1" />
                  <p className="text-sm text-gray-600">Remaining</p>
                  <p className="text-xl font-semibold text-gray-800">
                    {(remaining / 1000).toFixed(1)}L
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowGoalModal(true)}
                className="w-full md:w-auto px-6 py-2 text-sm border border-cyan-300 text-cyan-600 rounded-lg hover:bg-cyan-50 transition-colors"
              >
                Change Goal
              </button>
            </div>
          </div>

          {/* Recommended intake info */}
          {healthData.personalInfo.weight && (
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <p className="text-sm text-blue-700">
                💡 <strong>Recommended for your weight ({healthData.personalInfo.weight}kg):</strong> {(recommendedIntake / 1000).toFixed(1)}L per day
                (calculated as weight × 35ml)
              </p>
            </div>
          )}
        </motion.div>

        {/* Quick Add Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Add</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {quickAmounts.map((item) => (
              <motion.button
                key={item.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleQuickAdd(item.value)}
                className="flex flex-col items-center p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl hover:from-cyan-100 hover:to-blue-100 transition-all border border-cyan-100"
              >
                <span className="text-2xl mb-2">{item.icon}</span>
                <span className="font-semibold text-gray-800">{item.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Custom Amount */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Custom amount"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                min="1"
                max="5000"
              />
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                ml
              </span>
            </div>
            <button
              onClick={handleCustomAdd}
              disabled={!customAmount}
              className="px-6 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add
            </button>
          </div>
        </motion.div>

        {/* Today's Entries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <Clock className="h-5 w-5 mr-2 text-cyan-600" />
              Today's Log
            </h2>
            {waterIntake.entries.length > 0 && (
              <button
                onClick={() => {
                  resetWaterIntake();
                  toast.success('Water log reset for today');
                }}
                className="text-sm text-red-500 hover:text-red-600 flex items-center"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear All
              </button>
            )}
          </div>

          {waterIntake.entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Droplet className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No water logged yet today</p>
              <p className="text-sm">Start by adding your first glass!</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              <AnimatePresence>
                {[...waterIntake.entries].reverse().map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <Droplet className="h-5 w-5 text-cyan-500 mr-3" />
                      <div>
                        <p className="font-medium text-gray-800">{entry.amount}ml</p>
                        <p className="text-xs text-gray-500">
                          {new Date(entry.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-400">{entry.source}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Achievement */}
          {progressPercentage >= 100 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl flex items-center"
            >
              <Award className="h-10 w-10 text-yellow-600 mr-4" />
              <div>
                <p className="font-semibold text-yellow-800">Daily Goal Achieved! 🏆</p>
                <p className="text-sm text-yellow-700">You've reached your hydration goal for today!</p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { tip: 'Drink a glass of water right after waking up', icon: '🌅' },
            { tip: 'Keep a water bottle at your desk', icon: '💼' },
            { tip: 'Set reminders every 2 hours', icon: '⏰' }
          ].map((item, index) => (
            <div key={index} className="bg-white rounded-xl p-4 shadow border border-gray-100">
              <span className="text-2xl mb-2 block">{item.icon}</span>
              <p className="text-sm text-gray-600">{item.tip}</p>
            </div>
          ))}
        </motion.div>

        {/* Reminder Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <Bell className="h-5 w-5 mr-2 text-cyan-600" />
              Water Reminders
            </h2>
            <button
              onClick={() => setShowReminderModal(true)}
              className="text-cyan-600 hover:text-cyan-700"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-gray-800">
                {reminderEnabled ? '🔔 Reminders Active' : '🔕 Reminders Off'}
              </p>
              <p className="text-sm text-gray-500">
                {reminderEnabled 
                  ? `Every ${reminderInterval} minutes`
                  : 'Enable to get hydration reminders'}
              </p>
              {nextReminderTime && reminderEnabled && (
                <p className="text-xs text-cyan-600 mt-1">
                  Next reminder: {nextReminderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
            <button
              onClick={toggleReminder}
              className={`px-4 py-2 rounded-lg flex items-center transition-colors ${
                reminderEnabled
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-cyan-600 text-white hover:bg-cyan-700'
              }`}
            >
              {reminderEnabled ? (
                <>
                  <BellOff className="h-4 w-4 mr-2" />
                  Turn Off
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4 mr-2" />
                  Turn On
                </>
              )}
            </button>
          </div>

          {notificationPermission === 'denied' && (
            <p className="mt-3 text-sm text-red-500">
              ⚠️ Notifications are blocked. Please enable them in your browser settings.
            </p>
          )}
        </motion.div>
      </div>

      {/* Goal Modal */}
      <AnimatePresence>
        {showGoalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowGoalModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Set Daily Goal</h3>
              
              <div className="mb-6">
                <label className="block text-sm text-gray-600 mb-2">Daily water intake goal (ml)</label>
                <input
                  type="number"
                  value={newGoal}
                  onChange={(e) => setNewGoal(parseInt(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  min="500"
                  max="10000"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Recommended: {(recommendedIntake / 1000).toFixed(1)}L based on your weight
                </p>
              </div>

              {/* Preset Goals */}
              <div className="flex gap-2 mb-6">
                {[2000, 2500, 3000, 3500].map((goal) => (
                  <button
                    key={goal}
                    onClick={() => setNewGoal(goal)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      newGoal === goal
                        ? 'bg-cyan-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {(goal / 1000).toFixed(1)}L
                  </button>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowGoalModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSetGoal}
                  className="flex-1 px-4 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition-colors"
                >
                  Save Goal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reminder Settings Modal */}
      <AnimatePresence>
        {showReminderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowReminderModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Bell className="h-5 w-5 mr-2 text-cyan-600" />
                Reminder Settings
              </h3>
              
              <div className="mb-6">
                <label className="block text-sm text-gray-600 mb-2">
                  Remind me every (minutes)
                </label>
                <input
                  type="number"
                  value={reminderInterval}
                  onChange={(e) => setReminderInterval(Math.max(5, parseInt(e.target.value) || 60))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  min="5"
                  max="240"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Minimum: 5 minutes, Maximum: 4 hours (240 minutes)
                </p>
              </div>

              {/* Preset Intervals */}
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-2">Quick Select:</p>
                <div className="grid grid-cols-4 gap-2">
                  {[30, 60, 90, 120].map((interval) => (
                    <button
                      key={interval}
                      onClick={() => setReminderInterval(interval)}
                      className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                        reminderInterval === interval
                          ? 'bg-cyan-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {interval >= 60 ? `${interval / 60}h` : `${interval}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Notification */}
              <button
                onClick={() => {
                  if (notificationPermission === 'granted') {
                    new Notification('💧 Test Reminder', {
                      body: 'Your water reminders are working!',
                      icon: '/favicon.ico'
                    });
                    toast.success('Test notification sent!');
                  } else {
                    toast.error('Please enable notifications first');
                  }
                }}
                className="w-full mb-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center"
              >
                🔔 Send Test Notification
              </button>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowReminderModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveReminderSettings}
                  className="flex-1 px-4 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition-colors"
                >
                  Save Settings
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WaterTrackerPage;
