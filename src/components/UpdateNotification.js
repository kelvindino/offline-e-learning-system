import React, { useState, useEffect } from 'react';

function UpdateNotification() {
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Listen for service worker update events
    if ('serviceWorker' in navigator) {
      // Add event listener for when a new service worker has been installed
      // and is waiting to activate
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        // This event fires when the service worker controlling this page
        // has changed, meaning a new service worker has taken over
        window.location.reload();
      });

      // Check if there's already a waiting service worker
      navigator.serviceWorker.ready.then((registration) => {
        if (registration.waiting) {
          // If there's a waiting service worker, show the notification
          setShowNotification(true);
        }

        // Add event listener for future updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content is available and waiting to be used
              setShowNotification(true);
            }
          });
        });
      });
    }
  }, []);

  const handleRefresh = () => {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      // Get the waiting service worker
      navigator.serviceWorker.ready.then((registration) => {
        if (registration.waiting) {
          // Send message to the waiting service worker to skip waiting
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else {
          // If no waiting worker, just reload the page
          window.location.reload();
        }
      });
    } else {
      window.location.reload();
    }
  };

  if (!showNotification) return null;

  return (
    <div className="update-notification">
      <div className="update-notification-content">
        <span>New content available!</span>
        <button 
          onClick={handleRefresh}
          className="update-notification-button"
          aria-label="Update application"
        >
          Click to refresh
        </button>
      </div>
    </div>
  );
}

export default UpdateNotification;