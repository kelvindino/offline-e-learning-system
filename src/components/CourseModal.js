import React from 'react';
import '../styles/CourseModal.css';

function CourseModal({ course, onClose }) {
  if (!course) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{course.title}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {course.content && course.content.map((section, index) => (
            <div key={index} className="course-section">
              <h3>{section.title}</h3>
              <p>{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CourseModal;