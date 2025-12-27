import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';

const SuggestedEvents = () => {
  const [user, setUser] = useState(null);
  const [suggestedEvents, setSuggestedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchSuggestedEvents(parsedUser.id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchSuggestedEvents = async (userId) => {
  try {
    const response = await userAPI.getSuggestedEvents(userId);
    console.log("🟢 RAW API RESPONSE:", response.data);

    if (response.data.success && Array.isArray(response.data.suggestedEvents)) {
      setSuggestedEvents(response.data.suggestedEvents);
    } else {
      setSuggestedEvents([]);
    }
  } catch (err) {
    console.error("❌ FETCH ERROR:", err);
    setError(err.response?.data?.message || 'Error fetching suggested events');
  } finally {
    setLoading(false);
  }
};


  const registerForEvent = async (event) => {
    if (!user || !event) return;

    setRegistering(event._id);
    try {
      const registrationData = {
        eventId: event._id,
        userId: user.id,
        eventName: event.eventName,
        userName: user.name,
        email: user.email,
        rollNumber: user.rollNumber,
      };

      const response = await userAPI.registerEvent(registrationData);
      if (response.data.success) {
        alert('Successfully registered for the event!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(null);
    }
  };

  if (loading) {
    return <div className="loading">Loading AI recommendations...</div>;
  }

  if (!user) {
    return <div className="loading">Please log in to view recommendations.</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>AI Suggested Events</h1>
        <Link to="/user/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </nav>

      <div className="container">
        <div className="card">
          <h2>🤖 AI-Powered Event Recommendations</h2>
          <p>
            These events are selected based on your interests, skills, and hobbies.
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {suggestedEvents.length === 0 ? (
          <div className="card">
            <h3>No recommendations available</h3>
            <p>
              Please set your <Link to="/user/interests">interests and preferences</Link> first.
            </p>
          </div>
        ) : (
          <div className="events-grid">
  {suggestedEvents.map((event, index) => (
    <div key={event._id || index} className="event-card">
      <div className="event-header">
        <h3>{event.eventName}</h3>
        <span className="event-stack">{event.eventStack}</span>
      </div>

      <div className="event-details">
        <p><strong>Date:</strong> {new Date(event.eventDate).toLocaleDateString()}</p>
        <p><strong>Place:</strong> {event.eventPlace}</p>
        <p><strong>Coordinator:</strong> {event.coordinator}</p>
        {event.description && (
          <p><strong>Description:</strong> {event.description}</p>
        )}
      </div>

      <div className="event-footer">
        <span>Match: {(event.similarity_score * 100).toFixed(1)}%</span>
        <button
          className="btn btn-success"
          onClick={() => registerForEvent(event)}
          disabled={registering === event._id}
        >
          {registering === event._id ? 'Registering...' : 'Register'}
        </button>
      </div>
    </div>
  ))}
</div>

        )}
      </div>
    </div>
  );
};

export default SuggestedEvents;
