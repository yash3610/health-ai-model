/**
 * =============================================================================
 * Home Page Component
 * =============================================================================
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Heart, 
  Brain, 
  Droplet, 
  Calculator, 
  BarChart2, 
  ArrowRight,
  Shield,
  Zap,
  Target
} from 'lucide-react';

const HomePage = () => {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced machine learning models trained on real health data to provide accurate risk assessments.',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: Activity,
      title: 'Multi-Disease Detection',
      description: 'Analyze risks for obesity, diabetes, and heart disease in a single comprehensive assessment.',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: Target,
      title: 'Personalized Recommendations',
      description: 'Get customized diet, exercise, and lifestyle recommendations based on your health profile.',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: Droplet,
      title: 'Water Tracking',
      description: 'Track daily water intake with personalized hydration goals based on your body weight.',
      color: 'bg-cyan-100 text-cyan-600'
    },
    {
      icon: Calculator,
      title: 'Calorie Calculator',
      description: 'Calculate BMR and daily calorie needs using the Mifflin-St Jeor formula.',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      icon: BarChart2,
      title: 'Progress Tracking',
      description: 'Monitor your health journey with weekly progress charts and insights.',
      color: 'bg-pink-100 text-pink-600'
    }
  ];

  const healthCards = [
    {
      title: 'Obesity Risk',
      description: 'Analyze body metrics and lifestyle factors to assess obesity risk levels.',
      icon: Heart,
      color: 'from-orange-500 to-red-500',
      link: '/predict'
    },
    {
      title: 'Diabetes Risk',
      description: 'Evaluate glucose levels, blood pressure, and other factors for diabetes risk.',
      icon: Activity,
      color: 'from-blue-500 to-purple-500',
      link: '/predict'
    },
    {
      title: 'Heart Disease',
      description: 'Comprehensive heart health analysis including cholesterol and blood pressure.',
      icon: Heart,
      color: 'from-red-500 to-pink-500',
      link: '/predict'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              AI-Powered Health
              <span className="block text-primary-200">Recommendation System</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Understand your health risks and get personalized recommendations using 
              advanced machine learning technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/predict"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-700 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start Health Assessment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center px-8 py-4 bg-primary-500 text-white rounded-xl font-semibold text-lg hover:bg-primary-400 transition-all duration-300 border-2 border-primary-400"
              >
                View Dashboard
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { value: '3', label: 'ML Models' },
              { value: '95%+', label: 'Accuracy' },
              { value: '10+', label: 'Health Metrics' },
              { value: '24/7', label: 'Available' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white">{stat.value}</div>
                <div className="text-primary-200">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Health Cards Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Health Analysis
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our AI models analyze multiple health conditions to give you a complete picture of your health.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {healthCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="relative group"
                >
                  <Link to={card.link}>
                    <div className={`absolute inset-0 bg-gradient-to-r ${card.color} rounded-2xl transform group-hover:scale-105 transition-transform duration-300 opacity-90`} />
                    <div className="relative p-8 text-white">
                      <Icon className="h-12 w-12 mb-4" />
                      <h3 className="text-2xl font-bold mb-2">{card.title}</h3>
                      <p className="text-white/80">{card.description}</p>
                      <div className="mt-4 flex items-center font-semibold">
                        Learn more
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A complete health management platform with AI-powered insights and tracking tools.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100"
                >
                  <div className={`inline-flex p-3 rounded-xl ${feature.color} mb-4`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Take Control of Your Health?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Start your personalized health assessment today and get AI-powered recommendations.
            </p>
            <Link
              to="/predict"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-700 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-all duration-300 shadow-lg"
            >
              Get Started Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center gap-8 text-gray-500">
            <div className="flex items-center">
              <Shield className="h-6 w-6 mr-2 text-green-500" />
              <span className="text-sm font-medium">Secure & Private</span>
            </div>
            <div className="flex items-center">
              <Zap className="h-6 w-6 mr-2 text-yellow-500" />
              <span className="text-sm font-medium">Fast Results</span>
            </div>
            <div className="flex items-center">
              <Brain className="h-6 w-6 mr-2 text-purple-500" />
              <span className="text-sm font-medium">AI-Powered</span>
            </div>
            <div className="flex items-center">
              <Target className="h-6 w-6 mr-2 text-blue-500" />
              <span className="text-sm font-medium">Personalized</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
