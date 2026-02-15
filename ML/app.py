"""
=============================================================================
Flask ML API Server
=============================================================================
Provides REST API endpoints for health predictions:
- /predict/obesity    - Obesity risk classification
- /predict/diabetes   - Diabetes risk prediction
- /predict/heart      - Heart disease prediction
- /predict/combined   - All predictions combined

Runs on port 5000 by default.
=============================================================================
"""

import os
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import traceback

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# =============================================================================
# LOAD MODELS
# =============================================================================
print("🔄 Loading ML models...")

try:
    # Obesity model
    obesity_model = joblib.load('models/obesity_model.pkl')
    obesity_scaler = joblib.load('scalers/obesity_scaler.pkl')
    obesity_encoders = joblib.load('encoders/obesity_encoders.pkl')
    obesity_features = joblib.load('models/obesity_features.pkl')
    print("✅ Obesity model loaded")
    
    # Diabetes model
    diabetes_model = joblib.load('models/diabetes_model.pkl')
    diabetes_scaler = joblib.load('scalers/diabetes_scaler.pkl')
    diabetes_features = joblib.load('models/diabetes_features.pkl')
    print("✅ Diabetes model loaded")
    
    # Heart disease model
    heart_model = joblib.load('models/heart_model.pkl')
    heart_scaler = joblib.load('scalers/heart_scaler.pkl')
    heart_encoders = joblib.load('encoders/heart_encoders.pkl')
    heart_features = joblib.load('models/heart_features.pkl')
    print("✅ Heart disease model loaded")
    
    MODELS_LOADED = True
except Exception as e:
    print(f"❌ Error loading models: {e}")
    print("Please run 'python train_models.py' first to train the models.")
    MODELS_LOADED = False

# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

def get_obesity_category_name(encoded_value):
    """Convert encoded obesity category to human-readable name"""
    if 'target' in obesity_encoders:
        return obesity_encoders['target'].inverse_transform([encoded_value])[0]
    return str(encoded_value)

def prepare_obesity_input(data):
    """Prepare input data for obesity prediction"""
    # Create dataframe with expected features
    input_df = pd.DataFrame([{
        'Gender': data.get('Gender', 'Male'),
        'Age': float(data.get('Age', 25)),
        'Height': float(data.get('Height', 1.7)),
        'Weight': float(data.get('Weight', 70)),
        'family_history_with_overweight': data.get('family_history_with_overweight', 'yes'),
        'FAVC': data.get('FAVC', 'yes'),
        'FCVC': float(data.get('FCVC', 2)),
        'NCP': float(data.get('NCP', 3)),
        'CAEC': data.get('CAEC', 'Sometimes'),
        'SMOKE': data.get('SMOKE', 'no'),
        'CH2O': float(data.get('CH2O', 2)),
        'SCC': data.get('SCC', 'no'),
        'FAF': float(data.get('FAF', 1)),
        'TUE': float(data.get('TUE', 1)),
        'CALC': data.get('CALC', 'Sometimes'),
        'MTRANS': data.get('MTRANS', 'Public_Transportation')
    }])
    
    # Encode categorical features
    for col, encoder in obesity_encoders.items():
        if col != 'target' and col in input_df.columns:
            try:
                input_df[col] = encoder.transform(input_df[col])
            except ValueError:
                # Handle unseen categories
                input_df[col] = 0
    
    # Ensure correct feature order
    input_df = input_df[obesity_features]
    
    return input_df

def prepare_diabetes_input(data):
    """Prepare input data for diabetes prediction"""
    return np.array([[
        float(data.get('Pregnancies', 0)),
        float(data.get('Glucose', 100)),
        float(data.get('BloodPressure', 70)),
        float(data.get('SkinThickness', 20)),
        float(data.get('Insulin', 80)),
        float(data.get('BMI', 25)),
        float(data.get('DiabetesPedigreeFunction', 0.5)),
        float(data.get('Age', 30))
    ]])

