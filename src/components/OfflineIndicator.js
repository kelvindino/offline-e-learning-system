import React, { useState, useEffect } from 'react';
import { isOnline, registerConnectivityListeners } from '../utils/offlineUtils';

/**
 * Component that displays an offline status indicator
 */
function OfflineIndicator() {
  const [offline, setOffline] = useState(!isOnline());

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    
    const cleanup = registerConnectivityListeners(handleOnline, handleOffline);
    return cleanup;
  }, []);

  if (!offline) return null;

  return (
    <div style={{ 
      backgroundColor: '#f8d7da', 
      color: '#721c24', 
      padding: '10px', 
      borderRadius: '4px', 
      marginBottom: '15px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <span>
        <strong>Offline Mode</strong> - You're currently viewing cached content
      </span>
    </div>
  );
}

export default OfflineIndicator;