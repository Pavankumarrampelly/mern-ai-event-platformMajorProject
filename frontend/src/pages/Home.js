import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="App">
      <nav className="navbar">
        <h1>AI Event Management Platform</h1>
      </nav>

      <div className="container">
        <div className="card" style={{ margin: '50px auto', maxWidth: '600px' }}>
          <h2>Welcome to AI Event Management Platform</h2>
          <p>
            Experience the future of event management with AI-powered features including 
            face verification, intelligent event recommendations, sentiment analysis, 
            and dynamic group formation.
          </p>

          <div className="dashboard-grid" style={{ marginTop: '40px' }}>
            <Link to="/admin/login" className="dashboard-card">
              <h3>Admin Portal</h3>
              <p>Manage events, users, and view analytics</p>
            </Link>

            <Link to="/user/login" className="dashboard-card">
              <h3>User Portal</h3>
              <p>Register for events and get personalized recommendations</p>
            </Link>
          </div>

          <div style={{ marginTop: '30px' }}>
            <p>New user? <Link to="/user/register">Register here</Link></p>
          </div>
        </div>

        <div className="card">
          <h3>AI Features</h3>
          <div className="dashboard-grid">
            <div className="card">
              <h4>🔐 Face Verification</h4>
              <p>Secure registration using DeepFace AI technology</p>
            </div>
            <div className="card">
              <h4>🎯 Smart Recommendations</h4>
              <p>Get event suggestions based on your interests using ML algorithms</p>
            </div>
            <div className="card">
              <h4>📊 Sentiment Analysis</h4>
              <p>Automated feedback analysis using VADER sentiment analysis</p>
            </div>
            <div className="card">
              <h4>👥 Dynamic Groups</h4>
              <p>AI-powered group formation based on interests and participation</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
