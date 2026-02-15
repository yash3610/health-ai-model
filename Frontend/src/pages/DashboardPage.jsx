/**
 * =============================================================================
 * Dashboard Page - Overview of Health Data
 * =============================================================================
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Heart, 
  Droplet, 
  Calculator, 
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Target,
  Flame
} from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const DashboardPage = () => {
  const { predictions, healthData, waterIntake, calorieData } = useHealth();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Mock weekly data for chart
  const weeklyData = [
    { day: 'Mon', weight: 72, water: 2.2, calories: 1800 },
    { day: 'Tue', weight: 71.8, water: 2.5, calories: 1750 },
    { day: 'Wed', weight: 71.5, water: 2.0, calories: 1900 },
    { day: 'Thu', weight: 71.3, water: 2.8, calories: 1700 },
    { day: 'Fri', weight: 71.2, water: 2.3, calories: 1850 },
    { day: 'Sat', weight: 71.0, water: 2.1, calories: 2000 },
    { day: 'Sun', weight: 70.8, water: 2.4, calories: 1800 }
  ];

  const quickStats = [
    {
      title: 'Health Score',
      value: predictions ? '75' : '--',
      unit: '/100',
      icon: Activity,
      color: 'bg-green-500',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Water Today',
      value: (waterIntake.currentIntake / 1000).toFixed(1),
      unit: 'L',
      icon: Droplet,
      color: 'bg-cyan-500',
      bgColor: 'bg-cyan-50'
    },
    {
      title: 'BMI',
      value: healthData.personalInfo.weight && healthData.personalInfo.height
        ? (healthData.personalInfo.weight / Math.pow(healthData.personalInfo.height / 100, 2)).toFixed(1)
        : '--',
      unit: '',
      icon: Calculator,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Streak',
      value: '5',
      unit: 'days',
      icon: Flame,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    }
  ];

  const quickActions = [
    {
      title: 'Health Assessment',
      description: 'Get AI-powered health predictions',
      icon: Activity,
      link: '/predict',
      color: 'from-blue-500 to-purple-500'
    },
    {
      title: 'Water Tracker',
      description: 'Log your daily water intake',
      icon: Droplet,
      link: '/water-tracker',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      title: 'Calorie Calculator',
      description: 'Calculate your daily needs',
      icon: Calculator,
      link: '/calorie-calculator',
      color: 'from-orange-500 to-red-500'
    },
    {
      title: 'Weekly Progress',
      description: 'Track your health journey',
      icon: TrendingUp,
      link: '/progress',
      color: 'from-green-500 to-teal-500'
    }
  ];

  const recentActivity = [
    { action: 'Completed health assessment', time: '2 hours ago', icon: CheckCircle2, color: 'text-green-500' },
    { action: 'Logged 500ml water', time: '4 hours ago', icon: Droplet, color: 'text-cyan-500' },
    { action: 'Updated weight to 70kg', time: 'Yesterday', icon: Activity, color: 'text-purple-500' },
    { action: 'Achieved hydration goal', time: 'Yesterday', icon: Target, color: 'text-orange-500' }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">{greeting}! 👋</h1>
          <p className="text-gray-600 mt-1">Here's your health overview for today</p>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {quickStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className={`${stat.bgColor} rounded-xl p-4`}
              >
                <div className={`inline-flex p-2 ${stat.color} rounded-lg mb-3`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stat.value}
                  <span className="text-sm font-normal text-gray-500"> {stat.unit}</span>
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={index}
                      to={action.link}
                      className="group flex items-center p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all"
                    >
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${action.color} mr-4`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{action.title}</h3>
                        <p className="text-sm text-gray-500">{action.description}</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
                    </Link>
                  );
                })}
              </div>
            </motion.div>

            {/* Weekly Progress Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800">Weekly Progress</h2>
                <Link to="/progress" className="text-primary-600 text-sm flex items-center hover:underline">
                  View details
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </div>
              
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} domain={['dataMin - 1', 'dataMax + 1']} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: 'none', 
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="#3b82f6" 
                      fillOpacity={1} 
                      fill="url(#colorWeight)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Health Predictions Summary */}
            {predictions && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-800">Latest Health Assessment</h2>
                  <Link to="/results" className="text-primary-600 text-sm flex items-center hover:underline">
                    View full results
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-orange-50 rounded-xl">
                    <Activity className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Obesity</p>
                    <p className="font-semibold text-orange-600">
                      {predictions.obesity?.prediction || predictions.obesity || 'N/A'}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <Droplet className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Diabetes</p>
                    <p className="font-semibold text-blue-600">
                      {(predictions.diabetes?.prediction === 1 || predictions.diabetes === 1) ? 'High Risk' : 'Low Risk'}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-xl">
                    <Heart className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Heart</p>
                    <p className="font-semibold text-red-600">
                      {(predictions.heart?.prediction === 1 || predictions.heart === 1) ? 'High Risk' : 'Low Risk'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Today's Goals */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Target className="h-5 w-5 mr-2 text-primary-600" />
                Today's Goals
              </h2>
              
              <div className="space-y-4">
                {/* Water Goal */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Water Intake</span>
                    <span className="font-medium">
                      {(waterIntake.currentIntake / 1000).toFixed(1)}L / {(waterIntake.dailyGoal / 1000).toFixed(1)}L
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((waterIntake.currentIntake / waterIntake.dailyGoal) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Steps Goal */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Daily Steps</span>
                    <span className="font-medium">6,500 / 10,000</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>

                {/* Calories Goal */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Calories</span>
                    <span className="font-medium">1,450 / 2,000</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: '72.5%' }} />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-primary-600" />
                Recent Activity
              </h2>
              
              <div className="space-y-4">
                {recentActivity.map((activity, index) => {
                  const Icon = activity.icon;
                  return (
                    <div key={index} className="flex items-start">
                      <Icon className={`h-5 w-5 ${activity.color} mt-0.5 mr-3`} />
                      <div>
                        <p className="text-sm text-gray-800">{activity.action}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Health Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-lg p-6 text-white"
            >
              <h2 className="text-lg font-semibold mb-3">💡 Health Tip</h2>
              <p className="text-sm text-primary-100">
                Drinking water before meals can help reduce appetite and support weight management. 
                Aim for a glass of water 30 minutes before eating.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
