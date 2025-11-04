import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '2rem'
    }}>
      <img src="/logo.svg" alt="Logo" style={{ width: '80px', marginBottom: '2rem' }} />
      <h1>404 - Page Not Found</h1>
      <p style={{ marginBottom: '2rem' }}>The page you are looking for does not exist.</p>
      <Link to="/" className="btn">Back to Dashboard</Link>
    </div>
  );
}

export default NotFound;