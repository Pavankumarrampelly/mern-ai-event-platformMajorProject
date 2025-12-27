import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const SeeGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await adminAPI.getGroups();
      if (response.data.success) {
        setGroups(response.data.groups);
      }
    } catch (error) {
      setError('Error fetching groups: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const generateNewGroups = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.generateGroups();
      if (response.data.success) {
        alert('New groups generated successfully!');
        fetchGroups();
      }
    } catch (error) {
      setError('Error generating groups: ' + (error.response?.data?.message || 'Unknown error'));
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading groups...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>AI Generated Groups</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="container">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>All Groups</h2>
            <button onClick={generateNewGroups} className="btn btn-success">
              Generate New Groups
            </button>
          </div>
          <p>Groups formed using AI/ML clustering based on user interests, skills, and event participation.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {groups.length === 0 ? (
          <div className="card">
            <p>No groups found. Click "Generate New Groups" to create groups using AI.</p>
          </div>
        ) : (
          <div>
            {groups.map((group) => (
              <div key={group._id} className="group-card">
                <div className="event-header">
                  <h3>Group {group.groupId + 1}</h3>
                  <span className="event-stack">{group.members?.length || 0} Members</span>
                </div>

                <p><strong>Description:</strong> {group.description}</p>

                {group.commonInterests && group.commonInterests.length > 0 && (
                  <div>
                    <strong>Common Interests:</strong>
                    <div style={{ marginTop: '5px' }}>
                      {group.commonInterests.map((interest, idx) => (
                        <span key={idx} className="interest-tag">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {group.members && group.members.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <strong>Members:</strong>
                    <div className="group-members">
                      {group.members.map((member) => (
                        <div key={member._id} className="member-tag">
                          {member.name} ({member.rollNumber})
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <small style={{ color: '#666' }}>
                  Formed on: {new Date(group.formationDate).toLocaleDateString()}
                </small>
              </div>
            ))}

            <div className="card">
              <h3>Group Statistics</h3>
              <p>Total Groups: {groups.length}</p>
              <p>Total Members: {groups.reduce((sum, group) => sum + (group.members?.length || 0), 0)}</p>
              <p>Average Group Size: {groups.length > 0 ? Math.round(groups.reduce((sum, group) => sum + (group.members?.length || 0), 0) / groups.length) : 0}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeeGroups;