def prepare_heart_input(data):
    """Prepare input data for heart disease prediction"""
    # Map sex value
    sex_value = data.get('Sex', data.get('sex', 'Male'))
    if sex_value in ['M', 'Male', 'male']:
        sex_value = 'Male'
    else:
        sex_value = 'Female'
    
    # Map chest pain type - MUST match exact case from dataset
    chest_pain = data.get('ChestPainType', data.get('chest_pain_type', 'Typical angina'))
    chest_pain_map = {
        'ATA': 'Atypical angina',
        'NAP': 'Non-anginal pain', 
        'ASY': 'Asymptomatic',
        'TA': 'Typical angina',
        'Atypical Angina': 'Atypical angina',
        'Non-anginal Pain': 'Non-anginal pain',
        'Typical Angina': 'Typical angina'
    }
    chest_pain = chest_pain_map.get(chest_pain, chest_pain)
    
    # Map fasting blood sugar
    fasting_bs = data.get('FastingBS', data.get('fasting_blood_sugar', 0))
    if isinstance(fasting_bs, (int, float)):
        fasting_bs = 'Greater than 120 mg/ml' if fasting_bs == 1 else 'Lower than 120 mg/ml'
    
    # Map exercise angina
    exercise_angina = data.get('ExerciseAngina', data.get('exercise_induced_angina', 'No'))
    if exercise_angina in ['Y', 'Yes', 'yes', True, 1]:
        exercise_angina = 'Yes'
    else:
        exercise_angina = 'No'
    
    # Map slope
    slope = data.get('ST_Slope', data.get('slope', 'Flat'))
    slope_map = {'Up': 'Upsloping', 'Flat': 'Flat', 'Down': 'Downsloping'}
    slope = slope_map.get(slope, slope)
    
    input_df = pd.DataFrame([{
        'age': int(data.get('Age', data.get('age', 50))),
        'sex': sex_value,
        'chest_pain_type': chest_pain,
        'resting_blood_pressure': int(data.get('RestingBP', data.get('resting_blood_pressure', 120))),
        'cholestoral': int(data.get('Cholesterol', data.get('cholestoral', 200))),
        'fasting_blood_sugar': fasting_bs,
        'rest_ecg': data.get('RestingECG', data.get('rest_ecg', 'Normal')),
        'Max_heart_rate': int(data.get('MaxHR', data.get('Max_heart_rate', 150))),
        'exercise_induced_angina': exercise_angina,
        'oldpeak': float(data.get('Oldpeak', data.get('oldpeak', 0))),
        'slope': slope,
        'vessels_colored_by_flourosopy': data.get('vessels_colored_by_flourosopy', 'Zero'),
        'thalassemia': data.get('thalassemia', 'Normal')
    }])
    
    # Encode categorical features
    for col, encoder in heart_encoders.items():
        if col in input_df.columns:
            try:
                input_df[col] = encoder.transform(input_df[col])
            except ValueError:
                # Handle unknown categories
                input_df[col] = 0
    
    # Ensure correct feature order
    input_df = input_df[heart_features]
    
    return input_df

# =============================================================================
# API ROUTES
# =============================================================================

@app.route('/', methods=['GET'])
def home():
    """API information endpoint"""
    return jsonify({
        'name': 'Health AI Prediction API',
        'version': '1.0.0',
        'status': 'running',
        'models_loaded': MODELS_LOADED,
        'endpoints': {
            'GET /': 'API information',
            'GET /health': 'Health check',
            'POST /predict/obesity': 'Obesity prediction',
            'POST /predict/diabetes': 'Diabetes prediction',
            'POST /predict/heart': 'Heart disease prediction',
            'POST /predict/combined': 'All predictions combined'
        }
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models_loaded': MODELS_LOADED
    })

