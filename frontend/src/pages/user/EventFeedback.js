import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { userAPI } from '../../services/api';

const EventFeedback = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    feedback: '',
    rating: 5
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { eventId } = useParams();

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !eventId) return;

    setLoading(true);
    setMessage('');
    setError('');

    try {
      const feedbackData = {
        eventId: eventId,
        userId: user.id,
        feedback: formData.feedback,
        rating: parseInt(formData.rating)
      };

      const response = await userAPI.submitFeedback(feedbackData);

      if (response.data.success) {
        setMessage('Thank you for your feedback! Your input helps us improve future events and will be analyzed using AI sentiment analysis.');
        setFormData({ feedback: '', rating: 5 });
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error submitting feedback');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="loading">Please log in to submit feedback.</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Event Feedback</h1>
        <Link to="/user/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="form-container">
        <h2>📝 Submit Event Feedback</h2>
        <p>Your feedback is valuable! It will be analyzed using AI sentiment analysis to help improve future events.</p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Rating</label>
            <select
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              className="form-control"
              required
            >
              <option value={5}>⭐⭐⭐⭐⭐ Excellent (5)</option>
              <option value={4}>⭐⭐⭐⭐ Very Good (4)</option>
              <option value={3}>⭐⭐⭐ Good (3)</option>
              <option value={2}>⭐⭐ Fair (2)</option>
              <option value={1}>⭐ Poor (1)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Your Feedback</label>
            <textarea
              name="feedback"
              value={formData.feedback}
              onChange={handleChange}
              className="form-control"
              rows="6"
              placeholder="Share your thoughts about the event - what did you like, what could be improved, overall experience, etc."
              required
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="card" style={{ marginTop: '30px' }}>
          <h3>🤖 AI Sentiment Analysis</h3>
          <p>Your feedback will be processed using VADER (Valence Aware Dictionary and sEntiment Reasoner) sentiment analysis:</p>
          <ul style={{ textAlign: 'left' }}>
            <li>Automatically categorizes feedback as Positive, Neutral, or Negative</li>
            <li>Calculates sentiment scores for detailed analysis</li>
            <li>Helps administrators understand event satisfaction trends</li>
            <li>Provides insights for improving future events</li>
          </ul>
          <p>Your individual feedback remains confidential - only aggregate analytics are shared with event organizers.</p>
        </div>
      </div>
    </div>
  );
};

export default EventFeedback;
