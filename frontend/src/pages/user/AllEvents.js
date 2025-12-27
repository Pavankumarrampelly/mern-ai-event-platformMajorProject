import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';

const AllEvents = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(null);
  const [filter, setFilter] = useState('All');

  const eventStacks = ['All', 'Technical', 'Non-Technical', 'Dance', 'Singing', 'Sports', 'Cultural', 'Workshop', 'Seminar'];

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    }
    fetchAllEvents();
  }, []);

  useEffect(() => {
    if (filter === 'All') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(event => event.eventStack === filter));
    }
  }, [events, filter]);

  const fetchAllEvents = async () => {
    try {
      const response = await userAPI.getAllEvents();
      if (response.data.success) {
        setEvents(response.data.events);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error fetching events');
    } finally {
      setLoading(false);
    }
  };

  const registerForEvent = async (event) => {
    if (!user) return;

    setRegistering(event._id);
    try {
      const registrationData = {
        eventId: event._id,
        userId: user.id,
        eventName: event.eventName,
        userName: user.name,
        email: user.email,
        rollNumber: user.rollNumber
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
    return <div className="loading">Loading all events...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>All Events</h1>
        <Link to="/user/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="container">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Available Events</h2>
            <div>
              <label style={{ marginRight: '10px' }}>Filter by Category:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="form-control"
                style={{ display: 'inline-block', width: 'auto' }}
              >
                {eventStacks.map(stack => (
                  <option key={stack} value={stack}>{stack}</option>
                ))}
              </select>
            </div>
          </div>
          <p>Browse and register for events. Total events: {events.length}</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {filteredEvents.length === 0 ? (
          <div className="card">
            <p>No events available{filter !== 'All' ? ` in ${filter} category` : ''}.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <div key={event._id} className="event-card">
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
                  <p><strong>Participants:</strong> {event.currentParticipants || 0} / {event.maxParticipants}</p>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <button
                    onClick={() => registerForEvent(event)}
                    disabled={registering === event._id}
                    className="btn btn-success"
                  >
                    {registering === event._id ? 'Registering...' : 'Register for Event'}
                  </button>
                </div>

                {event.iconImage && (
                  <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <small>📸 Event has icon image</small>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <h3>Event Statistics</h3>
          <div className="dashboard-grid">
            {eventStacks.slice(1).map(stack => {
              const count = events.filter(event => event.eventStack === stack).length;
              return (
                <div key={stack} className="card">
                  <h4>{count}</h4>
                  <p>{stack} Events</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllEvents;
