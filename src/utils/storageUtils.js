// Storage utility functions for course management

/**
 * Export a course as a downloadable file
 * @param {Object} course - Course object
 * @param {Object} courseContent - Course content object
 * @returns {string} Download URL
 */
export const exportCourse = (course, courseContent) => {
  // Create a downloadable package of the course
  const coursePackage = {
    course,
    content: courseContent,
    exportedAt: new Date().toISOString()
  };
  
  // Convert to JSON and create blob
  const blob = new Blob([JSON.stringify(coursePackage, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  return url;
};

/**
 * Import a course from a file
 * @param {File} file - Course file to import
 * @returns {Promise<Object>} Parsed course data
 */
export const importCourse = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const courseData = JSON.parse(event.target.result);
        resolve(courseData);
      } catch (error) {
        reject(new Error('Invalid course file format'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read course file'));
    };
    
    reader.readAsText(file);
  });
};

/**
 * Check if the app is currently online
 * @returns {boolean} Online status
 */
export const isOnline = () => {
  return navigator.onLine;
};

/**
 * Add event listeners for online/offline status
 * @param {Function} onOnline - Callback when app goes online
 * @param {Function} onOffline - Callback when app goes offline
 */
export const setupConnectivityListeners = (onOnline, onOffline) => {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  
  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
};

/**
 * Calculate storage usage for courses
 * @param {Array} courses - Array of course objects
 * @param {Array} courseContents - Array of course content objects
 * @returns {Object} Storage statistics
 */
export const calculateStorageUsage = (courses, courseContents) => {
  const coursesSize = new Blob([JSON.stringify(courses)]).size;
  const contentsSize = new Blob([JSON.stringify(courseContents)]).size;
  
  return {
    totalSize: coursesSize + contentsSize,
    coursesSize,
    contentsSize,
    formattedSize: formatBytes(coursesSize + contentsSize)
  };
};

/**
 * Format bytes to human-readable format
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size
 */
export const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const deleteCourse = async (db, courseId) => {
  if (!db || !courseId) return;
  try {
    await db.transaction('rw', db.courses, db.courseContent, async () => {
      await db.courseContent.where('courseId').equals(courseId).delete();
      await db.courses.delete(courseId);
    });
  } catch (error) {
    console.error('Failed to delete course:', error);
    throw error;
  }
};