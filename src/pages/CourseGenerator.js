import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useDatabase } from '../contexts/DatabaseContext';
import axios from 'axios';
import { downloadCoursePDF } from '../utils/pdfUtils';
import '../styles/Generate.css';

// Export the function so it can be used by autoGenerateCourses.js
export function generateCourseContent(courseParams) {
  // In a real app, this would call an AI API like OpenAI
  // For demo, we'll create mock content based on parameters

  const ensureMinWords = (text, minWords, sectionTitle) => {
    const countWords = (t) => (t || '').trim().split(/\s+/).filter(Boolean).length;
    let result = text || '';
    
    // Generate comprehensive content for each section
    const extensiveContent = [
      `This comprehensive exploration of ${sectionTitle} within ${courseParams.topic} provides an in-depth analysis specifically tailored for ${courseParams.department} students and professionals.`,
      `The theoretical foundations underlying ${sectionTitle} have been developed through decades of research and practical application in the field of ${courseParams.department}.`,
      `Understanding ${sectionTitle} requires a multifaceted approach that combines conceptual knowledge with practical skills, enabling students to navigate complex challenges in their academic and professional endeavors.`,
      `Historical context plays a crucial role in comprehending how ${sectionTitle} has evolved within ${courseParams.topic}, particularly as it relates to advancements in ${courseParams.department}.`,
      `Contemporary applications of ${sectionTitle} demonstrate its relevance in addressing current industry challenges, technological innovations, and emerging trends within ${courseParams.department}.`,
      `Methodological approaches to implementing ${sectionTitle} vary depending on the specific context, organizational requirements, and technological constraints commonly encountered in ${courseParams.department} settings.`,
      `Critical analysis of ${sectionTitle} reveals both opportunities and limitations that practitioners must consider when applying these concepts in real-world ${courseParams.department} scenarios.`,
      `Best practices for mastering ${sectionTitle} include systematic study, hands-on experimentation, collaborative learning, and continuous reflection on the application of theoretical concepts to practical problems.`,
      `Common misconceptions about ${sectionTitle} often arise from oversimplification or misapplication of core principles, making it essential for ${courseParams.department} students to develop nuanced understanding.`,
      `Integration of ${sectionTitle} with other aspects of ${courseParams.topic} creates synergistic effects that enhance overall competency and effectiveness in ${courseParams.department} practice.`,
      `Assessment strategies for evaluating understanding of ${sectionTitle} should encompass both theoretical knowledge and practical application, ensuring comprehensive mastery of the subject matter.`,
      `Future developments in ${sectionTitle} are likely to be influenced by technological advancements, changing industry standards, and evolving educational methodologies within ${courseParams.department}.`,
      `Professional development opportunities related to ${sectionTitle} include specialized training programs, certification courses, and advanced degree programs that deepen expertise in ${courseParams.topic}.`,
      `Ethical considerations surrounding ${sectionTitle} require careful attention to professional standards, social responsibility, and the potential impact of decisions on stakeholders within ${courseParams.department}.`,
      `Collaborative approaches to learning ${sectionTitle} foster peer-to-peer knowledge sharing, diverse perspectives, and collective problem-solving capabilities essential for success in ${courseParams.department}.`
    ];
    
    // Add extensive content until minimum word count is reached
    let contentIndex = 0;
    while (countWords(result) < minWords && contentIndex < extensiveContent.length) {
      result += ' ' + extensiveContent[contentIndex];
      contentIndex++;
    }
    
    // If still not enough words, add more detailed explanations
    while (countWords(result) < minWords) {
      const additionalContent = ` Furthermore, the practical implications of ${sectionTitle} extend beyond theoretical understanding to encompass real-world problem-solving, critical thinking, and innovative approaches that are highly valued in ${courseParams.department} careers. Students who master these concepts will be better prepared to contribute meaningfully to their organizations and advance their professional development within the field of ${courseParams.topic}.`;
      result += additionalContent;
    }
    
    return result;
  };
  
  const sections = [
    {
      title: 'Introduction to ' + courseParams.topic,
      content: `Welcome to this course on ${courseParams.topic} designed specifically for ${courseParams.department} students. This course will cover the fundamental concepts and practical applications of ${courseParams.topic} in the field of ${courseParams.department}.`,
      notes: [
        `${courseParams.topic} is a critical area of study in ${courseParams.department} with growing importance in today's professional landscape.`,
        `This course is structured to provide both theoretical foundations and practical skills that are directly applicable to ${courseParams.department} contexts.`,
        `By the end of this course, you will have developed a comprehensive understanding of ${courseParams.topic} and its relevance to ${courseParams.department}.`,
        `The learning approach combines lectures, case studies, and hands-on exercises to ensure a well-rounded educational experience.`
      ]
    },
      {
        title: 'Core Concepts',
        content: `In this section, we'll explore the core concepts of ${courseParams.topic}. Understanding these fundamentals is essential for mastering more advanced topics later in the course.`,
        notes: [
          `The foundation of ${courseParams.topic} rests on several key principles that have evolved over time through research and practical applications.`,
          `These core concepts include: theoretical frameworks, methodological approaches, analytical techniques, and implementation strategies specific to ${courseParams.department}.`,
          `Understanding the historical development of ${courseParams.topic} provides context for current best practices and future trends.`,
          `Each concept will be examined through the lens of ${courseParams.department}, highlighting specific applications and considerations.`
        ]
      },
      {
        title: 'Practical Applications',
        content: `Now let's see how ${courseParams.topic} is applied in real-world scenarios, particularly in the ${courseParams.department} field. We'll examine case studies and examples relevant to your department.`,
        notes: [
          `Real-world application of ${courseParams.topic} in ${courseParams.department} typically involves addressing complex problems with multifaceted solutions.`,
          `Case Study 1: Implementation of ${courseParams.topic} principles in a leading organization within the ${courseParams.department} sector, resulting in measurable improvements in efficiency and outcomes.`,
          `Case Study 2: How professionals in ${courseParams.department} leverage ${courseParams.topic} to overcome common industry challenges and create innovative solutions.`,
          `Emerging trends in ${courseParams.topic} application within ${courseParams.department}, including technological advancements and methodological innovations.`
        ]
      },
      {
        title: 'Advanced Techniques',
        content: `For those looking to deepen their understanding, this section covers advanced techniques in ${courseParams.topic}. These concepts build upon the fundamentals covered earlier.`,
        notes: [
          `Advanced applications of ${courseParams.topic} require sophisticated approaches that integrate multiple disciplines and methodologies.`,
          `Technique 1: Specialized methodologies for implementing ${courseParams.topic} in complex ${courseParams.department} environments, including step-by-step procedures and best practices.`,
          `Technique 2: Integration of cutting-edge technologies with traditional ${courseParams.topic} approaches to create hybrid solutions particularly effective in ${courseParams.department}.`,
          `Technique 3: Analytical frameworks for evaluating the effectiveness of ${courseParams.topic} implementations and making data-driven refinements.`,
          `Current research directions and how they might shape future practices in ${courseParams.topic} within ${courseParams.department}.`
        ]
      },
      {
        title: 'Projects and Exercises',
        content: `Apply what you've learned through these hands-on projects and exercises. These activities are designed to reinforce your understanding of ${courseParams.topic} in the context of ${courseParams.department}.`,
        notes: [
          `Project 1: Comprehensive analysis of a ${courseParams.department} case requiring application of ${courseParams.topic} principles. This project involves problem identification, solution design, implementation planning, and outcome evaluation.`,
          `Project 2: Collaborative exercise simulating real-world ${courseParams.department} scenarios where ${courseParams.topic} provides critical solutions. Students will work in teams to develop and present their approaches.`,
          `Exercise Set 1: Practical problems requiring application of basic and intermediate ${courseParams.topic} concepts within ${courseParams.department} contexts.`,
          `Exercise Set 2: Advanced challenges that integrate multiple aspects of ${courseParams.topic} and require creative problem-solving approaches relevant to ${courseParams.department}.`,
          `Self-assessment tools to evaluate your understanding and application of ${courseParams.topic} in ${courseParams.department} scenarios.`
        ]
      }
    ];

    // Simulate API delay
  // Enrich sections with a consolidated detailed note meeting minimum length
  const enrichedSections = sections.map((section) => {
    const baseDetailed = `${section.content} ${section.notes ? section.notes.join(' ') : ''}`;
    const detailedNote = ensureMinWords(baseDetailed, 500, section.title);
    return { ...section, detailedNote };
  });

  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        title: courseParams.title,
        description: `A ${courseParams.difficulty} level course on ${courseParams.topic} for ${courseParams.department} students.`,
        sections: enrichedSections
      });
    }, 1000);
  });
}

