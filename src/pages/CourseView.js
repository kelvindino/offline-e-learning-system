import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDatabase } from '../contexts/DatabaseContext';
import { downloadCoursePDF } from '../utils/pdfUtils';
import { deleteCourse } from '../utils/storageUtils';
import { isOnline, registerConnectivityListeners, ensureCourseOfflineAvailability } from '../utils/offlineUtils';
import OfflineIndicator from '../components/OfflineIndicator';

function CourseView() {
  const [course, setCourse] = useState(null);
  const [courseContent, setCourseContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isOffline, setIsOffline] = useState(!isOnline());
  const { id } = useParams();
  const { db } = useDatabase();
  const navigate = useNavigate();
src/pages/CourseView.js
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        if (db && id) {
          // Fetch course details
          const courseData = await db.courses.get(id);
          if (!courseData) {
            throw new Error('Course not found');
          }
          setCourse(courseData);
          
          // Fetch course content
          const content = await db.courseContent
            .where('courseId')
            .equals(id)
            .first();
          
          if (!content) {
            throw new Error('Course content not found');
          }
          
          setCourseContent(content.content);
          
          // Ensure course is available offline
          if (courseData && content) {
            await ensureCourseOfflineAvailability({
              ...courseData,
              content: content.content.sections
            }, db);
          }
        }
      } catch (error) {
        console.error('Error fetching course:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
    
    // Set up online/offline listeners
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    const cleanup = registerConnectivityListeners(handleOnline, handleOffline);
    
    return cleanup;
  }, [db, id]);



  const handleDelete = async () => {
    if (!db || !course) return;
    const confirmed = window.confirm('Delete this course? This action cannot be undone.');
    if (!confirmed) return;
    try {
      await deleteCourse(db, course.id);
      navigate('/');
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Failed to delete course. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading"></div>;
  }

  if (error) {
    return (
      <div className="card">
        <h2>Error</h2>
        <p>{error}</p>
        <button className="btn" onClick={() => navigate('/')}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{course.title}</h1>
        <p className="page-description">
          {course.description}
        </p>
      </div>
      
      <div className="card generated-container" style={{ marginBottom: '1rem' }}>
        <div className="generated-header" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
          <h2 className="generated-title" style={{ margin: 0 }}>Generated Course</h2>
          <p className="generated-subtitle" style={{ margin: 0, color: '#666' }}>Course details and quick actions</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p><strong>Department:</strong> {course.department}</p>
            <p><strong>Difficulty:</strong> {course.difficulty}</p>
            <p><strong>Topic:</strong> {course.topic}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className="btn btn-pdf" 
              aria-label="Download generated course as PDF" 
              onClick={() => {
                const success = downloadCoursePDF({...course, content: courseContent.sections});
                if (success && isOffline) {
                  alert('Course downloaded successfully in offline mode!');
                }
              }}
            >
              Download Course {isOffline && "(Offline Available)"}
            </button>
            <button className="btn btn-danger" aria-label="Delete this course" onClick={handleDelete}>
              Delete Course
            </button>
          </div>
        </div>
      </div>
      
      <div className="course-content">
        {courseContent.sections.map((section, index) => (
          <div key={index} className="course-section">
            <h2 className="course-section-title">{section.title}</h2>
            <div className="course-section-content">
              <p>{section.content}</p>
              
              {section.detailedNote ? (
                <div className="course-section-notes">
                  <h3>Detailed Explanation</h3>
                  <p>{section.detailedNote}</p>
                </div>
              ) : (
                section.notes && section.notes.length > 0 && (
                  <div className="course-section-notes">
                    <h3>Detailed Explanation</h3>
                    <ul>
                      {section.notes.map((note, noteIndex) => (
                        <li key={noteIndex}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* PDF Uploader and Viewer Section */}

      
      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default CourseView;