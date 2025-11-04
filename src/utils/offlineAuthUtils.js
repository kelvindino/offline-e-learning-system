/**
 * Utility functions for offline authentication
 */

/**
 * Creates a new user in the local database and localStorage
 * @param {Object} db - Dexie database instance
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} department - User department
 * @returns {Promise<Object>} - User object without password
 */
export const createOfflineUser = async (db, email, password, department) => {
  try {
    // Check if user already exists in local storage
    const existingUsers = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
    if (existingUsers.some(user => user.email === email)) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const newUser = {
      id: `offline_${Date.now().toString()}`,
      email,
      password, // In a real app, this should be hashed
      department,
      isOfflineCreated: true,
      createdAt: new Date().toISOString()
    };

    // Add user to local storage
    const { password: _, ...userWithoutPassword } = newUser;
    existingUsers.push(newUser);
    localStorage.setItem('offlineUsers', JSON.stringify(existingUsers));

    // Also add to IndexedDB if available
    if (db) {
      try {
        await db.users.add(newUser);
      } catch (dbError) {
        console.error('Failed to add user to IndexedDB:', dbError);
        // Continue anyway since we have the user in localStorage
      }
    }

    return userWithoutPassword;
  } catch (error) {
    console.error('Offline signup error:', error);
    throw error;
  }
};

/**
 * Authenticates a user from local storage
 * @param {Object} db - Dexie database instance
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User object without password
 */
export const authenticateOfflineUser = async (db, email, password) => {
  try {
    let user = null;
    
    // First try to find user in IndexedDB if available
    if (db) {
      try {
        user = await db.users.where('email').equals(email).first();
      } catch (dbError) {
        console.error('Failed to query IndexedDB:', dbError);
      }
    }
    
    // If not found in IndexedDB, check localStorage
    if (!user) {
      const existingUsers = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
      user = existingUsers.find(u => u.email === email);
    }
    
    if (!user) {
      throw new Error('User not found');
    }

    // Check password
    if (user.password !== password) {
      throw new Error('Invalid password');
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    console.error('Offline login error:', error);
    throw error;
  }
};

/**
 * Synchronizes offline users with the database when online
 * @param {Object} db - Dexie database instance
 */
export const syncOfflineUsers = async (db) => {
  if (!db || !navigator.onLine) return;
  
  try {
    const offlineUsers = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
    
    // Only process users created offline
    const usersToSync = offlineUsers.filter(user => user.isOfflineCreated);
    
    for (const user of usersToSync) {
      // Check if user already exists in DB
      const existingUser = await db.users.where('email').equals(user.email).first();
      
      if (!existingUser) {
        // Add user to database
        await db.users.add(user);
      }
    }
    
    // Clear the offline users after sync
    localStorage.setItem('offlineUsers', JSON.stringify([]));
  } catch (error) {
    console.error('Error syncing offline users:', error);
  }
};