function CourseGenerator() {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedCourse, setGeneratedCourse] = useState(null);
  const { currentUser } = useAuth();
  const { db } = useDatabase();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !topic) {
      setError('Please fill in all required fields');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Prepare course parameters
      const courseParams = {
        title,
        topic,
        difficulty,
        department: currentUser.department
      };
      
      // Generate course content
      const courseContent = await generateCourseContent(courseParams);
      
      // Create course record
      const courseId = Date.now().toString();
      const course = {
        id: courseId,
        userId: currentUser.id,
        title: courseContent.title,
        description: courseContent.description,
        department: currentUser.department,
        difficulty,
        topic,
        createdAt: new Date().toISOString()
      };
      
      // Save course to database
      await db.courses.add(course);
      
      // Save course content
      await db.courseContent.add({
        id: Date.now().toString(),
        courseId,
        content: courseContent
      });
      
      // Prepare preview details and show generated summary on this page
      setGeneratedCourse({
        id: courseId,
        title: course.title,
        description: course.description,
        department: course.department,
        difficulty: course.difficulty,
        topic: course.topic,
        content: courseContent.sections
      });
      
      // Optionally, allow user to navigate after reviewing
      // navigate(`/courses/${courseId}`);
      
    } catch (error) {
      console.error('Error generating course:', error);
      setError('Failed to generate course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="generate-page">
      <div className="page-header">
        <h1 className="page-title">Generate New Course</h1>
        <p className="page-description">
          Create an AI-generated course tailored to your department
        </p>
      </div>
      
      <div className="card generate-form" aria-busy={loading}>
        {error && <div className="auth-error" role="alert">{error}</div>}
        {loading && (
          <div className="loading-overlay" aria-hidden="true">
            <div className="loading" />
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="form-container">
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="title" className="form-label">Course Title</label>
              <input
                type="text"
                id="title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="topic" className="form-label">Main Topic</label>
              <input
                type="text"
                id="topic"
                className="form-control"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Machine Learning, Web Development, etc."
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="difficulty" className="form-label">Difficulty Level</label>
              <select
                id="difficulty"
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-control"
                value={currentUser.department}
                disabled
                aria-readonly
              />
              <small>Course will be tailored to your department</small>
            </div>
          </div>
          
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn"
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Course'}
            </button>
          </div>
          <span className="visually-hidden" aria-live="polite">
            {loading ? 'Generating your course, please wait…' : ''}
          </span>
        </form>
      </div>

      {generatedCourse && (
        <div className="card generated-preview" style={{ marginTop: '1rem' }}>
          <div className="generated-header">
            <h2 className="generated-title">Generated Course Preview</h2>
            <p className="generated-subtitle">Review details and download immediately</p>
          </div>
          <div className="generated-meta">
            <div>
              <p><strong>Title:</strong> {generatedCourse.title}</p>
              <p><strong>Topic:</strong> {generatedCourse.topic}</p>
            </div>
            <div>
              <p><strong>Department:</strong> {generatedCourse.department}</p>
              <p><strong>Difficulty:</strong> {generatedCourse.difficulty}</p>
            </div>
          </div>
          <p className="generated-description">{generatedCourse.description}</p>
          <div className="generated-actions">
            <button
              className="btn btn-pdf"
              aria-label="Download generated course as PDF"
              onClick={() => downloadCoursePDF({
                title: generatedCourse.title,
                topic: generatedCourse.topic,
                difficulty: generatedCourse.difficulty,
                department: generatedCourse.department,
                content: generatedCourse.content
              })}
            >
              Download PDF
            </button>
            <button
              className="btn"
              onClick={() => navigate(`/courses/${generatedCourse.id}`)}
            >
              View Full Course
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseGenerator;