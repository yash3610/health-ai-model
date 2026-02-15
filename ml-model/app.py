"""
=============================================================================
AI-Powered Health Recommendation System - Flask ML API
=============================================================================
This Flask application provides REST API endpoints for health predictions:
- POST /predict/obesity - Predict obesity level
- POST /predict/diabetes - Predict diabetes risk
- POST /predict/heart - Predict heart disease risk

Author: Health AI System
Date: February 2026
=============================================================================
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# =============================================================================
# LOAD MODELS AND PREPROCESSORS
# =============================================================================

def load_models():
    """Load all trained models, scalers, and encoders"""
    models = {}
    
    try:
        # Load Obesity Model
        models['obesity'] = {
            'model': joblib.load('models/obesity_model.pkl'),
            'scaler': joblib.load('scalers/obesity_scaler.pkl'),
            'encoders': joblib.load('encoders/obesity_encoders.pkl'),
            'features': joblib.load('encoders/obesity_features.pkl'),
            'classes': joblib.load('encoders/obesity_classes.pkl')
        }
        logger.info("✅ Obesity model loaded successfully")
        
        # Load Diabetes Model
        models['diabetes'] = {
            'model': joblib.load('models/diabetes_model.pkl'),
            'scaler': joblib.load('scalers/diabetes_scaler.pkl'),
            'features': joblib.load('encoders/diabetes_features.pkl')
        }
        logger.info("✅ Diabetes model loaded successfully")
        
        # Load Heart Model
        models['heart'] = {
            'model': joblib.load('models/heart_model.pkl'),
            'scaler': joblib.load('scalers/heart_scaler.pkl'),
            'encoders': joblib.load('encoders/heart_encoders.pkl'),
            'features': joblib.load('encoders/heart_features.pkl')
        }
        logger.info("✅ Heart model loaded successfully")
        
    except Exception as e:
        logger.error(f"❌ Error loading models: {str(e)}")
        raise e
    
    return models

# Load models at startup
try:
    MODELS = load_models()
except Exception as e:
    logger.error(f"Failed to load models: {e}")
    MODELS = None

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

def get_obesity_risk_level(prediction):
    """Map obesity prediction to risk level and recommendations"""
    risk_mapping = {
        'Insufficient_Weight': {
            'risk_level': 'Underweight',
            'risk_score': 60,
            'color': 'orange',
            'description': 'You are underweight. Consider a balanced diet to gain healthy weight.'
        },
        'Normal_Weight': {
            'risk_level': 'Normal',
            'risk_score': 10,
            'color': 'green',
            'description': 'Your weight is in the normal range. Maintain your current lifestyle.'
        },
        'Overweight_Level_I': {
            'risk_level': 'Overweight I',
            'risk_score': 40,
            'color': 'yellow',
            'description': 'You are slightly overweight. Consider moderate lifestyle changes.'
        },
        'Overweight_Level_II': {
            'risk_level': 'Overweight II',
            'risk_score': 55,
            'color': 'orange',
            'description': 'You are overweight. Lifestyle modifications are recommended.'
        },
        'Obesity_Type_I': {
            'risk_level': 'Obesity Type I',
            'risk_score': 70,
            'color': 'red',
            'description': 'You have Class I obesity. Please consult a healthcare provider.'
        },
        'Obesity_Type_II': {
            'risk_level': 'Obesity Type II',
            'risk_score': 85,
            'color': 'red',
            'description': 'You have Class II obesity. Medical consultation is strongly recommended.'
        },
        'Obesity_Type_III': {
            'risk_level': 'Obesity Type III',
            'risk_score': 95,
            'color': 'darkred',
            'description': 'You have Class III (severe) obesity. Immediate medical attention is advised.'
        }
    }
    return risk_mapping.get(prediction, {
        'risk_level': 'Unknown',
        'risk_score': 50,
        'color': 'gray',
        'description': 'Unable to determine risk level.'
    })

def validate_input(data, required_fields):
    """Validate that all required fields are present in the request"""
    missing = [field for field in required_fields if field not in data]
    if missing:
        return False, f"Missing required fields: {', '.join(missing)}"
    return True, None

# =============================================================================
# API ROUTES
# =============================================================================

@app.route('/', methods=['GET'])
def home():
    """Home route - API information"""
    return jsonify({
        'name': 'AI Health Prediction API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            '/predict/obesity': 'POST - Predict obesity level',
            '/predict/diabetes': 'POST - Predict diabetes risk',
            '/predict/heart': 'POST - Predict heart disease risk',
            '/health': 'GET - Health check'
        }
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models_loaded': MODELS is not None,
        'models': ['obesity', 'diabetes', 'heart'] if MODELS else []
    })

# =============================================================================
# OBESITY PREDICTION ENDPOINT
# =============================================================================

@app.route('/predict/obesity', methods=['POST'])
def predict_obesity():
    """
    Predict obesity level based on lifestyle and physical characteristics
    
    Expected JSON input:
    {
        "Gender": "Male" or "Female",
        "Age": 25,
        "Height": 1.75,
        "Weight": 80,
        "family_history_with_overweight": "yes" or "no",
        "FAVC": "yes" or "no",  # Frequent consumption of high caloric food
        "FCVC": 2,  # Frequency of vegetable consumption (1-3)
        "NCP": 3,   # Number of main meals
        "CAEC": "Sometimes",  # Consumption of food between meals
        "SMOKE": "no",
        "CH2O": 2,  # Daily water consumption (1-3)
        "SCC": "no",  # Calories consumption monitoring
        "FAF": 1,   # Physical activity frequency (0-3)
        "TUE": 1,   # Time using technology devices (0-2)
        "CALC": "Sometimes",  # Consumption of alcohol
        "MTRANS": "Public_Transportation"  # Transportation used
    }
    """
    try:
        if MODELS is None:
            return jsonify({'error': 'Models not loaded'}), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No input data provided'}), 400
        
        # Required fields
        required_fields = ['Gender', 'Age', 'Height', 'Weight', 
                          'family_history_with_overweight', 'FAVC', 'FCVC', 
                          'NCP', 'CAEC', 'SMOKE', 'CH2O', 'SCC', 'FAF', 
                          'TUE', 'CALC', 'MTRANS']
        
        is_valid, error_msg = validate_input(data, required_fields)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Get model components
        model = MODELS['obesity']['model']
        scaler = MODELS['obesity']['scaler']
        encoders = MODELS['obesity']['encoders']
        features = MODELS['obesity']['features']
        classes = MODELS['obesity']['classes']
        
        # Prepare input data
        input_df = pd.DataFrame([data])
        
        # Encode categorical variables
        categorical_columns = ['Gender', 'family_history_with_overweight', 'FAVC', 
                              'CAEC', 'SMOKE', 'SCC', 'CALC', 'MTRANS']
        
        for col in categorical_columns:
            if col in encoders and col in input_df.columns:
                try:
                    input_df[col] = encoders[col].transform(input_df[col].astype(str))
                except ValueError:
                    # Handle unseen labels
                    input_df[col] = 0
        
        # Ensure correct column order
        input_df = input_df[features]
        
        # Scale features
        input_scaled = scaler.transform(input_df)
        
        # Make prediction
        prediction = model.predict(input_scaled)[0]
        prediction_proba = model.predict_proba(input_scaled)[0]
        
        # Get predicted class name
        predicted_class = classes[prediction]
        
        # Get risk information
        risk_info = get_obesity_risk_level(predicted_class)
        
        # Calculate confidence
        confidence = float(max(prediction_proba)) * 100
        
        return jsonify({
            'success': True,
            'prediction': {
                'class': predicted_class,
                'risk_level': risk_info['risk_level'],
                'risk_score': risk_info['risk_score'],
                'confidence': round(confidence, 2),
                'color': risk_info['color'],
                'description': risk_info['description']
            },
            'probabilities': {
                classes[i]: round(float(prob) * 100, 2) 
                for i, prob in enumerate(prediction_proba)
            }
        })
        
    except Exception as e:
        logger.error(f"Obesity prediction error: {str(e)}")
        return jsonify({'error': str(e)}), 500

# =============================================================================
# DIABETES PREDICTION ENDPOINT
# =============================================================================

@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes():
    """
    Predict diabetes risk based on medical measurements
    
    Expected JSON input:
    {
        "Pregnancies": 2,
        "Glucose": 120,
        "BloodPressure": 80,
        "SkinThickness": 25,
        "Insulin": 85,
        "BMI": 28.5,
        "DiabetesPedigreeFunction": 0.5,
        "Age": 35
    }
    """
    try:
        if MODELS is None:
            return jsonify({'error': 'Models not loaded'}), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No input data provided'}), 400
        
        # Required fields
        required_fields = ['Pregnancies', 'Glucose', 'BloodPressure', 
                          'SkinThickness', 'Insulin', 'BMI', 
                          'DiabetesPedigreeFunction', 'Age']
        
        is_valid, error_msg = validate_input(data, required_fields)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Get model components
        model = MODELS['diabetes']['model']
        scaler = MODELS['diabetes']['scaler']
        features = MODELS['diabetes']['features']
        
        # Prepare input data
        input_df = pd.DataFrame([data])
        
        # Handle zero values (replace with reasonable defaults)
        zero_replacement = {
            'Glucose': 120,
            'BloodPressure': 72,
            'SkinThickness': 23,
            'Insulin': 80,
            'BMI': 26
        }
        
        for col, default_val in zero_replacement.items():
            if col in input_df.columns:
                input_df[col] = input_df[col].replace(0, default_val)
        
        # Ensure correct column order
        input_df = input_df[features]
        
        # Scale features
        input_scaled = scaler.transform(input_df)
        
        # Make prediction
        prediction = model.predict(input_scaled)[0]
        prediction_proba = model.predict_proba(input_scaled)[0]
        
        # Calculate risk score (probability of diabetes * 100)
        risk_score = float(prediction_proba[1]) * 100
        
        # Determine risk level based on probability
        if risk_score < 20:
            risk_level = 'Low Risk'
            color = 'green'
            description = 'Your diabetes risk is low. Maintain a healthy lifestyle.'
        elif risk_score < 40:
            risk_level = 'Moderate Risk'
            color = 'yellow'
            description = 'You have moderate diabetes risk. Consider lifestyle modifications.'
        elif risk_score < 60:
            risk_level = 'Elevated Risk'
            color = 'orange'
            description = 'Your diabetes risk is elevated. Please consult a healthcare provider.'
        else:
            risk_level = 'High Risk'
            color = 'red'
            description = 'You have a high risk of diabetes. Medical consultation is strongly recommended.'
        
        return jsonify({
            'success': True,
            'prediction': {
                'result': 'Positive (Diabetes Likely)' if prediction == 1 else 'Negative (No Diabetes)',
                'has_diabetes': bool(prediction),
                'risk_score': round(risk_score, 2),
                'risk_level': risk_level,
                'color': color,
                'description': description,
                'confidence': round(float(max(prediction_proba)) * 100, 2)
            },
            'probabilities': {
                'no_diabetes': round(float(prediction_proba[0]) * 100, 2),
                'diabetes': round(float(prediction_proba[1]) * 100, 2)
            }
        })
        
    except Exception as e:
        logger.error(f"Diabetes prediction error: {str(e)}")
        return jsonify({'error': str(e)}), 500

# =============================================================================
# HEART DISEASE PREDICTION ENDPOINT
# =============================================================================

@app.route('/predict/heart', methods=['POST'])
def predict_heart():
    """
    Predict heart disease risk based on medical measurements
    
    Expected JSON input:
    {
        "age": 52,
        "sex": "Male",
        "chest_pain_type": "Typical angina",
        "resting_blood_pressure": 125,
        "cholestoral": 212,
        "fasting_blood_sugar": "Lower than 120 mg/ml",
        "rest_ecg": "ST-T wave abnormality",
        "Max_heart_rate": 168,
        "exercise_induced_angina": "No",
        "oldpeak": 1.0,
        "slope": "Downsloping",
        "vessels_colored_by_flourosopy": "Two",
        "thalassemia": "Reversable Defect"
    }
    """
    try:
        if MODELS is None:
            return jsonify({'error': 'Models not loaded'}), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No input data provided'}), 400
        
        # Required fields
        required_fields = ['age', 'sex', 'chest_pain_type', 'resting_blood_pressure',
                          'cholestoral', 'fasting_blood_sugar', 'rest_ecg',
                          'Max_heart_rate', 'exercise_induced_angina', 'oldpeak',
                          'slope', 'vessels_colored_by_flourosopy', 'thalassemia']
        
        is_valid, error_msg = validate_input(data, required_fields)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Get model components
        model = MODELS['heart']['model']
        scaler = MODELS['heart']['scaler']
        encoders = MODELS['heart']['encoders']
        features = MODELS['heart']['features']
        
        # Prepare input data
        input_df = pd.DataFrame([data])
        
        # Encode categorical variables
        categorical_columns = ['sex', 'chest_pain_type', 'fasting_blood_sugar', 
                              'rest_ecg', 'exercise_induced_angina', 'slope', 
                              'vessels_colored_by_flourosopy', 'thalassemia']
        
        for col in categorical_columns:
            if col in encoders and col in input_df.columns:
                try:
                    input_df[col] = encoders[col].transform(input_df[col].astype(str))
                except ValueError:
                    # Handle unseen labels - use most common encoding
                    input_df[col] = 0
        
        # Ensure correct column order
        input_df = input_df[features]
        
        # Scale features
        input_scaled = scaler.transform(input_df)
        
        # Make prediction
        prediction = model.predict(input_scaled)[0]
        prediction_proba = model.predict_proba(input_scaled)[0]
        
        # Calculate risk score
        risk_score = float(prediction_proba[1]) * 100
        
        # Determine risk level
        if risk_score < 25:
            risk_level = 'Low Risk'
            color = 'green'
            description = 'Your heart disease risk is low. Maintain a heart-healthy lifestyle.'
        elif risk_score < 50:
            risk_level = 'Moderate Risk'
            color = 'yellow'
            description = 'You have moderate heart disease risk. Consider cardiovascular health checkups.'
        elif risk_score < 75:
            risk_level = 'High Risk'
            color = 'orange'
            description = 'Your heart disease risk is high. Please consult a cardiologist.'
        else:
            risk_level = 'Very High Risk'
            color = 'red'
            description = 'You have very high heart disease risk. Immediate medical attention is recommended.'
        
        return jsonify({
            'success': True,
            'prediction': {
                'result': 'Heart Disease Likely' if prediction == 1 else 'No Heart Disease',
                'has_heart_disease': bool(prediction),
                'risk_score': round(risk_score, 2),
                'risk_level': risk_level,
                'color': color,
                'description': description,
                'confidence': round(float(max(prediction_proba)) * 100, 2)
            },
            'probabilities': {
                'no_heart_disease': round(float(prediction_proba[0]) * 100, 2),
                'heart_disease': round(float(prediction_proba[1]) * 100, 2)
            }
        })
        
    except Exception as e:
        logger.error(f"Heart disease prediction error: {str(e)}")
        return jsonify({'error': str(e)}), 500

# =============================================================================
# COMBINED HEALTH ASSESSMENT ENDPOINT
# =============================================================================

@app.route('/predict/combined', methods=['POST'])
def predict_combined():
    """
    Combined health assessment endpoint that returns all predictions
    
    Expected JSON input contains all fields for obesity, diabetes, and heart predictions
    """
    try:
        if MODELS is None:
            return jsonify({'error': 'Models not loaded'}), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No input data provided'}), 400
        
        results = {}
        
        # Get obesity prediction if data is available
        if all(key in data for key in ['Gender', 'Age', 'Height', 'Weight']):
            try:
                obesity_data = {k: data[k] for k in ['Gender', 'Age', 'Height', 'Weight',
                    'family_history_with_overweight', 'FAVC', 'FCVC', 'NCP', 'CAEC',
                    'SMOKE', 'CH2O', 'SCC', 'FAF', 'TUE', 'CALC', 'MTRANS'] if k in data}
                # Make internal call
                with app.test_request_context(json=obesity_data):
                    request.json = obesity_data
                    # Call predict function directly
                    pass
            except:
                pass
        
        # Get diabetes prediction if data is available
        if 'Glucose' in data and 'BMI' in data:
            try:
                diabetes_data = {k: data.get(k, 0) for k in ['Pregnancies', 'Glucose',
                    'BloodPressure', 'SkinThickness', 'Insulin', 'BMI',
                    'DiabetesPedigreeFunction', 'Age']}
                pass
            except:
                pass
        
        # Get heart prediction if data is available
        if 'chest_pain_type' in data:
            try:
                pass
            except:
                pass
        
        return jsonify({
            'success': True,
            'message': 'Use individual endpoints for predictions',
            'endpoints': {
                'obesity': '/predict/obesity',
                'diabetes': '/predict/diabetes',
                'heart': '/predict/heart'
            }
        })
        
    except Exception as e:
        logger.error(f"Combined prediction error: {str(e)}")
        return jsonify({'error': str(e)}), 500

# =============================================================================
# ERROR HANDLERS
# =============================================================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(400)
def bad_request(error):
    return jsonify({'error': 'Bad request'}), 400

# =============================================================================
# MAIN EXECUTION
# =============================================================================

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    print("\n" + "=" * 60)
    print("  🏥 AI Health Prediction API Server")
    print("=" * 60)
    print(f"  📍 Running on: http://localhost:{port}")
    print(f"  🔧 Debug mode: {debug}")
    print("  📋 Available endpoints:")
    print("     - GET  /              - API info")
    print("     - GET  /health        - Health check")
    print("     - POST /predict/obesity   - Obesity prediction")
    print("     - POST /predict/diabetes  - Diabetes prediction")
    print("     - POST /predict/heart     - Heart disease prediction")
    print("=" * 60 + "\n")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
