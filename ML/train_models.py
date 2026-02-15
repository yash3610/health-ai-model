"""
=============================================================================
ML Model Training Script
=============================================================================
Trains Random Forest classifiers for:
- Obesity Classification (7 classes)
- Diabetes Prediction (binary)
- Heart Disease Prediction (binary)

Uses scikit-learn for model training and joblib for serialization.
=============================================================================
"""

import os
import warnings
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, 
    precision_score, 
    recall_score, 
    f1_score, 
    classification_report,
    confusion_matrix
)
import joblib

warnings.filterwarnings('ignore')

# Create directories for models, scalers, and encoders
os.makedirs('models', exist_ok=True)
os.makedirs('scalers', exist_ok=True)
os.makedirs('encoders', exist_ok=True)

def print_header(title):
    """Print formatted section header"""
    print("\n" + "=" * 60)
    print(f" {title}")
    print("=" * 60)

def print_metrics(y_true, y_pred, model_name):
    """Print model evaluation metrics"""
    print(f"\n📊 {model_name} Evaluation Metrics:")
    print("-" * 40)
    print(f"Accuracy:  {accuracy_score(y_true, y_pred):.4f}")
    print(f"Precision: {precision_score(y_true, y_pred, average='weighted'):.4f}")
    print(f"Recall:    {recall_score(y_true, y_pred, average='weighted'):.4f}")
    print(f"F1-Score:  {f1_score(y_true, y_pred, average='weighted'):.4f}")

