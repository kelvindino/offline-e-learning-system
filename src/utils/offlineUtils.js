/**
 * Utilities for offline functionality
 */

/**
 * Check if the application is online
 * @returns {boolean} True if online, false if offline
 */
export const isOnline = () => {
  return navigator.onLine;
};

/**
 * Register event listeners for online/offline status changes
 * @param {Function} onOnline - Callback when app goes online
 * @param {Function} onOffline - Callback when app goes offline
 * @returns {Function} Cleanup function to remove event listeners
 */
export const registerConnectivityListeners = (onOnline, onOffline) => {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  
  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
};

/**
 * Sync data when coming back online
 * @param {Object} db - Dexie database instance
 * @returns {Promise<void>}
 */
export const syncDataWhenOnline = async (db) => {
  // This function would implement any sync logic needed when coming back online
  // For now, we'll just return as the app is fully offline-capable
  return Promise.resolve();
};

/**
 * Ensure all course assets are available offline
 * @param {Object} course - Course object to ensure is available offline
 * @param {Object} db - Dexie database instance
 * @returns {Promise<boolean>} True if successful
 */
export const ensureCourseOfflineAvailability = async (course, db) => {
  try {
    // Check if course exists in database
    const existingCourse = await db.courses.get(course.id);
    
    if (!existingCourse) {
      // Store course in database if not already there
      await db.courses.put(course);
    }
    
    // Check if course content exists
    const existingContent = await db.courseContent
      .where('courseId')
      .equals(course.id)
      .first();
      
    if (!existingContent && course.content) {
      // Store course content
      await db.courseContent.put({
        courseId: course.id,
        content: {
          sections: course.content
        }
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error ensuring course offline availability:', error);
    return false;
  }
};