import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    totalGroups: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const adminData = localStorage.getItem('adminData');
    if (!adminData) {
      navigate('/admin/login');
      return;
    }

    fetchStats();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      const [usersResponse, eventsResponse, registrationsResponse, groupsResponse] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getEvents(),
        adminAPI.getRegisteredEvents(),
        adminAPI.getGroups()
      ]);

      setStats({
        totalUsers: usersResponse.data.users?.length || 0,
        totalEvents: eventsResponse.data.events?.length || 0,
        totalRegistrations: registrationsResponse.data.registeredEvents?.length || 0,
        totalGroups: groupsResponse.data.groups?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminData');
    navigate('/admin/login');
  };

  const generateGroups = async () => {
    try {
      const response = await adminAPI.generateGroups();
      if (response.data.success) {
        alert('Groups generated successfully!');
        fetchStats();
      }
    } catch (error) {
      alert('Error generating groups: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Admin Dashboard</h1>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <button onClick={handleLogout} className="btn btn-danger">Logout</button>
        </div>
      </nav>

      <div className="container">
        <h2>Welcome to Admin Dashboard</h2>

        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="card">
            <h3>{stats.totalUsers}</h3>
            <p>Registered Users</p>
          </div>
          <div className="card">
            <h3>{stats.totalEvents}</h3>
            <p>Total Events</p>
          </div>
          <div className="card">
            <h3>{stats.totalRegistrations}</h3>
            <p>Event Registrations</p>
          </div>
          <div className="card">
            <h3>{stats.totalGroups}</h3>
            <p>AI Generated Groups</p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="dashboard-grid">
          <Link to="/admin/users" className="dashboard-card">
            <h3>Registered Users</h3>
            <p>View and manage registered users</p>
          </Link>

          <Link to="/admin/add-events" className="dashboard-card">
            <h3>Add Events</h3>
            <p>Create new events for the platform</p>
          </Link>

          <Link to="/admin/registered-events" className="dashboard-card">
            <h3>Registered Events</h3>
            <p>View event registrations and participants</p>
          </Link>

          <Link to="/admin/add-faces" className="dashboard-card">
            <h3>Add Face Images</h3>
            <p>Upload face images for verification database</p>
          </Link>

          <Link to="/admin/groups" className="dashboard-card">
            <h3>See Groups</h3>
            <p>View AI-generated student groups</p>
          </Link>

          <Link to="/admin/analytics" className="dashboard-card">
            <h3>Analytics</h3>
            <p>View sentiment analysis and feedback reports</p>
          </Link>
        </div>

        {/* AI Actions */}
        <div className="card">
          <h3>AI Actions</h3>
          <button onClick={generateGroups} className="btn btn-success">
            Generate New Groups Using AI
          </button>
          <p style={{ marginTop: '10px', color: '#666' }}>
            This will use machine learning to create new student groups based on interests and participation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
