import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from './DatabaseContext';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(!navigator.onLine);
  const { db } = useDatabase();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in from localStorage
    const checkLoggedInUser = async () => {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setCurrentUser(userData);
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('currentUser');
        }
      }
      setLoading(false);
    };

    checkLoggedInUser();
    
    // Set up online/offline listeners
    const handleOnline = () => setOfflineMode(false);
    const handleOffline = () => setOfflineMode(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Signup function
  const signup = async (email, password, department) => {
    try {
      // Import offline auth utilities
      const { createOfflineUser } = await import('../utils/offlineAuthUtils');
      
      if (!navigator.onLine || !db) {
        // Offline signup
        const newUser = await createOfflineUser(db, email, password, department);
        setCurrentUser(newUser);
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        return newUser;
      }
      
      // Online signup
      // Check if user already exists
      const existingUser = await db.users.where('email').equals(email).first();
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        email,
        password, // In a real app, this should be hashed
        department,
        createdAt: new Date().toISOString()
      };

      // Add user to database
      await db.users.add(newUser);

      // Set current user and store in localStorage
      const { password: _, ...userWithoutPassword } = newUser;
      setCurrentUser(userWithoutPassword);
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));

      return userWithoutPassword;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      // Import offline auth utilities
      const { authenticateOfflineUser, syncOfflineUsers } = await import('../utils/offlineAuthUtils');
      
      let user = null;
      
      if (!navigator.onLine || !db) {
        // Offline login
        user = await authenticateOfflineUser(db, email, password);
      } else {
        // Online login - try to sync offline users first
        await syncOfflineUsers(db);
        
        // Find user by email
        user = await db.users.where('email').equals(email).first();
        
        if (!user) {
          throw new Error('User not found');
        }

        // Check password
        if (user.password !== password) { // In a real app, compare hashed passwords
          throw new Error('Invalid password');
        }

        // Remove password from user object
        const { password: _, ...userWithoutPassword } = user;
        user = userWithoutPassword;
      }

      // Set current user and store in localStorage
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));

      // Auto-generate courses for the user if they don't have any
      try {
        const { autoGenerateCourses } = await import('../utils/autoGenerateCourses');
        autoGenerateCourses(user.id, user.department, db);
      } catch (error) {
        console.error('Error auto-generating courses:', error);
      }

      return user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  // Update profile function
  const updateProfile = async (profileData) => {
    try {
      if (!currentUser) return false;
      const updatedUser = { ...currentUser, ...profileData };
      setCurrentUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      if (db) {
        await db.users.put({ ...updatedUser, id: currentUser.id });
      }
      return true;
    } catch (error) {
      console.error('Update profile error:', error);
      return false;
    }
  };

  const value = {
    currentUser,
    signup,
    login,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}