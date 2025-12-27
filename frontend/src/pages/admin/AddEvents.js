import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const AddEvents = () => {
  const [formData, setFormData] = useState({
    eventName: '',
    eventDate: '',
    eventPlace: '',
    eventStack: 'Technical',
    coordinator: '',
    description: '',
    maxParticipants: 100
  });
  const [iconImage, setIconImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const eventStacks = ['Technical', 'Non-Technical', 'Dance', 'Singing', 'Sports', 'Cultural', 'Workshop', 'Seminar'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setIconImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const eventData = new FormData();
      Object.keys(formData).forEach(key => {
        eventData.append(key, formData[key]);
      });

      if (iconImage) {
        eventData.append('iconImage', iconImage);
      }

      const response = await adminAPI.addEvent(eventData);

      if (response.data.success) {
        setMessage('Event added successfully!');
        setFormData({
          eventName: '',
          eventDate: '',
          eventPlace: '',
          eventStack: 'Technical',
          coordinator: '',
          description: '',
          maxParticipants: 100
        });
        setIconImage(null);
        document.getElementById('iconImage').value = '';
      }
    } catch (error) {
      setError('Error adding event: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Add Events</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="form-container" style={{ maxWidth: '600px' }}>
        <h2>Add New Event</h2>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Name</label>
            <input
              type="text"
              name="eventName"
              value={formData.eventName}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label>Event Date</label>
            <input
              type="date"
              name="eventDate"
              value={formData.eventDate}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label>Event Place</label>
            <input
              type="text"
              name="eventPlace"
              value={formData.eventPlace}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label>Event Stack</label>
            <select
              name="eventStack"
              value={formData.eventStack}
              onChange={handleChange}
              className="form-control"
              required
            >
              {eventStacks.map(stack => (
                <option key={stack} value={stack}>{stack}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Event Coordinator</label>
            <input
              type="text"
              name="coordinator"
              value={formData.coordinator}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-control"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Max Participants</label>
            <input
              type="number"
              name="maxParticipants"
              value={formData.maxParticipants}
              onChange={handleChange}
              className="form-control"
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Event Icon Image</label>
            <input
              type="file"
              id="iconImage"
              onChange={handleFileChange}
              className="form-control"
              accept="image/*"
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Adding Event...' : 'Add Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddEvents;
