import React, { createContext, useContext, useState, useEffect } from 'react';
import Dexie from 'dexie';

// Create database context
const DatabaseContext = createContext();

export function useDatabase() {
  return useContext(DatabaseContext);
}

export function DatabaseProvider({ children }) {
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initDB = async () => {
      try {
        const db = new Dexie('eLearningDB');
        
        db.version(1).stores({
          courses: '++id, title, department, difficulty, topic, createdAt',
          courseContent: '++id, courseId, content'
        });
        
        // Add coursePDFs table in version 2
        db.version(2).stores({
          courses: '++id, title, department, difficulty, topic, createdAt',
          courseContent: '++id, courseId, content',
          coursePDFs: '++id, courseId, fileName, uploadDate'
        });
        
        // Add users table in version 3
        db.version(3).stores({
          courses: '++id, title, department, difficulty, topic, createdAt',
          courseContent: '++id, courseId, content',
          coursePDFs: '++id, courseId, fileName, uploadDate',
          users: '++id, email, password, department, createdAt, isOfflineCreated'
        });
        
        db.version(4).stores({
          courses: '++id, userId, title, department, difficulty, topic, createdAt',
          courseContent: '++id, courseId, content',
          coursePDFs: '++id, courseId, fileName, uploadDate',
          users: '++id, email, password, department, createdAt, isOfflineCreated'
        });
        
        setDb(db);
        setLoading(false);
      } catch (error) {
        console.error('Failed to initialize database:', error);
        setError(error.toString());
        setLoading(false);
      }
    };
    
    initDB();
  }, []);

  const value = {
    db,
    loading,
    error
  };

  return (
    <DatabaseContext.Provider value={value}>
      {!loading && children}
    </DatabaseContext.Provider>
  );
}