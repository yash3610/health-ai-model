/**
 * =============================================================================
 * Results Page - Display Prediction Results & Recommendations
 * =============================================================================
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Activity, 
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Droplet,
  Utensils,
  Dumbbell,
  Coffee,
  ArrowRight,
  Download,
  RefreshCw,
  TrendingUp,
  Shield,
  Loader2
} from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import { pdfAPI } from '../services/api';
import toast from 'react-hot-toast';

const ResultsPage = () => {
  const navigate = useNavigate();
  const { predictions, recommendations, healthData, loading } = useHealth();
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  // PDF Download Function
  const handleDownloadPDF = async () => {
    setDownloadingPDF(true);
    try {
      const reportData = {
        user: {
          name: healthData.personalInfo?.name || 'Health Report',
          age: healthData.personalInfo?.age,
          gender: healthData.personalInfo?.gender,
          height: healthData.personalInfo?.height / 100, // Convert to meters
          weight: healthData.personalInfo?.weight,
          bmi: healthData.personalInfo?.bmi || (healthData.personalInfo?.weight / Math.pow(healthData.personalInfo?.height / 100, 2))
        },
        predictions: predictions,
        recommendations: recommendations
      };

      const response = await pdfAPI.generate(reportData);
      
      if (response.data.success) {
        // Download the PDF
        const downloadUrl = response.data.downloadUrl;
        const reportId = response.data.reportId;
        
        // Fetch the PDF as blob
        const pdfResponse = await pdfAPI.download(reportId);
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `health-report-${new Date().toISOString().split('T')[0]}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        toast.success('PDF downloaded successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to generate PDF');
      }
    } catch (error) {
      console.error('PDF download error:', error);
      // Fallback: Generate simple PDF using browser
      generateSimplePDF();
    } finally {
      setDownloadingPDF(false);
    }
  };

  // Fallback: Generate simple PDF in browser
  const generateSimplePDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Health Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { color: #2563eb; text-align: center; }
          h2 { color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-top: 30px; }
          .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .label { color: #6b7280; }
          .value { font-weight: bold; color: #1f2937; }
          .card { background: #f9fafb; padding: 20px; border-radius: 10px; margin: 15px 0; }
          .risk-high { color: #dc2626; }
          .risk-low { color: #16a34a; }
          .recommendation { padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>🏥 Health Assessment Report</h1>
        <p style="text-align: center; color: #6b7280;">Generated on: ${new Date().toLocaleDateString()}</p>
        
        <h2>📋 Personal Information</h2>
        <div class="card">
          <div class="info-row"><span class="label">Age:</span><span class="value">${healthData.personalInfo?.age || 'N/A'} years</span></div>
          <div class="info-row"><span class="label">Gender:</span><span class="value">${healthData.personalInfo?.gender || 'N/A'}</span></div>
          <div class="info-row"><span class="label">Height:</span><span class="value">${healthData.personalInfo?.height || 'N/A'} cm</span></div>
          <div class="info-row"><span class="label">Weight:</span><span class="value">${healthData.personalInfo?.weight || 'N/A'} kg</span></div>
          <div class="info-row"><span class="label">BMI:</span><span class="value">${healthData.personalInfo?.weight && healthData.personalInfo?.height ? (healthData.personalInfo.weight / Math.pow(healthData.personalInfo.height / 100, 2)).toFixed(1) : 'N/A'}</span></div>
        </div>

        <h2>🤖 AI Health Predictions</h2>
        <div class="card">
          <div class="info-row">
            <span class="label">Obesity Risk:</span>
            <span class="value">${predictions?.obesity?.prediction || 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="label">Diabetes Risk:</span>
            <span class="value ${predictions?.diabetes?.prediction === 1 ? 'risk-high' : 'risk-low'}">${predictions?.diabetes?.prediction === 1 ? 'High Risk' : 'Low Risk'}</span>
          </div>
          <div class="info-row">
            <span class="label">Heart Disease Risk:</span>
            <span class="value ${predictions?.heart?.prediction === 1 ? 'risk-high' : 'risk-low'}">${predictions?.heart?.prediction === 1 ? 'High Risk' : 'Low Risk'}</span>
          </div>
        </div>

        <h2>💡 Recommendations</h2>
        <h3>🥗 Diet</h3>
        <div class="card">
          ${(recommendations?.diet || []).map(item => `<div class="recommendation">• ${item}</div>`).join('')}
        </div>
        
        <h3>🏋️ Exercise</h3>
        <div class="card">
          ${(recommendations?.workout || []).map(item => `<div class="recommendation">• ${item}</div>`).join('')}
        </div>
        
        <h3>🌟 Lifestyle</h3>
        <div class="card">
          ${(recommendations?.lifestyle || []).map(item => `<div class="recommendation">• ${item}</div>`).join('')}
        </div>

        <div class="footer">
          <p><strong>⚠️ Medical Disclaimer:</strong> This report is generated by AI models for informational purposes only. Please consult a healthcare professional for medical advice.</p>
          <p>Generated by AI Health Recommendation System</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      toast.success('Print dialog opened! Save as PDF.');
    }, 500);
  };

  useEffect(() => {
    if (!predictions) {
      toast.error('No results found. Please complete the health assessment first.');
      navigate('/predict');
    }
  }, [predictions, navigate]);

  if (!predictions || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low':
      case 'normal':
      case 'healthy':
      case 'insufficient_weight':
        return 'text-green-600 bg-green-100';
      case 'medium':
      case 'moderate':
      case 'overweight_level_i':
      case 'overweight_level_ii':
        return 'text-yellow-600 bg-yellow-100';
      case 'high':
      case 'obesity_type_i':
      case 'obesity_type_ii':
        return 'text-orange-600 bg-orange-100';
      case 'very high':
      case 'critical':
      case 'obesity_type_iii':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskIcon = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low':
      case 'normal':
      case 'healthy':
        return <CheckCircle2 className="h-8 w-8 text-green-500" />;
      case 'medium':
      case 'moderate':
        return <AlertTriangle className="h-8 w-8 text-yellow-500" />;
      case 'high':
        return <AlertTriangle className="h-8 w-8 text-orange-500" />;
      case 'very high':
      case 'critical':
        return <XCircle className="h-8 w-8 text-red-500" />;
      default:
        return <Activity className="h-8 w-8 text-gray-500" />;
    }
  };

  const formatObesityCategory = (category) => {
    if (!category) return 'Unknown';
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const predictionCards = [
    {
      title: 'Obesity Risk',
      result: formatObesityCategory(predictions.obesity?.prediction || predictions.obesity),
      probability: predictions.obesity?.probability,
      icon: Activity,
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Diabetes Risk',
      result: predictions.diabetes?.prediction === 1 || predictions.diabetes === 1 
        ? 'High Risk' 
        : 'Low Risk',
      probability: predictions.diabetes?.probability,
      icon: Droplet,
      color: 'from-blue-500 to-purple-500',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Heart Disease Risk',
      result: predictions.heart?.prediction === 1 || predictions.heart === 1 
        ? 'High Risk' 
        : 'Low Risk',
      probability: predictions.heart?.probability,
      icon: Heart,
      color: 'from-red-500 to-pink-500',
      bgColor: 'bg-red-50'
    }
  ];

  const getOverallScore = () => {
    let score = 100;
    
    // Deduct for diabetes risk
    if (predictions.diabetes?.prediction === 1 || predictions.diabetes === 1) score -= 25;
    
    // Deduct for heart disease risk
    if (predictions.heart?.prediction === 1 || predictions.heart === 1) score -= 30;
    
    // Deduct for obesity
    const obesity = predictions.obesity?.prediction || predictions.obesity;
    if (obesity?.includes('Obesity')) score -= 20;
    else if (obesity?.includes('Overweight')) score -= 10;
    
    return Math.max(0, score);
  };

  const healthScore = getOverallScore();

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">Your Health Results</h1>
          <p className="text-gray-600 mt-2">Based on your health assessment</p>
        </motion.div>

        {/* Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-left mb-6 md:mb-0">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Overall Health Score</h2>
              <p className="text-gray-600">Based on all risk assessments</p>
            </div>
            
            <div className="relative">
              <svg className="w-40 h-40">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke={healthScore >= 80 ? '#10b981' : healthScore >= 60 ? '#f59e0b' : healthScore >= 40 ? '#f97316' : '#ef4444'}
                  strokeWidth="12"
                  strokeDasharray={`${(healthScore / 100) * 440} 440`}
                  strokeLinecap="round"
                  transform="rotate(-90 80 80)"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className={`text-4xl font-bold ${getScoreColor(healthScore)}`}>
                    {healthScore}
                  </span>
                  <span className="block text-sm text-gray-500">/ 100</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-6 md:mt-0">
              <Link
                to="/predict"
                className="flex items-center px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retake
              </Link>
              <button
                onClick={handleDownloadPDF}
                disabled={downloadingPDF}
                className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloadingPDF ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                {downloadingPDF ? 'Generating...' : 'Download PDF'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Prediction Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          {predictionCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className={`${card.bgColor} rounded-2xl p-6 border border-gray-100`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${card.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  {getRiskIcon(card.result)}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{card.title}</h3>
                <p className={`text-xl font-bold ${getRiskColor(card.result).split(' ')[0]}`}>
                  {card.result}
                </p>
                {card.probability !== undefined && (
                  <p className="text-sm text-gray-500 mt-1">
                    Confidence: {(card.probability * 100).toFixed(1)}%
                  </p>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Personal Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
            Your Stats
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-primary-600">
                {healthData.personalInfo.age}
              </p>
              <p className="text-sm text-gray-500">Age</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-primary-600">
                {healthData.personalInfo.bmi || 
                  (healthData.personalInfo.weight / Math.pow(healthData.personalInfo.height / 100, 2)).toFixed(1)}
              </p>
              <p className="text-sm text-gray-500">BMI</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-primary-600">
                {healthData.personalInfo.weight} kg
              </p>
              <p className="text-sm text-gray-500">Weight</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-primary-600">
                {healthData.personalInfo.height} cm
              </p>
              <p className="text-sm text-gray-500">Height</p>
            </div>
          </div>
        </motion.div>

        {/* Recommendations */}
        {recommendations && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-primary-600" />
              Personalized Recommendations
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Diet Recommendations */}
              <div className="p-4 bg-green-50 rounded-xl">
                <div className="flex items-center mb-3">
                  <Utensils className="h-5 w-5 text-green-600 mr-2" />
                  <h3 className="font-semibold text-green-800">Diet</h3>
                </div>
                <ul className="space-y-2">
                  {(recommendations.diet || []).slice(0, 4).map((item, i) => (
                    <li key={i} className="text-sm text-green-700 flex items-start">
                      <span className="mr-2">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Workout Recommendations */}
              <div className="p-4 bg-blue-50 rounded-xl">
                <div className="flex items-center mb-3">
                  <Dumbbell className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-blue-800">Exercise</h3>
                </div>
                <ul className="space-y-2">
                  {(recommendations.workout || []).slice(0, 4).map((item, i) => (
                    <li key={i} className="text-sm text-blue-700 flex items-start">
                      <span className="mr-2">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lifestyle Recommendations */}
              <div className="p-4 bg-purple-50 rounded-xl">
                <div className="flex items-center mb-3">
                  <Coffee className="h-5 w-5 text-purple-600 mr-2" />
                  <h3 className="font-semibold text-purple-800">Lifestyle</h3>
                </div>
                <ul className="space-y-2">
                  {(recommendations.lifestyle || []).slice(0, 4).map((item, i) => (
                    <li key={i} className="text-sm text-purple-700 flex items-start">
                      <span className="mr-2">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={itemVariants}>
            <Link
              to="/water-tracker"
              className="block bg-cyan-50 hover:bg-cyan-100 rounded-xl p-6 transition-colors group"
            >
              <Droplet className="h-8 w-8 text-cyan-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Track Water Intake</h3>
              <p className="text-sm text-gray-600 mb-4">Monitor your daily hydration</p>
              <span className="text-cyan-600 flex items-center text-sm font-medium">
                Start tracking
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Link
              to="/calorie-calculator"
              className="block bg-orange-50 hover:bg-orange-100 rounded-xl p-6 transition-colors group"
            >
              <Utensils className="h-8 w-8 text-orange-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Calculate Calories</h3>
              <p className="text-sm text-gray-600 mb-4">Find your daily calorie needs</p>
              <span className="text-orange-600 flex items-center text-sm font-medium">
                Calculate now
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Link
              to="/progress"
              className="block bg-purple-50 hover:bg-purple-100 rounded-xl p-6 transition-colors group"
            >
              <TrendingUp className="h-8 w-8 text-purple-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Track Progress</h3>
              <p className="text-sm text-gray-600 mb-4">Monitor your weekly health journey</p>
              <span className="text-purple-600 flex items-center text-sm font-medium">
                View progress
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl"
        >
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-sm text-yellow-700">
              <strong>Medical Disclaimer:</strong> These results are generated by AI models for informational purposes only. 
              They should not be used as a substitute for professional medical advice, diagnosis, or treatment. 
              Please consult with a healthcare professional for personalized medical guidance.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResultsPage;
