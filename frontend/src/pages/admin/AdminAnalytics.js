import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await adminAPI.getAnalytics();
      if (response.data.success) {
        setAnalytics(response.data.analytics);
      }
    } catch (error) {
      setError('Error fetching analytics: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Analytics Dashboard</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="container">
        <h2>Event Feedback Sentiment Analysis</h2>

        {error && <div className="alert alert-error">{error}</div>}

        {analytics ? (
          <div>
            <div className="dashboard-grid">
              <div className="card">
                <h3>{analytics.total}</h3>
                <p>Total Feedbacks</p>
              </div>
              <div className="card">
                <h3>{analytics.positive}</h3>
                <p>Positive Feedback</p>
              </div>
              <div className="card">
                <h3>{analytics.neutral}</h3>
                <p>Neutral Feedback</p>
              </div>
              <div className="card">
                <h3>{analytics.negative}</h3>
                <p>Negative Feedback</p>
              </div>
            </div>

            <div className="card">
              <h3>Sentiment Distribution</h3>
              <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    width: '100px', 
                    height: '100px', 
                    borderRadius: '50%', 
                    background: '#28a745', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: 'bold'
                  }}>
                    {analytics.positive_percentage ? analytics.positive_percentage.toFixed(1) : 0}%
                  </div>
                  <p>Positive</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    width: '100px', 
                    height: '100px', 
                    borderRadius: '50%', 
                    background: '#ffc107', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: 'bold'
                  }}>
                    {analytics.neutral_percentage ? analytics.neutral_percentage.toFixed(1) : 0}%
                  </div>
                  <p>Neutral</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    width: '100px', 
                    height: '100px', 
                    borderRadius: '50%', 
                    background: '#dc3545', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: 'bold'
                  }}>
                    {analytics.negative_percentage ? analytics.negative_percentage.toFixed(1) : 0}%
                  </div>
                  <p>Negative</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3>Average Sentiment Score: {analytics.average_score ? analytics.average_score.toFixed(3) : 0}</h3>
              <p>Range: -1 (very negative) to +1 (very positive)</p>
            </div>
          </div>
        ) : (
          <div className="card">
            <p>No analytics data available. Feedback sentiment analysis will appear here once users submit event feedback.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
