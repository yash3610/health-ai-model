/**
 * =============================================================================
 * Footer Component
 * =============================================================================
 */

import React from 'react';
import { Heart, Github, Mail, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-lg">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">
                Health<span className="text-primary-400">AI</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm max-w-md">
              AI-Powered Health Recommendation System that helps you understand your health risks
              and provides personalized recommendations for a healthier lifestyle.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/predict" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Health Assessment
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/water-tracker" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Water Tracker
                </Link>
              </li>
              <li>
                <Link to="/calorie-calculator" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Calorie Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm flex items-center">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm flex items-center">
                  <Github className="h-3 w-3 mr-1" />
                  GitHub
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm flex items-center">
                  <Mail className="h-3 w-3 mr-1" />
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <p className="text-gray-500 text-xs text-center">
            ⚠️ <strong>Medical Disclaimer:</strong> This application is for educational and informational purposes only. 
            It is not intended to be a substitute for professional medical advice, diagnosis, or treatment. 
            Always seek the advice of your physician or other qualified health provider with any questions you may have.
          </p>
        </div>

        {/* Copyright */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm">
            © {currentYear} HealthAI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
