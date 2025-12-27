import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const RegisteredEvents = () => {
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRegisteredEvents();
  }, []);

  const fetchRegisteredEvents = async () => {
    try {
      const response = await adminAPI.getRegisteredEvents();
      if (response.data.success) {
        setRegisteredEvents(response.data.registeredEvents);
      }
    } catch (error) {
      setError('Error fetching registered events: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading registered events...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Registered Events</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="container">
        <h2>Event Registrations</h2>

        {error && <div className="alert alert-error">{error}</div>}

        {registeredEvents.length === 0 ? (
          <div className="card">
            <p>No event registrations found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Roll Number</th>
                  <th>Registration Date</th>
                </tr>
              </thead>
              <tbody>
                {registeredEvents.map((registration) => (
                  <tr key={registration._id}>
                    <td>{registration.eventName}</td>
                    <td>{registration.userName}</td>
                    <td>{registration.email}</td>
                    <td>{registration.rollNumber}</td>
                    <td>{new Date(registration.registrationDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="card">
          <h3>Total Registrations: {registeredEvents.length}</h3>
        </div>
      </div>
    </div>
  );
};

export default RegisteredEvents;
