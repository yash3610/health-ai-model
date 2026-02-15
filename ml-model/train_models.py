"""
=============================================================================
AI-Powered Health Recommendation System - ML Model Training
=============================================================================
This script trains three machine learning models:
1. Obesity Prediction Model
2. Diabetes Prediction Model
3. Heart Disease Prediction Model

Each model is trained using RandomForestClassifier and compared with 
Logistic Regression for performance evaluation.

Author: Health AI System
Date: February 2026
=============================================================================
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, confusion_matrix, classification_report
import joblib
import warnings
import os

warnings.filterwarnings('ignore')

# Create models directory if it doesn't exist
os.makedirs('models', exist_ok=True)
os.makedirs('scalers', exist_ok=True)
os.makedirs('encoders', exist_ok=True)

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

def print_separator(title):
    """Print a formatted separator for console output"""
    print("\n" + "=" * 80)
    print(f"  {title}")
    print("=" * 80)

def evaluate_model(y_true, y_pred, model_name, is_multiclass=False):
    """
    Evaluate model performance and print metrics
    
    Parameters:
    -----------
    y_true : array-like - True labels
    y_pred : array-like - Predicted labels
    model_name : str - Name of the model for display
    is_multiclass : bool - Whether this is a multiclass classification
    """
    print(f"\n📊 {model_name} Performance Metrics:")
    print("-" * 50)
    
    # Accuracy
    accuracy = accuracy_score(y_true, y_pred)
    print(f"✅ Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    
    # Precision, Recall for multiclass vs binary
    if is_multiclass:
        precision = precision_score(y_true, y_pred, average='weighted', zero_division=0)
        recall = recall_score(y_true, y_pred, average='weighted', zero_division=0)
    else:
        precision = precision_score(y_true, y_pred, average='binary', zero_division=0)
        recall = recall_score(y_true, y_pred, average='binary', zero_division=0)
    
    print(f"🎯 Precision: {precision:.4f}")
    print(f"📈 Recall: {recall:.4f}")
    
    # Confusion Matrix
    print(f"\n📋 Confusion Matrix:")
    cm = confusion_matrix(y_true, y_pred)
    print(cm)
    
    # Classification Report
    print(f"\n📝 Detailed Classification Report:")
    print(classification_report(y_true, y_pred, zero_division=0))
    
    return accuracy, precision, recall

# =============================================================================
# 1. OBESITY MODEL TRAINING
# =============================================================================

def train_obesity_model():
    """
    Train the Obesity Prediction Model
    
    Dataset: ObesityDataSet_raw_and_data_sinthetic.csv
    Target: NObeyesdad (Obesity Level)
    Classes: Normal_Weight, Overweight_Level_I, Overweight_Level_II, 
             Obesity_Type_I, Obesity_Type_II, Obesity_Type_III, Insufficient_Weight
    """
    print_separator("OBESITY PREDICTION MODEL")
    
    # Load dataset
    print("\n📂 Loading Obesity Dataset...")
    df = pd.read_csv('../ML/ObesityDataSet_raw_and_data_sinthetic.csv')
    print(f"   Dataset shape: {df.shape}")
    print(f"   Columns: {list(df.columns)}")
    
    # Display target distribution
    print(f"\n📊 Target Distribution:")
    print(df['NObeyesdad'].value_counts())
    
    # ===========================================
    # Data Preprocessing
    # ===========================================
    print("\n🔧 Preprocessing Data...")
    
    # Handle missing values
    print("   - Checking for missing values...")
    missing = df.isnull().sum()
    if missing.sum() > 0:
        print(f"   - Found {missing.sum()} missing values")
        # Fill numeric columns with median
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].median())
        # Fill categorical columns with mode
        cat_cols = df.select_dtypes(include=['object']).columns
        for col in cat_cols:
            df[col] = df[col].fillna(df[col].mode()[0])
    else:
        print("   - No missing values found ✓")
    
    # Encode categorical features
    print("   - Encoding categorical features...")
    label_encoders = {}
    categorical_columns = ['Gender', 'family_history_with_overweight', 'FAVC', 
                          'CAEC', 'SMOKE', 'SCC', 'CALC', 'MTRANS']
    
    for col in categorical_columns:
        if col in df.columns:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
            label_encoders[col] = le
    
    # Encode target variable
    target_encoder = LabelEncoder()
    df['NObeyesdad'] = target_encoder.fit_transform(df['NObeyesdad'])
    label_encoders['NObeyesdad'] = target_encoder
    
    # Save encoders
    joblib.dump(label_encoders, 'encoders/obesity_encoders.pkl')
    print("   - Encoders saved ✓")
    
    # Separate features and target
    X = df.drop('NObeyesdad', axis=1)
    y = df['NObeyesdad']
    
    # Feature scaling
    print("   - Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/obesity_scaler.pkl')
    print("   - Scaler saved ✓")
    
    # Save feature names
    feature_names = list(X.columns)
    joblib.dump(feature_names, 'encoders/obesity_features.pkl')
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"   - Training set: {X_train.shape[0]} samples")
    print(f"   - Testing set: {X_test.shape[0]} samples")
    
    # ===========================================
    # Model Training - Random Forest
    # ===========================================
    print("\n🌲 Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    rf_pred = rf_model.predict(X_test)
    
    rf_acc, rf_prec, rf_rec = evaluate_model(
        y_test, rf_pred, "Random Forest (Obesity)", is_multiclass=True
    )
    
    # ===========================================
    # Model Training - Logistic Regression
    # ===========================================
    print("\n📉 Training Logistic Regression (Comparison)...")
    lr_model = LogisticRegression(
        max_iter=1000,
        random_state=42,
        multi_class='multinomial'
    )
    lr_model.fit(X_train, y_train)
    lr_pred = lr_model.predict(X_test)
    
    lr_acc, lr_prec, lr_rec = evaluate_model(
        y_test, lr_pred, "Logistic Regression (Obesity)", is_multiclass=True
    )
    
    # ===========================================
    # Model Comparison
    # ===========================================
    print("\n🏆 Model Comparison Summary:")
    print("-" * 50)
    print(f"{'Model':<25} {'Accuracy':<12} {'Precision':<12} {'Recall':<12}")
    print("-" * 50)
    print(f"{'Random Forest':<25} {rf_acc:.4f}       {rf_prec:.4f}       {rf_rec:.4f}")
    print(f"{'Logistic Regression':<25} {lr_acc:.4f}       {lr_prec:.4f}       {lr_rec:.4f}")
    
    # Save the better model (Random Forest)
    print("\n💾 Saving Obesity Model...")
    joblib.dump(rf_model, 'models/obesity_model.pkl')
    print("   ✅ Model saved as 'models/obesity_model.pkl'")
    
    # Save class labels for prediction interpretation
    joblib.dump(target_encoder.classes_, 'encoders/obesity_classes.pkl')
    
    return rf_model, scaler, label_encoders

# =============================================================================
# 2. DIABETES MODEL TRAINING
# =============================================================================

def train_diabetes_model():
    """
    Train the Diabetes Prediction Model
    
    Dataset: diabetes_fixed_dataset.csv
    Target: Outcome (0 = No Diabetes, 1 = Diabetes)
    
    Important: Handle zero values in medical columns as they are invalid
    (e.g., BloodPressure, Glucose, BMI cannot be 0)
    """
    print_separator("DIABETES PREDICTION MODEL")
    
    # Load dataset
    print("\n📂 Loading Diabetes Dataset...")
    df = pd.read_csv('../ML/diabetes_fixed_dataset.csv')
    print(f"   Dataset shape: {df.shape}")
    print(f"   Columns: {list(df.columns)}")
    
    # Display target distribution
    print(f"\n📊 Target Distribution:")
    print(df['Outcome'].value_counts())
    print(f"   Diabetes rate: {df['Outcome'].mean()*100:.2f}%")
    
    # ===========================================
    # Data Preprocessing
    # ===========================================
    print("\n🔧 Preprocessing Data...")
    
    # Handle missing values
    print("   - Checking for missing values...")
    missing = df.isnull().sum()
    if missing.sum() > 0:
        print(f"   - Found {missing.sum()} missing values")
    else:
        print("   - No missing values found ✓")
    
    # Replace invalid zero values with median
    # These columns cannot logically be zero
    print("   - Replacing invalid zero values...")
    zero_replacement_cols = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
    
    for col in zero_replacement_cols:
        zero_count = (df[col] == 0).sum()
        if zero_count > 0:
            # Replace zeros with median of non-zero values
            median_val = df[df[col] != 0][col].median()
            df[col] = df[col].replace(0, median_val)
            print(f"   - {col}: Replaced {zero_count} zeros with median ({median_val:.2f})")
    
    # Separate features and target
    X = df.drop('Outcome', axis=1)
    y = df['Outcome']
    
    # Feature scaling
    print("   - Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/diabetes_scaler.pkl')
    print("   - Scaler saved ✓")
    
    # Save feature names
    feature_names = list(X.columns)
    joblib.dump(feature_names, 'encoders/diabetes_features.pkl')
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"   - Training set: {X_train.shape[0]} samples")
    print(f"   - Testing set: {X_test.shape[0]} samples")
    
    # ===========================================
    # Model Training - Random Forest
    # ===========================================
    print("\n🌲 Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    rf_pred = rf_model.predict(X_test)
    
    rf_acc, rf_prec, rf_rec = evaluate_model(
        y_test, rf_pred, "Random Forest (Diabetes)", is_multiclass=False
    )
    
    # ===========================================
    # Model Training - Logistic Regression
    # ===========================================
    print("\n📉 Training Logistic Regression (Comparison)...")
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train, y_train)
    lr_pred = lr_model.predict(X_test)
    
    lr_acc, lr_prec, lr_rec = evaluate_model(
        y_test, lr_pred, "Logistic Regression (Diabetes)", is_multiclass=False
    )
    
    # ===========================================
    # Model Comparison
    # ===========================================
    print("\n🏆 Model Comparison Summary:")
    print("-" * 50)
    print(f"{'Model':<25} {'Accuracy':<12} {'Precision':<12} {'Recall':<12}")
    print("-" * 50)
    print(f"{'Random Forest':<25} {rf_acc:.4f}       {rf_prec:.4f}       {rf_rec:.4f}")
    print(f"{'Logistic Regression':<25} {lr_acc:.4f}       {lr_prec:.4f}       {lr_rec:.4f}")
    
    # Save the better model (Random Forest)
    print("\n💾 Saving Diabetes Model...")
    joblib.dump(rf_model, 'models/diabetes_model.pkl')
    print("   ✅ Model saved as 'models/diabetes_model.pkl'")
    
    return rf_model, scaler

# =============================================================================
# 3. HEART DISEASE MODEL TRAINING
# =============================================================================

def train_heart_model():
    """
    Train the Heart Disease Prediction Model
    
    Dataset: HeartDiseaseTrain-Test.csv
    Target: target (0 = No Heart Disease, 1 = Heart Disease)
    """
    print_separator("HEART DISEASE PREDICTION MODEL")
    
    # Load dataset
    print("\n📂 Loading Heart Disease Dataset...")
    df = pd.read_csv('../ML/HeartDiseaseTrain-Test.csv')
    print(f"   Dataset shape: {df.shape}")
    print(f"   Columns: {list(df.columns)}")
    
    # Display target distribution
    print(f"\n📊 Target Distribution:")
    print(df['target'].value_counts())
    print(f"   Heart Disease rate: {df['target'].mean()*100:.2f}%")
    
    # ===========================================
    # Data Preprocessing
    # ===========================================
    print("\n🔧 Preprocessing Data...")
    
    # Handle missing values
    print("   - Checking for missing values...")
    missing = df.isnull().sum()
    if missing.sum() > 0:
        print(f"   - Found {missing.sum()} missing values")
        df = df.dropna()
    else:
        print("   - No missing values found ✓")
    
    # Encode categorical features
    print("   - Encoding categorical features...")
    label_encoders = {}
    categorical_columns = ['sex', 'chest_pain_type', 'fasting_blood_sugar', 
                          'rest_ecg', 'exercise_induced_angina', 'slope', 
                          'vessels_colored_by_flourosopy', 'thalassemia']
    
    for col in categorical_columns:
        if col in df.columns:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
            label_encoders[col] = le
    
    # Save encoders
    joblib.dump(label_encoders, 'encoders/heart_encoders.pkl')
    print("   - Encoders saved ✓")
    
    # Separate features and target
    X = df.drop('target', axis=1)
    y = df['target']
    
    # Feature scaling
    print("   - Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/heart_scaler.pkl')
    print("   - Scaler saved ✓")
    
    # Save feature names
    feature_names = list(X.columns)
    joblib.dump(feature_names, 'encoders/heart_features.pkl')
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"   - Training set: {X_train.shape[0]} samples")
    print(f"   - Testing set: {X_test.shape[0]} samples")
    
    # ===========================================
    # Model Training - Random Forest
    # ===========================================
    print("\n🌲 Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=12,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    rf_pred = rf_model.predict(X_test)
    
    rf_acc, rf_prec, rf_rec = evaluate_model(
        y_test, rf_pred, "Random Forest (Heart Disease)", is_multiclass=False
    )
    
    # ===========================================
    # Model Training - Logistic Regression
    # ===========================================
    print("\n📉 Training Logistic Regression (Comparison)...")
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train, y_train)
    lr_pred = lr_model.predict(X_test)
    
    lr_acc, lr_prec, lr_rec = evaluate_model(
        y_test, lr_pred, "Logistic Regression (Heart Disease)", is_multiclass=False
    )
    
    # ===========================================
    # Model Comparison
    # ===========================================
    print("\n🏆 Model Comparison Summary:")
    print("-" * 50)
    print(f"{'Model':<25} {'Accuracy':<12} {'Precision':<12} {'Recall':<12}")
    print("-" * 50)
    print(f"{'Random Forest':<25} {rf_acc:.4f}       {rf_prec:.4f}       {rf_rec:.4f}")
    print(f"{'Logistic Regression':<25} {lr_acc:.4f}       {lr_prec:.4f}       {lr_rec:.4f}")
    
    # Save the better model (Random Forest)
    print("\n💾 Saving Heart Disease Model...")
    joblib.dump(rf_model, 'models/heart_model.pkl')
    print("   ✅ Model saved as 'models/heart_model.pkl'")
    
    return rf_model, scaler, label_encoders

# =============================================================================
# MAIN EXECUTION
# =============================================================================

if __name__ == "__main__":
    print("\n" + "🏥" * 40)
    print("\n  AI-POWERED HEALTH RECOMMENDATION SYSTEM")
    print("  Machine Learning Model Training Pipeline")
    print("\n" + "🏥" * 40)
    
    # Train all models
    print("\n📌 Starting Model Training Pipeline...\n")
    
    # 1. Train Obesity Model
    obesity_model, obesity_scaler, obesity_encoders = train_obesity_model()
    
    # 2. Train Diabetes Model
    diabetes_model, diabetes_scaler = train_diabetes_model()
    
    # 3. Train Heart Disease Model
    heart_model, heart_scaler, heart_encoders = train_heart_model()
    
    # Final Summary
    print_separator("TRAINING COMPLETE ✅")
    print("\n📁 Models saved in 'models/' directory:")
    print("   - obesity_model.pkl")
    print("   - diabetes_model.pkl")
    print("   - heart_model.pkl")
    print("\n📁 Scalers saved in 'scalers/' directory:")
    print("   - obesity_scaler.pkl")
    print("   - diabetes_scaler.pkl")
    print("   - heart_scaler.pkl")
    print("\n📁 Encoders saved in 'encoders/' directory:")
    print("   - obesity_encoders.pkl, obesity_features.pkl, obesity_classes.pkl")
    print("   - diabetes_features.pkl")
    print("   - heart_encoders.pkl, heart_features.pkl")
    print("\n🚀 Ready to deploy Flask API!")
    print("\n" + "=" * 80)