# =============================================================================
# 1. OBESITY MODEL
# =============================================================================
def train_obesity_model():
    print_header("TRAINING OBESITY MODEL")
    
    # Load dataset
    print("\n📂 Loading obesity dataset...")
    df = pd.read_csv('ObesityDataSet_raw_and_data_sinthetic.csv')
    print(f"Dataset shape: {df.shape}")
    print(f"Target classes: {df['NObeyesdad'].unique()}")
    
    # Features and target
    X = df.drop('NObeyesdad', axis=1)
    y = df['NObeyesdad']
    
    # Encode categorical features
    print("\n🔧 Encoding categorical features...")
    categorical_cols = X.select_dtypes(include=['object']).columns
    encoders = {}
    
    for col in categorical_cols:
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col])
        encoders[col] = le
        print(f"  - {col}: {len(le.classes_)} categories")
    
    # Encode target
    target_encoder = LabelEncoder()
    y_encoded = target_encoder.fit_transform(y)
    encoders['target'] = target_encoder
    print(f"\nTarget classes encoded: {list(target_encoder.classes_)}")
    
    # Save encoders
    joblib.dump(encoders, 'encoders/obesity_encoders.pkl')
    
    # Scale features
    print("\n📏 Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/obesity_scaler.pkl')
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    print(f"\nTraining set: {X_train.shape[0]} samples")
    print(f"Test set: {X_test.shape[0]} samples")
    
    # Train Random Forest
    print("\n🌲 Training Random Forest...")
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
    
    # Evaluate
    print_metrics(y_test, rf_pred, "Random Forest")
    
    # Cross-validation
    cv_scores = cross_val_score(rf_model, X_scaled, y_encoded, cv=5)
    print(f"\n5-Fold CV Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    
    # Feature importance
    print("\n📊 Top 5 Important Features:")
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': rf_model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for idx, row in feature_importance.head(5).iterrows():
        print(f"  {row['feature']}: {row['importance']:.4f}")
    
    # Save model
    joblib.dump(rf_model, 'models/obesity_model.pkl')
    print("\n✅ Obesity model saved to models/obesity_model.pkl")
    
    # Save feature names for inference
    joblib.dump(list(X.columns), 'models/obesity_features.pkl')
    
    return rf_model

# =============================================================================
# 2. DIABETES MODEL
# =============================================================================
def train_diabetes_model():
    print_header("TRAINING DIABETES MODEL")
    
    # Load dataset
    print("\n📂 Loading diabetes dataset...")
    df = pd.read_csv('diabetes_fixed_dataset.csv')
    print(f"Dataset shape: {df.shape}")
    print(f"Target distribution:\n{df['Outcome'].value_counts()}")
    
    # Handle zero values (replace with median for certain columns)
    cols_with_zeros = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
    for col in cols_with_zeros:
        df[col] = df[col].replace(0, df[col].median())
    
    # Features and target
    X = df.drop('Outcome', axis=1)
    y = df['Outcome']
    
    # Scale features
    print("\n📏 Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/diabetes_scaler.pkl')
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"\nTraining set: {X_train.shape[0]} samples")
    print(f"Test set: {X_test.shape[0]} samples")
    
    # Train Random Forest
    print("\n🌲 Training Random Forest...")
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
    
    # Evaluate
    print_metrics(y_test, rf_pred, "Random Forest")
    
    # Compare with Logistic Regression
    print("\n📈 Training Logistic Regression for comparison...")
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train, y_train)
    lr_pred = lr_model.predict(X_test)
    print_metrics(y_test, lr_pred, "Logistic Regression")
    
    # Cross-validation
    cv_scores = cross_val_score(rf_model, X_scaled, y, cv=5)
    print(f"\n5-Fold CV Accuracy (RF): {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    
    # Feature importance
    print("\n📊 Top 5 Important Features:")
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': rf_model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for idx, row in feature_importance.head(5).iterrows():
        print(f"  {row['feature']}: {row['importance']:.4f}")
    
    # Save model
    joblib.dump(rf_model, 'models/diabetes_model.pkl')
    print("\n✅ Diabetes model saved to models/diabetes_model.pkl")
    
    # Save feature names
    joblib.dump(list(X.columns), 'models/diabetes_features.pkl')
    
    return rf_model

# =============================================================================
# 3. HEART DISEASE MODEL
# =============================================================================
def train_heart_model():
    print_header("TRAINING HEART DISEASE MODEL")
    
    # Load dataset
    print("\n📂 Loading heart disease dataset...")
    df = pd.read_csv('HeartDiseaseTrain-Test.csv')
    print(f"Dataset shape: {df.shape}")
    print(f"Target distribution:\n{df['target'].value_counts()}")
    
    # Features and target
    X = df.drop('target', axis=1)
    y = df['target']
    
    # Encode categorical features
    print("\n🔧 Encoding categorical features...")
    categorical_cols = X.select_dtypes(include=['object']).columns
    encoders = {}
    
    for col in categorical_cols:
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col])
        encoders[col] = le
        print(f"  - {col}: {len(le.classes_)} categories")
    
    # Save encoders
    joblib.dump(encoders, 'encoders/heart_encoders.pkl')
    
    # Scale features
    print("\n📏 Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, 'scalers/heart_scaler.pkl')
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"\nTraining set: {X_train.shape[0]} samples")
    print(f"Test set: {X_test.shape[0]} samples")
    
    # Train Random Forest with balanced class weights
    print("\n🌲 Training Random Forest with balanced class weights...")
    rf_model = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        min_samples_split=10,
        min_samples_leaf=5,
        class_weight='balanced',
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    rf_pred = rf_model.predict(X_test)
    
    # Evaluate
    print_metrics(y_test, rf_pred, "Random Forest")
    
    # Compare with Logistic Regression
    print("\n📈 Training Logistic Regression for comparison...")
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train, y_train)
    lr_pred = lr_model.predict(X_test)
    print_metrics(y_test, lr_pred, "Logistic Regression")
    
    # Cross-validation
    cv_scores = cross_val_score(rf_model, X_scaled, y, cv=5)
    print(f"\n5-Fold CV Accuracy (RF): {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    
    # Feature importance
    print("\n📊 Top 5 Important Features:")
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': rf_model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for idx, row in feature_importance.head(5).iterrows():
        print(f"  {row['feature']}: {row['importance']:.4f}")
    
    # Save model
    joblib.dump(rf_model, 'models/heart_model.pkl')
    print("\n✅ Heart disease model saved to models/heart_model.pkl")
    
    # Save feature names
    joblib.dump(list(X.columns), 'models/heart_features.pkl')
    
    return rf_model

# =============================================================================
# MAIN
# =============================================================================
if __name__ == "__main__":
    print("\n" + "🏥 " * 20)
    print("\n   AI-POWERED HEALTH PREDICTION MODEL TRAINING")
    print("\n" + "🏥 " * 20)
    
    # Train all models
    obesity_model = train_obesity_model()
    diabetes_model = train_diabetes_model()
    heart_model = train_heart_model()
    
    print_header("TRAINING COMPLETE")
    print("""
✅ All models trained and saved successfully!

📁 Files created:
    models/
        ├── obesity_model.pkl
        ├── obesity_features.pkl
        ├── diabetes_model.pkl
        ├── diabetes_features.pkl
        ├── heart_model.pkl
        └── heart_features.pkl
    
    scalers/
        ├── obesity_scaler.pkl
        ├── diabetes_scaler.pkl
        └── heart_scaler.pkl
    
    encoders/
        ├── obesity_encoders.pkl
        └── heart_encoders.pkl

🚀 Run 'python app.py' to start the Flask API server.
    """)
