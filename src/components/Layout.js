import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import OfflineIndicator from './OfflineIndicator';

function Layout({ children }) {
  const { currentUser, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [showProfileForm, setShowProfileForm] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [levelOfStudy, setLevelOfStudy] = useState(currentUser?.levelOfStudy || '');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '');
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    setFullName(currentUser?.fullName || '');
    setEmail(currentUser?.email || '');
    
    setLevelOfStudy(currentUser?.levelOfStudy || '');
    setPhoneNumber(currentUser?.phoneNumber || '');
  }, [currentUser]);
  const handleLogout = () => {
    const confirmed = window.confirm('Are you sure you want to log out?');
    if (confirmed) {
      logout();
      navigate('/login');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const ok = await updateProfile({ fullName, email, levelOfStudy, phoneNumber });
    if (ok) {
      setProfileMessage('Profile successfully updated');
      setTimeout(() => setProfileMessage(''), 3000);
      setShowProfileForm(false);
    }
  };

  return (
    <div className="layout">
      <OfflineIndicator />
      <div className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">E-Learning</h1>
        </div>
        
        <div className="sidebar-user">
          <p>{currentUser?.email}</p>
          <p className="sidebar-department">{currentUser?.department}</p>
        </div>
        
        <nav className="sidebar-nav">
          <NavLink to="/generate" className={({ isActive }) => 
            isActive ? "sidebar-nav-item active" : "sidebar-nav-item"
          }>
            Generate Course
          </NavLink>

          {/* Profile icon button before Logout */}
          <button 
            className="sidebar-nav-item profile-button" 
            onClick={() => setShowProfileForm((prev) => !prev)}
            aria-label="Open profile form"
          >
            <span className="sidebar-nav-icon" aria-hidden="true">👤</span>
            Profile
          </button>
          
          <button onClick={handleLogout} className="sidebar-nav-item sidebar-logout">
            Logout
          </button>
        </nav>

        {/* Modal overlay for centered profile form */}
        {showProfileForm && (
          <div className="profile-modal-overlay" onClick={() => setShowProfileForm(false)}>
            <div className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-form-title" onClick={(e) => e.stopPropagation()}>
              <div className="profile-modal-header">
                <h3 id="profile-form-title" className="profile-form-title" style={{ margin: 0 }}>Update Profile</h3>
                <button className="btn btn-ghost" onClick={() => setShowProfileForm(false)} aria-label="Close profile form">✕</button>
              </div>
              <form onSubmit={handleProfileUpdate}>
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoFocus />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="levelOfStudy">Level of Study</label>
                  <input id="levelOfStudy" type="text" value={levelOfStudy} onChange={(e) => setLevelOfStudy(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="phoneNumber">Phone Number</label>
                  <input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowProfileForm(false)}>Cancel</button>
                  <button type="submit" className="btn">Update Profile</button>
                </div>
              </form>
              {profileMessage && (
                <p className="profile-message" role="status">{profileMessage}</p>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="content">
        {children}
      </div>
    </div>
  );
}

export default Layout;