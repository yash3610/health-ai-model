# 🏥 AI-Powered Health Recommendation System

A comprehensive health monitoring and prediction system using **MERN Stack** (MongoDB, Express.js, React, Node.js) with **Machine Learning** integration. This application predicts health risks for **Obesity**, **Diabetes**, and **Heart Disease** using trained ML models and provides personalized recommendations.

![Health AI](https://img.shields.io/badge/HealthAI-v1.0.0-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18.2-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📋 Table of Contents

- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [ML Models](#-ml-models)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🤖 ML-Powered Predictions
- **Obesity Risk Classification** - 7 obesity categories from underweight to obesity type III
- **Diabetes Risk Prediction** - Binary classification for diabetes risk
- **Heart Disease Prediction** - Binary classification for heart disease risk
- Combined health assessment with all three predictions

### 📊 Health Tracking Tools
- **Calorie Calculator** - Using Mifflin-St Jeor equation
- **Water Intake Tracker** - Daily hydration monitoring (weight × 35ml)
- **Weekly Progress Charts** - Visual health journey tracking
- **BMI Calculator** - Automatic BMI calculation

### 💡 Personalized Recommendations
- Diet recommendations based on health risks
- Exercise/workout suggestions
- Lifestyle modification tips
- Condition-specific guidance

### 📱 Modern Features
- Responsive UI for all devices
- PDF health report generation
- Data persistence with MongoDB
- Real-time water tracking
- Progress visualization with Recharts

---

## 🏗 System Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  React Frontend │────▶│  Node.js API    │────▶│  MongoDB        │
│  (Port 3000)    │     │  (Port 3001)    │     │  Database       │
│                 │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                                 │ HTTP
                                 ▼
                        ┌─────────────────┐
                        │                 │
                        │  Flask ML API   │
                        │  (Port 5000)    │
                        │                 │
                        └─────────────────┘
```

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| Vite | Build Tool |
| TailwindCSS | Styling |
| Framer Motion | Animations |
| Recharts | Data Visualization |
| React Router | Routing |
| Axios | HTTP Client |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web Framework |
| MongoDB | Database |
| Mongoose | ODM |
| JWT | Authentication |
| PDFKit | PDF Generation |

### Machine Learning
| Technology | Purpose |
|------------|---------|
| Python 3.8+ | Programming Language |
| Flask | ML API Server |
| Scikit-learn | ML Models |
| Pandas | Data Processing |
| NumPy | Numerical Computing |
| Joblib | Model Serialization |

---

## 📁 Project Structure

```
health-ai-model/
│
├── ML/                          # Machine Learning
│   ├── datasets/
│   │   ├── diabetes_fixed_dataset.csv
│   │   ├── HeartDiseaseTrain-Test.csv
│   │   └── ObesityDataSet_raw_and_data_sinthetic.csv
│   ├── models/                  # Trained models (.pkl)
│   ├── scalers/                 # Feature scalers (.pkl)
│   ├── encoders/                # Label encoders (.pkl)
│   ├── train_models.py          # Model training script
│   ├── app.py                   # Flask API
│   └── requirements.txt         # Python dependencies
│
├── Backend/                     # Node.js Backend
│   ├── src/
│   │   ├── models/              # Mongoose models
│   │   ├── routes/              # API routes
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/          # Auth, error handling
│   │   ├── services/            # Business logic
│   │   └── server.js            # Entry point
│   ├── package.json
│   └── .env.example
│
├── Frontend/                    # React Frontend
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   ├── pages/               # Page components
│   │   ├── context/             # React context
│   │   ├── services/            # API services
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Installation

### Prerequisites

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **Python** >= 3.8 ([Download](https://python.org/))
- **MongoDB** >= 6.0 ([Download](https://mongodb.com/) or use [MongoDB Atlas](https://atlas.mongodb.com/))
- **Git** ([Download](https://git-scm.com/))

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/health-ai-model.git
cd health-ai-model
```

### Step 2: Set Up Machine Learning API

```bash
# Navigate to ML directory
cd ML

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
.\venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Train the ML models (this will create models/, scalers/, encoders/ folders)
python train_models.py

# Start Flask API (runs on port 5000)
python app.py
```

### Step 3: Set Up Node.js Backend

```bash
# Open a new terminal
cd Backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration (see Configuration section)

# Start the server (runs on port 3001)
npm run dev
```

### Step 4: Set Up React Frontend

```bash
# Open a new terminal
cd Frontend

# Install dependencies
npm install

# Start development server (runs on port 3000)
npm run dev
```

### Step 5: Access the Application

Open your browser and navigate to: **http://localhost:3000**

---

## ⚙️ Configuration

### Backend Environment Variables (.env)

Create a `.env` file in the `Backend/` directory:

```env
# Server
PORT=3001
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/health-ai
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.xxxxx.mongodb.net/health-ai

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=30d

# ML API
ML_API_URL=http://localhost:5000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables (.env)

Create a `.env` file in the `Frontend/` directory:

```env
VITE_API_URL=http://localhost:3001/api
VITE_ML_API_URL=http://localhost:5000
```

---

## 🏃 Running the Application

### Development Mode

Run all three servers in separate terminals:

**Terminal 1 - ML API:**
```bash
cd ML
source venv/bin/activate  # or .\venv\Scripts\activate on Windows
python app.py
```

**Terminal 2 - Backend:**
```bash
cd Backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd Frontend
npm run dev
```

### Using Concurrently (Optional)

You can also use npm scripts to run everything:

```bash
# In the root directory, create a package.json with:
npm install concurrently

# Then run:
npm run dev
```

---

## 📚 API Documentation

### ML API Endpoints (Flask - Port 5000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info |
| GET | `/health` | Health check |
| POST | `/predict/obesity` | Obesity prediction |
| POST | `/predict/diabetes` | Diabetes prediction |
| POST | `/predict/heart` | Heart disease prediction |
| POST | `/predict/combined` | All predictions combined |

### Backend API Endpoints (Node.js - Port 3001)

#### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

#### Predictions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/predict/obesity` | Obesity prediction |
| POST | `/api/predict/diabetes` | Diabetes prediction |
| POST | `/api/predict/heart` | Heart disease prediction |
| POST | `/api/predict/combined` | All predictions |
| GET | `/api/predict/history` | Prediction history |

#### Calorie Calculator
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/calories/calculate` | Calculate BMR & TDEE |
| POST | `/api/calories/goals` | Get goal-based calories |
| POST | `/api/calories/macros` | Get macro breakdown |

#### Water Tracker
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/water/calculate` | Calculate daily needs |
| GET | `/api/water/today` | Get today's intake |
| POST | `/api/water/add` | Add water entry |
| GET | `/api/water/history` | Get intake history |

#### Progress Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/progress/current` | Get current week |
| POST | `/api/progress/daily` | Add daily entry |
| GET | `/api/progress/graph/:metric` | Get chart data |

#### PDF Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/pdf/generate` | Generate health report |
| GET | `/api/pdf/download/:id` | Download PDF |

---

## 🤖 ML Models

### Datasets Used

1. **Obesity Dataset** (2,113 samples)
   - Features: Age, Gender, Height, Weight, Lifestyle factors
   - Target: 7 obesity categories

2. **Diabetes Dataset** (770 samples)
   - Features: Pregnancies, Glucose, Blood Pressure, Insulin, BMI, etc.
   - Target: Binary (0/1)

3. **Heart Disease Dataset** (1,027 samples)
   - Features: Age, Sex, Chest Pain, Cholesterol, Blood Pressure, etc.
   - Target: Binary (0/1)

### Model Performance

| Model | Algorithm | Accuracy |
|-------|-----------|----------|
| Obesity | Random Forest | ~95% |
| Diabetes | Random Forest | ~85% |
| Heart Disease | Random Forest | ~90% |

### Training the Models

```bash
cd ML
python train_models.py
```

This will:
1. Load and preprocess all datasets
2. Handle missing values
3. Encode categorical variables
4. Scale numerical features
5. Train Random Forest classifiers
6. Save models, scalers, and encoders

---

## 🚀 Deployment

### Option 1: Render (Recommended for Backend)

#### Deploy Flask ML API:
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set:
   - Build Command: `pip install -r requirements.txt && python train_models.py`
   - Start Command: `gunicorn app:app`
   - Environment: Python 3

#### Deploy Node.js Backend:
1. Create another Web Service
2. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add environment variables from .env

### Option 2: Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Option 3: Vercel (Frontend)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd Frontend
vercel
```

### Option 4: Docker (Full Stack)

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  ml-api:
    build: ./ML
    ports:
      - "5000:5000"
    
  backend:
    build: ./Backend
    ports:
      - "3001:3001"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/health-ai
      - ML_API_URL=http://ml-api:5000
    depends_on:
      - mongo
      - ml-api
    
  frontend:
    build: ./Frontend
    ports:
      - "3000:3000"
    
  mongo:
    image: mongo:6
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

Run: `docker-compose up -d`

---

## 📸 Screenshots

### Home Page
Modern landing page with feature highlights and quick navigation.

### Health Assessment
Multi-step form collecting health data for prediction.

### Results Dashboard
Visual display of prediction results with health score.

### Water Tracker
Interactive water intake tracking with daily goals.

### Calorie Calculator
Calculate BMR, TDEE, and goal-based calorie needs.

### Progress Charts
Weekly progress visualization with Recharts.

---

## 🧪 Testing

### Backend Tests
```bash
cd Backend
npm test
```

### Frontend Tests
```bash
cd Frontend
npm test
```

### ML Model Tests
```bash
cd ML
python -m pytest tests/
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## ⚠️ Medical Disclaimer

This application is for **educational and informational purposes only**. It is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Vijay Shankar Shewale**

- GitHub: [@vijayshankarshewale](https://github.com/vijayshankarshewale)

---

## 🙏 Acknowledgments

- UCI Machine Learning Repository for datasets
- Scikit-learn team for ML tools
- React and Node.js communities
- All open-source contributors

---

Made with ❤️ for better health awareness
