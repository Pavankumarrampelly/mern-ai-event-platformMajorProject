import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAPI } from '../../services/api';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    registeredEvents: 0,
    suggestedEvents: 0,
    userGroups: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (!userData) {
      navigate('/user/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchStats(parsedUser.id);
  }, [navigate]);

  const fetchStats = async (userId) => {
    try {
      const [registeredResponse, suggestedResponse, groupsResponse] = await Promise.all([
        userAPI.getRegisteredEvents(userId),
        userAPI.getSuggestedEvents(userId),
        userAPI.getUserGroups(userId)
      ]);

      setStats({
        registeredEvents: registeredResponse.data.registeredEvents?.length || 0,
        suggestedEvents: suggestedResponse.data.suggestedEvents?.length || 0,
        userGroups: groupsResponse.data.groups?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userData');
    navigate('/user/login');
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>User Dashboard</h1>
        <div className="nav-links">
          <span>Welcome, {user?.name}!</span>
          <button onClick={handleLogout} className="btn btn-danger">Logout</button>
        </div>
      </nav>

      <div className="container">
        <h2>Welcome to Your Dashboard</h2>

        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="card">
            <h3>{stats.registeredEvents}</h3>
            <p>Registered Events</p>
          </div>
          <div className="card">
            <h3>{stats.suggestedEvents}</h3>
            <p>AI Suggested Events</p>
          </div>
          <div className="card">
            <h3>{stats.userGroups}</h3>
            <p>Your Groups</p>
          </div>
          <div className="card">
            <h3>🤖</h3>
            <p>AI Powered</p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="dashboard-grid">
          <Link to="/user/interests" className="dashboard-card">
            <h3>Your Interests</h3>
            <p>Set your interests, hobbies, and skills for personalized recommendations</p>
          </Link>

          <Link to="/user/suggested-events" className="dashboard-card">
            <h3>Suggested Events</h3>
            <p>AI-recommended events based on your interests and preferences</p>
          </Link>

          <Link to="/user/all-events" className="dashboard-card">
            <h3>All Events</h3>
            <p>Browse and register for all available events</p>
          </Link>

          <Link to="/user/groups" className="dashboard-card">
            <h3>Your Groups</h3>
            <p>View AI-generated groups you belong to based on similar interests</p>
          </Link>
        </div>

        <div className="card">
          <h3>AI Features You're Using</h3>
          <div className="dashboard-grid">
            <div className="card">
              <h4>🔐 Face Verification</h4>
              <p>Your account was secured using DeepFace AI during registration</p>
            </div>
            <div className="card">
              <h4>🎯 Smart Recommendations</h4>
              <p>Get personalized event suggestions using machine learning</p>
            </div>
            <div className="card">
              <h4>👥 Dynamic Grouping</h4>
              <p>AI automatically groups you with like-minded students</p>
            </div>
            <div className="card">
              <h4>📊 Sentiment Analysis</h4>
              <p>Your feedback helps improve events using AI sentiment analysis</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