@app.route('/predict/obesity', methods=['POST'])
def predict_obesity():
    """Obesity risk prediction"""
    if not MODELS_LOADED:
        return jsonify({'error': 'Models not loaded. Please train models first.'}), 500
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Prepare input
        input_data = prepare_obesity_input(data)
        input_scaled = obesity_scaler.transform(input_data)
        
        # Predict
        prediction = obesity_model.predict(input_scaled)[0]
        probabilities = obesity_model.predict_proba(input_scaled)[0]
        
        # Get category name
        category = get_obesity_category_name(prediction)
        
        return jsonify({
            'success': True,
            'prediction': category,
            'prediction_encoded': int(prediction),
            'probability': float(max(probabilities)),
            'all_probabilities': {
                get_obesity_category_name(i): float(p) 
                for i, p in enumerate(probabilities)
            }
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes():
    """Diabetes risk prediction"""
    if not MODELS_LOADED:
        return jsonify({'error': 'Models not loaded. Please train models first.'}), 500
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Prepare input
        input_data = prepare_diabetes_input(data)
        input_scaled = diabetes_scaler.transform(input_data)
        
        # Predict
        prediction = diabetes_model.predict(input_scaled)[0]
        probabilities = diabetes_model.predict_proba(input_scaled)[0]
        
        return jsonify({
            'success': True,
            'prediction': int(prediction),
            'risk_level': 'High Risk' if prediction == 1 else 'Low Risk',
            'probability': float(probabilities[1]),  # Probability of diabetes
            'probabilities': {
                'no_diabetes': float(probabilities[0]),
                'diabetes': float(probabilities[1])
            }
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/predict/heart', methods=['POST'])
def predict_heart():
    """Heart disease prediction"""
    if not MODELS_LOADED:
        return jsonify({'error': 'Models not loaded. Please train models first.'}), 500
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Prepare input
        input_data = prepare_heart_input(data)
        input_scaled = heart_scaler.transform(input_data)
        
        # Predict
        prediction = heart_model.predict(input_scaled)[0]
        probabilities = heart_model.predict_proba(input_scaled)[0]
        
        # NOTE: In this dataset, target=0 means heart disease present, target=1 means healthy
        # So we invert the interpretation
        has_heart_disease = prediction == 0
        heart_disease_prob = float(probabilities[0])  # probability of class 0 (heart disease)
        
        return jsonify({
            'success': True,
            'prediction': 1 if has_heart_disease else 0,  # 1 = heart disease, 0 = healthy
            'risk_level': 'High Risk' if has_heart_disease else 'Low Risk',
            'probability': heart_disease_prob,
            'probabilities': {
                'no_heart_disease': float(probabilities[1]),  # class 1 = healthy
                'heart_disease': float(probabilities[0])  # class 0 = heart disease
            }
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/predict/combined', methods=['POST'])
def predict_combined():
    """Combined prediction for all three models"""
    if not MODELS_LOADED:
        return jsonify({'error': 'Models not loaded. Please train models first.'}), 500
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        results = {
            'success': True,
            'predictions': {}
        }
        
        # Obesity prediction
        try:
            obesity_data = data.get('obesityData', data)
            obesity_input = prepare_obesity_input(obesity_data)
            obesity_scaled = obesity_scaler.transform(obesity_input)
            obesity_pred = obesity_model.predict(obesity_scaled)[0]
            obesity_proba = obesity_model.predict_proba(obesity_scaled)[0]
            
            results['predictions']['obesity'] = {
                'prediction': get_obesity_category_name(obesity_pred),
                'probability': float(max(obesity_proba))
            }
        except Exception as e:
            results['predictions']['obesity'] = {'error': str(e)}
        
        # Diabetes prediction
        try:
            diabetes_data = data.get('diabetesData', data)
            diabetes_input = prepare_diabetes_input(diabetes_data)
            diabetes_scaled = diabetes_scaler.transform(diabetes_input)
            diabetes_pred = diabetes_model.predict(diabetes_scaled)[0]
            diabetes_proba = diabetes_model.predict_proba(diabetes_scaled)[0]
            
            results['predictions']['diabetes'] = {
                'prediction': int(diabetes_pred),
                'risk_level': 'High Risk' if diabetes_pred == 1 else 'Low Risk',
                'probability': float(diabetes_proba[1])
            }
        except Exception as e:
            results['predictions']['diabetes'] = {'error': str(e)}
        
        # Heart disease prediction
        try:
            heart_data = data.get('heartData', data)
            heart_input = prepare_heart_input(heart_data)
            heart_scaled = heart_scaler.transform(heart_input)
            heart_pred = heart_model.predict(heart_scaled)[0]
            heart_proba = heart_model.predict_proba(heart_scaled)[0]
            
            results['predictions']['heart'] = {
                'prediction': int(heart_pred),
                'risk_level': 'High Risk' if heart_pred == 1 else 'Low Risk',
                'probability': float(heart_proba[1])
            }
        except Exception as e:
            results['predictions']['heart'] = {'error': str(e)}
        
        # Generate recommendations based on predictions
        results['recommendations'] = generate_recommendations(results['predictions'])
        
        return jsonify(results)
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

def generate_recommendations(predictions):
    """Generate health recommendations based on predictions"""
    recommendations = {
        'diet': [],
        'workout': [],
        'lifestyle': []
    }
    
    # Obesity-based recommendations
    obesity_pred = predictions.get('obesity', {}).get('prediction', '')
    if 'Obesity' in obesity_pred or 'Overweight' in obesity_pred:
        recommendations['diet'].extend([
            'Reduce portion sizes and avoid second helpings',
            'Increase fiber intake with vegetables and whole grains',
            'Limit sugary drinks and switch to water',
            'Avoid processed and fast foods'
        ])
        recommendations['workout'].extend([
            'Start with 30 minutes of walking daily',
            'Gradually increase to moderate-intensity exercise',
            'Include strength training 2-3 times per week',
            'Take stairs instead of elevators'
        ])
        recommendations['lifestyle'].extend([
            'Track your food intake with a journal or app',
            'Get 7-8 hours of quality sleep',
            'Manage stress through meditation or hobbies'
        ])
    
    # Diabetes-based recommendations
    if predictions.get('diabetes', {}).get('prediction') == 1:
        recommendations['diet'].extend([
            'Monitor carbohydrate intake',
            'Choose low glycemic index foods',
            'Eat at regular intervals',
            'Limit refined sugars and white bread'
        ])
        recommendations['workout'].extend([
            'Regular aerobic exercise helps control blood sugar',
            'Post-meal walks can help reduce glucose spikes',
            'Aim for 150 minutes of moderate exercise weekly'
        ])
        recommendations['lifestyle'].extend([
            'Monitor blood glucose levels regularly',
            'Schedule regular check-ups with healthcare provider',
            'Keep a health diary'
        ])
    
    # Heart disease-based recommendations
    if predictions.get('heart', {}).get('prediction') == 1:
        recommendations['diet'].extend([
            'Reduce sodium intake to less than 2,300mg daily',
            'Increase omega-3 fatty acids from fish',
            'Eat more fruits, vegetables, and whole grains',
            'Limit saturated and trans fats'
        ])
        recommendations['workout'].extend([
            'Moderate cardio exercises like swimming or cycling',
            'Avoid sudden high-intensity activities',
            'Consult doctor before starting new exercise programs'
        ])
        recommendations['lifestyle'].extend([
            'Quit smoking if applicable',
            'Limit alcohol consumption',
            'Monitor blood pressure regularly',
            'Manage stress levels'
        ])
    
    # Default recommendations if no risks detected
    if not any([
        'Obesity' in obesity_pred or 'Overweight' in obesity_pred,
        predictions.get('diabetes', {}).get('prediction') == 1,
        predictions.get('heart', {}).get('prediction') == 1
    ]):
        recommendations['diet'] = [
            'Maintain a balanced diet with all food groups',
            'Stay hydrated with 8 glasses of water daily',
            'Include colorful vegetables in every meal'
        ]
        recommendations['workout'] = [
            'Continue regular physical activity',
            'Mix cardio and strength training',
            'Stay active throughout the day'
        ]
        recommendations['lifestyle'] = [
            'Keep up your healthy habits',
            'Get regular health check-ups',
            'Maintain work-life balance'
        ]
    
    # Remove duplicates while preserving order
    for key in recommendations:
        recommendations[key] = list(dict.fromkeys(recommendations[key]))
    
    return recommendations

# =============================================================================
# MAIN
# =============================================================================

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    debug = False  # Disable debug mode to prevent reloader issues
    
    print(f"""
╔══════════════════════════════════════════════════════════╗
║          🏥 Health AI Prediction API Server 🏥            ║
╠══════════════════════════════════════════════════════════╣
║  Running on: http://localhost:{port}                       ║
║  Debug mode: {debug}                                       ║
║  Models loaded: {MODELS_LOADED}                              ║
╚══════════════════════════════════════════════════════════╝
    """)
    
    app.run(host='0.0.0.0', port=port, debug=debug, threaded=True)
