import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const RegisteredUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      setError('Error fetching users: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Registered Users</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </nav>

      <div className="container">
        <h2>All Registered Users</h2>

        {error && <div className="alert alert-error">{error}</div>}

        {users.length === 0 ? (
          <div className="card">
            <p>No registered users found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Roll Number</th>
                  <th>Verification Status</th>
                  <th>Registration Date</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.rollNumber}</td>
                    <td>
                      <span className={`badge ${user.isVerified ? 'badge-success' : 'badge-danger'}`}>
                        {user.isVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="card">
          <h3>Total Users: {users.length}</h3>
          <p>Verified Users: {users.filter(user => user.isVerified).length}</p>
        </div>
      </div>
    </div>
  );
};

export default RegisteredUsers;
