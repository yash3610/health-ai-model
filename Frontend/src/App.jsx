/**
 * =============================================================================
 * Main App Component
 * =============================================================================
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import HomePage from './pages/HomePage';
import PredictionPage from './pages/PredictionPage';
import ResultsPage from './pages/ResultsPage';
import DashboardPage from './pages/DashboardPage';
import ProgressPage from './pages/ProgressPage';
import WaterTrackerPage from './pages/WaterTrackerPage';
import CalorieCalculatorPage from './pages/CalorieCalculatorPage';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Context
import { HealthProvider } from './context/HealthContext';

function App() {
  return (
    <HealthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/predict" element={<PredictionPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/water-tracker" element={<WaterTrackerPage />} />
              <Route path="/calorie-calculator" element={<CalorieCalculatorPage />} />
            </Routes>
          </main>
          <Footer />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </HealthProvider>
  );
}

export default App;
