import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleDashboardClick = () => {
    if (currentUser) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <div className="hero-section">
          <h1 className="home-title">Transform Your Learning Experience</h1>
          <p className="home-subtitle">Professional Offline E-Learning Platform</p>
          <p className="home-description">
            Empower your educational journey with our cutting-edge e-learning platform. Generate personalized courses, 
            access comprehensive learning materials, and study at your own pace—completely offline.
          </p>
          <button 
            className="home-button primary"
            onClick={handleDashboardClick}
          >
            Get Started Today
          </button>
        </div>

        <div className="features-section">
          <h2 className="features-title">Why Choose Our Platform?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Personalized Learning</h3>
              <p>Generate custom courses tailored to your specific learning objectives and skill level.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Access</h3>
              <p>Create and download courses instantly. No waiting, no delays—start learning immediately.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Offline Learning</h3>
              <p>Study anywhere, anytime without internet connectivity. Perfect for commutes and remote locations.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Focused Content</h3>
              <p>Receive structured, comprehensive materials designed for effective knowledge retention.</p>
            </div>
          </div>
        </div>

        <div className="benefits-section">
          <div className="benefits-content">
            <h2>Revolutionize Your Learning Approach</h2>
            <div className="benefits-list">
              <div className="benefit-item">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Self-Paced Learning:</strong> Progress through materials at your optimal speed without external pressure.
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Professional Quality:</strong> Access expertly crafted content with detailed explanations and practical insights.
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Flexible Format:</strong> Download courses as PDFs for easy reading, printing, and annotation.
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>No Subscriptions:</strong> One-time access with no recurring fees or hidden costs.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="cta-section">
          <h2>Ready to Start Learning?</h2>
          <p>Join thousands of learners who have transformed their skills with our platform.</p>
          <button 
            className="home-button secondary"
            onClick={handleDashboardClick}
          >
            Access Your Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;