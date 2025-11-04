/**
 * Adds the "Introduction to Computer and Internet Basics" course to the database
 * @param {Object} db - Dexie database instance
 * @returns {Promise<Object>} The created course object
 */
export const addDefaultCourse = async (db) => {
  try {
    // Create course ID
    const courseId = Date.now().toString();
    
    // Create course object
    const course = {
      id: courseId,
      userId: "default", // Will be assigned to current user in Dashboard
      title: "Introduction to Computer and Internet Basics",
      description: "A comprehensive introduction to computer systems, hardware, software, and internet fundamentals for beginners.",
      department: "Computer Science",
      difficulty: "beginner",
      topic: "Computer Literacy",
      createdAt: new Date().toISOString()
    };
    
    // Add course to database
    await db.courses.add(course);
    
    // Create course content sections
    const sections = [
      {
        title: "Overview of Computer Systems",
        content: `# Overview of Computer Systems\n\nComputer systems are the backbone of modern technology, enabling us to process, store, and communicate information at unprecedented speeds.`,
        order: 1
      },
      {
        title: "Components of a Computer (Hardware & Software)",
        content: `# Components of a Computer\n\nComputer systems consist of hardware (physical components) and software (programs and data) that work together.`,
        order: 2
      },
      {
        title: "Data, Information, and Processing",
        content: `# Data, Information, and Processing\n\nComputers transform raw data into meaningful information through various processing operations.`,
        order: 3
      },
      {
        title: "Operating Systems and Applications",
        content: `# Operating Systems and Applications\n\nOperating systems manage hardware resources while applications perform specific tasks for users.`,
        order: 4
      },
      {
        title: "Internet Fundamentals",
        content: `# Internet Fundamentals\n\nThe Internet is a global network of interconnected computers enabling worldwide information exchange.`,
        order: 5
      },
      {
        title: "Web Browsing, Search Engines, and Email",
        content: `# Web Browsing, Search Engines, and Email\n\nThese core technologies enable information access, discovery, and communication online.`,
        order: 6
      },
      {
        title: "Safe Internet Use and Digital Citizenship",
        content: `# Safe Internet Use and Digital Citizenship\n\nProtecting yourself online and being a responsible digital citizen is essential in today's connected world.`,
        order: 7
      },
      {
        title: "Summary and References",
        content: `# Summary and References\n\nThis course covered computer systems, hardware, software, internet fundamentals, and safe online practices.`,
        order: 8
      }
    ];
    
    // Add course content to database (single record per course)
    await db.courseContent.add({
      courseId,
      content: {
        sections
      }
    });
    
    console.log('Default course added successfully:', course);
    return course;
  } catch (error) {
    console.error('Error adding default course:', error);
    throw error;
  }
};