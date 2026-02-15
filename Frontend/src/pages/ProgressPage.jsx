/**
 * =============================================================================
 * Progress Page - Weekly Progress Tracking with Charts
 * =============================================================================
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Calendar, 
  Scale, 
  Droplet, 
  Heart,
  ChevronLeft,
  ChevronRight,
  Target,
  Award,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const ProgressPage = () => {
  const [selectedMetric, setSelectedMetric] = useState('weight');
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  // Mock data for demonstration
  const weeklyData = [
    { day: 'Mon', weight: 72.5, water: 2.2, calories: 1850, steps: 8500, sleep: 7.5 },
    { day: 'Tue', weight: 72.3, water: 2.5, calories: 1720, steps: 9200, sleep: 8.0 },
    { day: 'Wed', weight: 72.1, water: 2.0, calories: 1900, steps: 7800, sleep: 7.0 },
    { day: 'Thu', weight: 71.9, water: 2.8, calories: 1680, steps: 10500, sleep: 7.5 },
    { day: 'Fri', weight: 71.8, water: 2.3, calories: 1850, steps: 9000, sleep: 8.0 },
    { day: 'Sat', weight: 71.6, water: 2.1, calories: 2100, steps: 6500, sleep: 8.5 },
    { day: 'Sun', weight: 71.4, water: 2.4, calories: 1950, steps: 5000, sleep: 9.0 }
  ];

  const monthlyData = [
    { week: 'Week 1', weight: 73.2, water: 2.1, avgCalories: 1850 },
    { week: 'Week 2', weight: 72.8, water: 2.3, avgCalories: 1780 },
    { week: 'Week 3', weight: 72.3, water: 2.4, avgCalories: 1820 },
    { week: 'Week 4', weight: 71.8, water: 2.5, avgCalories: 1750 }
  ];

  const data = selectedPeriod === 'week' ? weeklyData : monthlyData;
  const xKey = selectedPeriod === 'week' ? 'day' : 'week';

  const metrics = [
    { id: 'weight', label: 'Weight', unit: 'kg', color: '#3b82f6', icon: Scale },
    { id: 'water', label: 'Water', unit: 'L', color: '#06b6d4', icon: Droplet },
    { id: 'calories', label: 'Calories', unit: 'kcal', color: '#f97316', icon: Activity },
    { id: 'steps', label: 'Steps', unit: '', color: '#10b981', icon: TrendingUp }
  ];

  const achievements = [
    { title: 'Hydration Hero', description: 'Met water goal 5 days in a row', icon: '💧', unlocked: true },
    { title: 'Weight Warrior', description: 'Lost 2kg this month', icon: '🏋️', unlocked: true },
    { title: 'Step Master', description: '10,000 steps in a day', icon: '👟', unlocked: true },
    { title: 'Streak Champion', description: '7-day logging streak', icon: '🔥', unlocked: false }
  ];

  const weeklyStats = {
    weightChange: -1.1,
    avgWater: 2.3,
    avgCalories: 1864,
    totalSteps: 56500,
    avgSleep: 7.9,
    goalsReached: 5
  };

  const getCurrentWeekRange = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const start = new Date(now);
    start.setDate(now.getDate() - dayOfWeek + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    
    const options = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-100">
          <p className="font-medium text-gray-800">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value} {metrics.find(m => m.id === entry.dataKey)?.unit || ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Weekly Progress</h1>
              <p className="text-gray-600 mt-1">Track your health journey over time</p>
            </div>
            
            {/* Week Navigator */}
            <div className="flex items-center mt-4 md:mt-0 bg-white rounded-xl shadow p-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div className="px-4 flex items-center">
                <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                <span className="font-medium text-gray-800">{getCurrentWeekRange()}</span>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Weekly Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8"
        >
          <div className="bg-white rounded-xl p-4 shadow">
            <Scale className="h-5 w-5 text-blue-600 mb-2" />
            <p className="text-sm text-gray-500">Weight Change</p>
            <p className={`text-xl font-bold ${weeklyStats.weightChange < 0 ? 'text-green-600' : 'text-red-600'}`}>
              {weeklyStats.weightChange > 0 ? '+' : ''}{weeklyStats.weightChange} kg
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <Droplet className="h-5 w-5 text-cyan-600 mb-2" />
            <p className="text-sm text-gray-500">Avg Water</p>
            <p className="text-xl font-bold text-cyan-600">{weeklyStats.avgWater}L</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <Activity className="h-5 w-5 text-orange-600 mb-2" />
            <p className="text-sm text-gray-500">Avg Calories</p>
            <p className="text-xl font-bold text-orange-600">{weeklyStats.avgCalories}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <TrendingUp className="h-5 w-5 text-green-600 mb-2" />
            <p className="text-sm text-gray-500">Total Steps</p>
            <p className="text-xl font-bold text-green-600">{(weeklyStats.totalSteps / 1000).toFixed(1)}k</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <Heart className="h-5 w-5 text-purple-600 mb-2" />
            <p className="text-sm text-gray-500">Avg Sleep</p>
            <p className="text-xl font-bold text-purple-600">{weeklyStats.avgSleep}h</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <Target className="h-5 w-5 text-primary-600 mb-2" />
            <p className="text-sm text-gray-500">Goals Met</p>
            <p className="text-xl font-bold text-primary-600">{weeklyStats.goalsReached}/7</p>
          </div>
        </motion.div>

        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          {/* Chart Controls */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 md:mb-0">Progress Chart</h2>
            
            <div className="flex flex-wrap gap-2">
              {/* Period Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {['week', 'month'].map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                      selectedPeriod === period
                        ? 'bg-white text-gray-900 shadow'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </button>
                ))}
              </div>

              {/* Metric Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {metrics.map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <button
                      key={metric.id}
                      onClick={() => setSelectedMetric(metric.id)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center ${
                        selectedMetric === metric.id
                          ? 'bg-white text-gray-900 shadow'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="h-4 w-4 mr-1" style={{ color: metric.color }} />
                      <span className="hidden sm:inline">{metric.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metrics.find(m => m.id === selectedMetric)?.color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={metrics.find(m => m.id === selectedMetric)?.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey={xKey} stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey={selectedMetric === 'calories' && selectedPeriod === 'month' ? 'avgCalories' : selectedMetric}
                  stroke={metrics.find(m => m.id === selectedMetric)?.color}
                  fill="url(#colorGradient)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Daily Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Daily Breakdown</h2>
            
            <div className="space-y-4">
              {weeklyData.map((day, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 text-center">
                    <p className="text-sm font-medium text-gray-800">{day.day}</p>
                  </div>
                  <div className="flex-1 grid grid-cols-4 gap-2 ml-4">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Weight</p>
                      <p className="text-sm font-medium text-blue-600">{day.weight}kg</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Water</p>
                      <p className="text-sm font-medium text-cyan-600">{day.water}L</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Calories</p>
                      <p className="text-sm font-medium text-orange-600">{day.calories}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Steps</p>
                      <p className="text-sm font-medium text-green-600">{(day.steps / 1000).toFixed(1)}k</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Award className="h-5 w-5 mr-2 text-yellow-500" />
              Achievements
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              {achievements.map((achievement, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    achievement.unlocked
                      ? 'border-yellow-200 bg-yellow-50'
                      : 'border-gray-200 bg-gray-50 opacity-50'
                  }`}
                >
                  <span className="text-3xl mb-2 block">{achievement.icon}</span>
                  <p className="font-medium text-gray-800 text-sm">{achievement.title}</p>
                  <p className="text-xs text-gray-500">{achievement.description}</p>
                  {achievement.unlocked && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded-full">
                      Unlocked!
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Progress to next achievement */}
            <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl">
              <p className="text-sm text-gray-700 mb-2">
                <strong>Next Achievement:</strong> Streak Champion
              </p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" style={{ width: '71%' }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">5/7 days logged</p>
            </div>
          </motion.div>
        </div>

        {/* Comparison Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Weekly Comparison</h2>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="water" name="Water (L)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sleep" name="Sleep (h)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white"
        >
          <h3 className="text-lg font-semibold mb-3">📊 Weekly Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/20 rounded-xl p-4">
              <p className="font-medium mb-1">Great Progress!</p>
              <p className="text-sm text-white/80">
                You've lost 1.1kg this week. Keep up the consistent calorie deficit!
              </p>
            </div>
            <div className="bg-white/20 rounded-xl p-4">
              <p className="font-medium mb-1">Hydration Tip</p>
              <p className="text-sm text-white/80">
                Your water intake dipped mid-week. Try setting reminders to stay consistent.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressPage;
