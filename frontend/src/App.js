import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Import components
import Home from './pages/Home';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import RegisteredUsers from './pages/admin/RegisteredUsers';
import AddEvents from './pages/admin/AddEvents';
import RegisteredEvents from './pages/admin/RegisteredEvents';
import AddFaceImages from './pages/admin/AddFaceImages';
import SeeGroups from './pages/admin/SeeGroups';
import AdminAnalytics from './pages/admin/AdminAnalytics';

import UserRegister from './pages/user/UserRegister';
import UserLogin from './pages/user/UserLogin';
import UserDashboard from './pages/user/UserDashboard';
import UserInterests from './pages/user/UserInterests';
import SuggestedEvents from './pages/user/SuggestedEvents';
import AllEvents from './pages/user/AllEvents';
import UserGroups from './pages/user/UserGroups';
import EventFeedback from './pages/user/EventFeedback';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<RegisteredUsers />} />
          <Route path="/admin/add-events" element={<AddEvents />} />
          <Route path="/admin/registered-events" element={<RegisteredEvents />} />
          <Route path="/admin/add-faces" element={<AddFaceImages />} />
          <Route path="/admin/groups" element={<SeeGroups />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />

          {/* User Routes */}
          <Route path="/user/register" element={<UserRegister />} />
          <Route path="/user/login" element={<UserLogin />} />
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/interests" element={<UserInterests />} />
          <Route path="/user/suggested-events" element={<SuggestedEvents />} />
          <Route path="/user/all-events" element={<AllEvents />} />
          <Route path="/user/groups" element={<UserGroups />} />
          <Route path="/user/feedback/:eventId" element={<EventFeedback />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
