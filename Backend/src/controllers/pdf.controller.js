/**
 * =============================================================================
 * PDF Generation Controller
 * =============================================================================
 * Generates comprehensive health report PDFs
 */

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const HealthRecord = require('../models/HealthRecord.model');
const WeeklyProgress = require('../models/WeeklyProgress.model');

// Ensure reports directory exists
const reportsDir = path.join(__dirname, '../public/reports');
if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
}

// =============================================================================
// GENERATE HEALTH REPORT
// =============================================================================
exports.generateHealthReport = async (req, res) => {
    try {
        const reportId = uuidv4();
        const filename = `health-report-${reportId}.pdf`;
        const filePath = path.join(reportsDir, filename);

        // Get data from request or database
        const reportData = req.body;
        let userData = reportData.user || {};
        let predictions = reportData.predictions || {};
        let recommendations = reportData.recommendations || {};
        let calorieData = reportData.calories || {};
        let waterData = reportData.water || {};
        let progressData = reportData.progress || {};

        // If user is authenticated, get data from database
        if (req.user) {
            try {
                const User = require('../models/User.model');
                const user = await User.findById(req.user.id);
                if (user) {
                    userData = {
                        name: user.fullName,
                        email: user.email,
                        age: user.age,
                        gender: user.gender,
                        height: user.height,
                        weight: user.weight,
                        ...userData
                    };
                }

                const latestRecord = await HealthRecord.getLatest(req.user.id);
                if (latestRecord) {
                    predictions = latestRecord.predictions || predictions;
                    recommendations = latestRecord.recommendations || recommendations;
                }

                const weeklyProgress = await WeeklyProgress.getRecentWeeks(req.user.id, 4);
                if (weeklyProgress.length > 0) {
                    progressData = weeklyProgress;
                }
            } catch (dbError) {
                console.error('Error fetching user data:', dbError);
            }
        }

        // Create PDF document
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
            info: {
                Title: 'Health Assessment Report',
                Author: 'AI Health Recommendation System',
                Subject: 'Personal Health Report'
            }
        });

        // Pipe to file
        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        // ===========================================
        // HEADER
        // ===========================================
        doc.fontSize(24)
           .fillColor('#2563eb')
           .text('🏥 Health Assessment Report', { align: 'center' });
        
        doc.moveDown(0.5);
        doc.fontSize(12)
           .fillColor('#666')
           .text(`Generated on: ${new Date().toLocaleDateString('en-US', { 
               weekday: 'long', 
               year: 'numeric', 
               month: 'long', 
               day: 'numeric' 
           })}`, { align: 'center' });
        
        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#e5e7eb');
        doc.moveDown();

        // ===========================================
        // USER DETAILS
        // ===========================================
        doc.fontSize(16)
           .fillColor('#1f2937')
           .text('📋 Personal Information', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(11).fillColor('#374151');
        
        const userDetails = [
            ['Name', userData.name || 'Not provided'],
            ['Age', userData.age ? `${userData.age} years` : 'Not provided'],
            ['Gender', userData.gender || 'Not provided'],
            ['Height', userData.height ? `${userData.height} m` : 'Not provided'],
            ['Weight', userData.weight ? `${userData.weight} kg` : 'Not provided'],
            ['BMI', userData.bmi ? userData.bmi.toFixed(1) : (userData.height && userData.weight ? 
                (userData.weight / (userData.height * userData.height)).toFixed(1) : 'Not calculated')]
        ];

        userDetails.forEach(([label, value]) => {
            doc.text(`${label}: `, { continued: true })
               .fillColor('#1f2937')
               .text(value);
            doc.fillColor('#374151');
        });

        doc.moveDown();

        // ===========================================
        // ML PREDICTIONS
        // ===========================================
        doc.fontSize(16)
           .fillColor('#1f2937')
           .text('🤖 AI Health Predictions', { underline: true });
        doc.moveDown(0.5);

        // Obesity Prediction
        if (predictions.obesity) {
            doc.fontSize(13).fillColor('#dc2626').text('Obesity Risk Assessment');
            doc.fontSize(11).fillColor('#374151');
            doc.text(`Risk Level: ${predictions.obesity.risk_level || predictions.obesity.riskLevel || 'N/A'}`);
            doc.text(`Risk Score: ${predictions.obesity.risk_score || predictions.obesity.riskScore || 'N/A'}%`);
            doc.text(`Confidence: ${predictions.obesity.confidence || 'N/A'}%`);
            doc.moveDown(0.5);
        }

        // Diabetes Prediction
        if (predictions.diabetes) {
            doc.fontSize(13).fillColor('#f59e0b').text('Diabetes Risk Assessment');
            doc.fontSize(11).fillColor('#374151');
            doc.text(`Result: ${predictions.diabetes.result || (predictions.diabetes.hasDiabetes ? 'Positive' : 'Negative')}`);
            doc.text(`Risk Level: ${predictions.diabetes.risk_level || predictions.diabetes.riskLevel || 'N/A'}`);
            doc.text(`Risk Score: ${predictions.diabetes.risk_score || predictions.diabetes.riskScore || 'N/A'}%`);
            doc.moveDown(0.5);
        }

        // Heart Disease Prediction
        if (predictions.heart) {
            doc.fontSize(13).fillColor('#ef4444').text('Heart Disease Risk Assessment');
            doc.fontSize(11).fillColor('#374151');
            doc.text(`Result: ${predictions.heart.result || (predictions.heart.hasHeartDisease ? 'Risk Detected' : 'Low Risk')}`);
            doc.text(`Risk Level: ${predictions.heart.risk_level || predictions.heart.riskLevel || 'N/A'}`);
            doc.text(`Risk Score: ${predictions.heart.risk_score || predictions.heart.riskScore || 'N/A'}%`);
            doc.moveDown(0.5);
        }

        // Overall Health Score
        if (predictions.overallHealthScore) {
            doc.fontSize(13).fillColor('#10b981').text('Overall Health Score');
            doc.fontSize(18).fillColor('#059669').text(`${predictions.overallHealthScore}/100`);
            doc.moveDown();
        }

        // ===========================================
        // DIET PLAN
        // ===========================================
        if (recommendations.dietPlan) {
            doc.addPage();
            doc.fontSize(16)
               .fillColor('#1f2937')
               .text('🥗 Personalized Diet Plan', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(11).fillColor('#374151');
            doc.text(`Diet Type: ${recommendations.dietPlan.type || 'Balanced'}`);
            doc.text(`Daily Calories: ${recommendations.dietPlan.dailyCalories || 'N/A'} kcal`);
            
            if (recommendations.dietPlan.macros) {
                doc.moveDown(0.5);
                doc.fontSize(12).fillColor('#1f2937').text('Macronutrient Distribution:');
                doc.fontSize(11).fillColor('#374151');
                doc.text(`• Protein: ${recommendations.dietPlan.macros.protein || 0}g`);
                doc.text(`• Carbohydrates: ${recommendations.dietPlan.macros.carbs || 0}g`);
                doc.text(`• Fats: ${recommendations.dietPlan.macros.fats || 0}g`);
            }

            if (recommendations.dietPlan.meals && recommendations.dietPlan.meals.length > 0) {
                doc.moveDown(0.5);
                doc.fontSize(12).fillColor('#1f2937').text('Meal Schedule:');
                doc.fontSize(10).fillColor('#374151');
                
                recommendations.dietPlan.meals.forEach(meal => {
                    doc.text(`${meal.name} (${meal.time}): ${meal.calories} kcal`);
                    if (meal.items && meal.items.length > 0) {
                        meal.items.forEach(item => {
                            doc.text(`  - ${item}`);
                        });
                    }
                });
            }

            if (recommendations.dietPlan.tips && recommendations.dietPlan.tips.length > 0) {
                doc.moveDown(0.5);
                doc.fontSize(12).fillColor('#1f2937').text('Diet Tips:');
                doc.fontSize(10).fillColor('#374151');
                recommendations.dietPlan.tips.slice(0, 5).forEach(tip => {
                    doc.text(`• ${tip}`);
                });
            }
        }

        // ===========================================
        // WORKOUT PLAN
        // ===========================================
        if (recommendations.workoutPlan) {
            doc.moveDown();
            doc.fontSize(16)
               .fillColor('#1f2937')
               .text('🏋️ Personalized Workout Plan', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(11).fillColor('#374151');
            doc.text(`Age Group: ${recommendations.workoutPlan.ageGroup || 'N/A'}`);
            doc.text(`Fitness Level: ${recommendations.workoutPlan.fitnessLevel || 'Beginner'}`);

            if (recommendations.workoutPlan.weeklySchedule && recommendations.workoutPlan.weeklySchedule.length > 0) {
                doc.moveDown(0.5);
                doc.fontSize(12).fillColor('#1f2937').text('Weekly Schedule:');
                doc.fontSize(10).fillColor('#374151');
                
                recommendations.workoutPlan.weeklySchedule.slice(0, 7).forEach(day => {
                    if (day.restDay) {
                        doc.text(`${day.day}: Rest Day`);
                    } else {
                        doc.text(`${day.day}: ${day.totalDuration || 0} minutes`);
                        if (day.exercises && day.exercises.length > 0) {
                            day.exercises.slice(0, 3).forEach(exercise => {
                                const details = exercise.duration 
                                    ? `${exercise.duration} min` 
                                    : `${exercise.sets}x${exercise.reps}`;
                                doc.text(`  - ${exercise.name} (${details})`);
                            });
                        }
                    }
                });
            }

            if (recommendations.workoutPlan.tips && recommendations.workoutPlan.tips.length > 0) {
                doc.moveDown(0.5);
                doc.fontSize(12).fillColor('#1f2937').text('Exercise Tips:');
                doc.fontSize(10).fillColor('#374151');
                recommendations.workoutPlan.tips.slice(0, 5).forEach(tip => {
                    doc.text(`• ${tip}`);
                });
            }
        }

        // ===========================================
        // CALORIE & WATER NEEDS
        // ===========================================
        doc.addPage();
        doc.fontSize(16)
           .fillColor('#1f2937')
           .text('📊 Daily Requirements', { underline: true });
        doc.moveDown(0.5);

        if (calorieData.maintenance || calorieData.bmr) {
            doc.fontSize(13).fillColor('#10b981').text('Calorie Requirements');
            doc.fontSize(11).fillColor('#374151');
            if (calorieData.bmr) doc.text(`BMR (Basal Metabolic Rate): ${calorieData.bmr} kcal`);
            if (calorieData.maintenance) doc.text(`Maintenance Calories: ${calorieData.maintenance} kcal`);
            if (calorieData.weightLoss) doc.text(`For Weight Loss: ${calorieData.weightLoss} kcal`);
            if (calorieData.weightGain) doc.text(`For Weight Gain: ${calorieData.weightGain} kcal`);
            doc.moveDown();
        }

        if (waterData.dailyIntake || waterData.ml) {
            doc.fontSize(13).fillColor('#3b82f6').text('Water Intake Requirement');
            doc.fontSize(11).fillColor('#374151');
            const waterMl = waterData.dailyIntake?.ml || waterData.ml || 2500;
            doc.text(`Daily Requirement: ${waterMl} ml (${(waterMl/1000).toFixed(1)} liters)`);
            doc.text(`Number of Glasses: ${Math.round(waterMl/250)} glasses (250ml each)`);
            doc.moveDown();
        }

        // ===========================================
        // WEEKLY PROGRESS SUMMARY
        // ===========================================
        if (progressData && (Array.isArray(progressData) ? progressData.length > 0 : progressData.summary)) {
            doc.fontSize(16)
               .fillColor('#1f2937')
               .text('📈 Weekly Progress Summary', { underline: true });
            doc.moveDown(0.5);

            const weekData = Array.isArray(progressData) ? progressData[0] : progressData;
            if (weekData && weekData.summary) {
                doc.fontSize(11).fillColor('#374151');
                if (weekData.summary.avgWeight) doc.text(`Average Weight: ${weekData.summary.avgWeight.toFixed(1)} kg`);
                if (weekData.summary.weightChange) {
                    const change = weekData.summary.weightChange;
                    doc.text(`Weight Change: ${change > 0 ? '+' : ''}${change.toFixed(1)} kg`);
                }
                if (weekData.summary.avgDailySteps) doc.text(`Average Daily Steps: ${Math.round(weekData.summary.avgDailySteps)}`);
                if (weekData.summary.avgSleepHours) doc.text(`Average Sleep: ${weekData.summary.avgSleepHours.toFixed(1)} hours`);
                if (weekData.summary.avgDailyWater) doc.text(`Average Water Intake: ${Math.round(weekData.summary.avgDailyWater)} ml`);
            }
            doc.moveDown();
        }

        // ===========================================
        // LIFESTYLE TIPS
        // ===========================================
        if (recommendations.lifestyleTips && recommendations.lifestyleTips.length > 0) {
            doc.fontSize(16)
               .fillColor('#1f2937')
               .text('💡 Lifestyle Recommendations', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(10).fillColor('#374151');
            recommendations.lifestyleTips.slice(0, 8).forEach(tip => {
                const priorityIcon = tip.priority === 'high' ? '⚠️' : tip.priority === 'medium' ? '📌' : '✓';
                doc.text(`${priorityIcon} [${tip.category?.toUpperCase() || 'GENERAL'}] ${tip.tip}`);
            });
            doc.moveDown();
        }

        // ===========================================
        // MEDICAL ADVICE
        // ===========================================
        if (recommendations.medicalAdvice && recommendations.medicalAdvice.length > 0) {
            doc.fontSize(16)
               .fillColor('#dc2626')
               .text('⚕️ Medical Recommendations', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(10).fillColor('#374151');
            recommendations.medicalAdvice.forEach(advice => {
                const urgencyColor = advice.urgency === 'immediate' ? '#dc2626' : 
                                    advice.urgency === 'soon' ? '#f59e0b' : '#10b981';
                doc.fillColor(urgencyColor)
                   .text(`[${advice.urgency?.toUpperCase() || 'ROUTINE'}]`, { continued: true })
                   .fillColor('#374151')
                   .text(` ${advice.concern}: ${advice.recommendation}`);
            });
            doc.moveDown();
        }

        // ===========================================
        // DISCLAIMER
        // ===========================================
        doc.addPage();
        doc.fontSize(16)
           .fillColor('#dc2626')
           .text('⚠️ Medical Disclaimer', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10).fillColor('#374151');
        doc.text(
            'This health report is generated using AI-based predictive models and is intended for ' +
            'informational purposes only. The predictions, recommendations, and health scores ' +
            'provided in this report should NOT be considered as medical advice, diagnosis, or treatment.',
            { align: 'justify' }
        );
        doc.moveDown(0.5);
        doc.text(
            'Important Points:',
            { underline: true }
        );
        doc.text('• This report is not a substitute for professional medical advice');
        doc.text('• Always consult with a qualified healthcare provider before making health decisions');
        doc.text('• The AI predictions are based on statistical models and may not be 100% accurate');
        doc.text('• Individual health conditions may vary and require personalized medical attention');
        doc.text('• If you experience any medical emergency, please contact emergency services immediately');
        doc.moveDown(0.5);
        doc.text(
            'By using this health assessment tool, you acknowledge that you understand these limitations ' +
            'and agree to seek professional medical advice for any health concerns.',
            { align: 'justify' }
        );

        // ===========================================
        // FOOTER
        // ===========================================
        doc.moveDown(2);
        doc.fontSize(9)
           .fillColor('#9ca3af')
           .text('─'.repeat(80), { align: 'center' });
        doc.text(
            'AI Health Recommendation System | Report ID: ' + reportId,
            { align: 'center' }
        );
        doc.text(
            `Generated: ${new Date().toISOString()}`,
            { align: 'center' }
        );

        // Finalize PDF
        doc.end();

        // Wait for file to be written
        writeStream.on('finish', () => {
            res.json({
                success: true,
                message: 'Health report generated successfully',
                reportId,
                downloadUrl: `/static/reports/${filename}`,
                filename
            });
        });

        writeStream.on('error', (error) => {
            console.error('Error writing PDF:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate PDF'
            });
        });

    } catch (error) {
        console.error('Generate health report error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate health report'
        });
    }
};

// =============================================================================
// DOWNLOAD REPORT
// =============================================================================
exports.downloadReport = async (req, res) => {
    try {
        const { reportId } = req.params;
        const filename = `health-report-${reportId}.pdf`;
        const filePath = path.join(reportsDir, filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                error: 'Report not found'
            });
        }

        res.download(filePath, filename);
    } catch (error) {
        console.error('Download report error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to download report'
        });
    }
};

// =============================================================================
// GET REPORTS LIST
// =============================================================================
exports.getReportsList = async (req, res) => {
    try {
        const files = fs.readdirSync(reportsDir);
        const reports = files
            .filter(file => file.endsWith('.pdf'))
            .map(file => {
                const stats = fs.statSync(path.join(reportsDir, file));
                return {
                    filename: file,
                    reportId: file.replace('health-report-', '').replace('.pdf', ''),
                    createdAt: stats.birthtime,
                    size: stats.size,
                    downloadUrl: `/static/reports/${file}`
                };
            })
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({
            success: true,
            reports
        });
    } catch (error) {
        console.error('Get reports list error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get reports list'
        });
    }
};
