import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';

const UserInterests = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    interests: [],
    hobbies: [],
    skills: [],
    department: '',
    year: ''
  });

  const [newInterest, setNewInterest] = useState('');
  const [newHobby, setNewHobby] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  /* ================= LOAD USER & INTERESTS ================= */
  useEffect(() => {
    const userData = localStorage.getItem('userData'); // ✅ FIXED

    if (!userData) {
      setError('User not logged in');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchUserInterests(parsedUser.id);
  }, []);

  const fetchUserInterests = async (userId) => {
    try {
      const response = await userAPI.getInterests(userId);
      if (response.data.success && response.data.userInterests) {
        setFormData(response.data.userInterests);
      }
    } catch (error) {
      console.error('Error fetching interests:', error);
    }
  };

  /* ================= FORM HANDLERS ================= */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addItem = (type, value, setValue) => {
    if (value.trim() && !formData[type].includes(value.trim())) {
      setFormData({
        ...formData,
        [type]: [...formData[type], value.trim()]
      });
      setValue('');
    }
  };

  const removeItem = (type, index) => {
    setFormData({
      ...formData,
      [type]: formData[type].filter((_, i) => i !== index)
    });
  };

  /* ================= SAVE INTERESTS ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    console.log("📤 SAVING INTERESTS FOR USER:", user.id);
    try {
      const response = await userAPI.saveInterests({
        userId: user.id, // ✅ now valid
        ...formData
      });

      if (response.data.success) {
        setMessage(
          'Interests saved successfully! This will help us provide better event recommendations.'
        );
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving interests');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  /* ================= UI ================= */

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Your Interests</h1>
        <Link to="/user/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </nav>

      <div className="form-container" style={{ maxWidth: '700px' }}>
        <h2>Set Your Interests & Preferences</h2>
        <p>
          Help our AI recommend the perfect events for you by sharing your
          interests, hobbies, and skills.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* INTERESTS */}
          <div className="form-group">
            <label>Interests</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                className="form-control"
                placeholder="Add an interest"
              />
              <button type="button" className="btn"
                onClick={() => addItem('interests', newInterest, setNewInterest)}>
                Add
              </button>
            </div>

            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {formData.interests.map((interest, index) => (
                <span key={index} className="interest-tag">
                  {interest}
                  <button type="button"
                    onClick={() => removeItem('interests', index)}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* HOBBIES */}
          <div className="form-group">
            <label>Hobbies</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={newHobby}
                onChange={(e) => setNewHobby(e.target.value)}
                className="form-control"
                placeholder="Add a hobby"
              />
              <button type="button" className="btn"
                onClick={() => addItem('hobbies', newHobby, setNewHobby)}>
                Add
              </button>
            </div>

            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {formData.hobbies.map((hobby, index) => (
                <span key={index} className="interest-tag">
                  {hobby}
                  <button type="button"
                    onClick={() => removeItem('hobbies', index)}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* SKILLS */}
          <div className="form-group">
            <label>Skills</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="form-control"
                placeholder="Add a skill"
              />
              <button type="button" className="btn"
                onClick={() => addItem('skills', newSkill, setNewSkill)}>
                Add
              </button>
            </div>

            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {formData.skills.map((skill, index) => (
                <span key={index} className="interest-tag">
                  {skill}
                  <button type="button"
                    onClick={() => removeItem('skills', index)}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* EXTRA */}
          <div className="form-group">
            <label>Department</label>
            <input
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label>Year</label>
            <select
              name="year"
              value={formData.year}
              onChange={handleChange}
              className="form-control">
              <option value="">Select Year</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save Interests'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserInterests;
