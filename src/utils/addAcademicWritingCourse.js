export const addAcademicWritingCourse = async (db) => {
  try {
    const courseId = Date.now().toString();

    const course = {
      id: courseId,
      userId: "default",
      title: "Academic Writing and Communication Skills",
      description: "Guide to academic writing, citation, and communication skills.",
      department: "English",
      difficulty: "intermediate",
      topic: "Academic Skills",
      createdAt: new Date().toISOString()
    };

    await db.courses.add(course);

    const sections = [
      {
        title: "Introduction to Academic Writing",
        content: [
          "# Introduction to Academic Writing",
          "",
          "Academic writing uses evidence-based arguments, precise language, and logical organization to communicate ideas clearly.",
          "",
          "Key differences from informal writing:",
          "- Formal tone and precise vocabulary",
          "- Evidence-based claims with citations",
          "- Structured format and objective stance",
          "",
          "Writing process:",
          "- Planning: understand requirements, research, thesis, outline",
          "- Drafting: follow outline, focus on flow, add citations",
          "- Revising: improve clarity, coherence, and support",
          "- Proofreading: grammar, punctuation, format"
        ].join("\n"),
        order: 1
      },
      {
        title: "Grammar, Punctuation, and Sentence Structure",
        content: [
          "# Grammar, Punctuation, and Sentence Structure",
          "",
          "Subject–verb agreement, clear pronoun references, and consistent verb tense improve clarity.",
          "",
          "Sentence patterns:",
          "- Simple: one independent clause",
          "- Compound: multiple independent clauses",
          "- Complex: independent + dependent clauses",
          "- Compound-complex: multiple independent and dependent clauses",
          "",
          "Punctuation:",
          "- Commas for series, intros, and non-essential clauses",
          "- Semicolons to join related independent clauses",
          "- Colons for lists or explanations",
          "- Quotation marks for direct quotes"
        ].join("\n"),
        order: 2
      },
      {
        title: "Essay and Research Paper Structure",
        content: [
          "# Essay and Research Paper Structure",
          "",
          "Introduction: context, thesis, scope, and structure.",
          "Body: topic sentences, evidence, analysis, transitions, and counter-arguments.",
          "Conclusion: restate thesis, summarize points, explain significance, and suggest future research.",
          "",
          "Thesis statements are specific, debatable, focused, and guide the paper.",
          "Topic sentences connect to thesis, transition smoothly, and set up evidence.",
          "Use transitions, parallel structure, and consistent terminology for coherence."
        ].join("\n"),
        order: 3
      },
      {
        title: "Referencing and Citation Styles",
        content: [
          "# Referencing and Citation Styles",
          "",
          "Why reference: acknowledge sources, support claims, demonstrate research, enable verification, and join scholarly discourse.",
          "",
          "Major styles:",
          "- APA: author-date, emphasis on year",
          "- MLA: author-page, humanities",
          "- Chicago: notes-bibliography or author-date",
          "- Others: Harvard, Vancouver, IEEE, CSE",
          "",
          "Avoid plagiarism by quoting accurately, paraphrasing properly, and always citing sources."
        ].join("\n"),
        order: 4
      },
      {
        title: "Communication in Academic Contexts",
        content: [
          "# Communication in Academic Contexts",
          "",
          "Verbal: formal language, precision, conciseness, and appropriate tone.",
          "Non-verbal: posture, eye contact, voice, space, and timing.",
          "",
          "Academic email etiquette:",
          "- Clear subject, professional greeting, concise body, proper closing",
          "- Include identifiers (course, section) and proofread",
          "",
          "Sample email (no code fences):",
          "Subject: Question about Research Methods Assignment Due 10/15",
          "Dear Professor Smith,",
          "I am in PSYC301 (Section 2). For the literature review due Oct 15, must all sources be empirical studies or are theoretical papers acceptable?",
          "Thank you,",
          "Jane Student (ID: 123456789)",
          "",
          "Presentations: know audience, structure content, design readable visuals, rehearse delivery, and handle questions professionally."
        ].join("\n"),
        order: 5
      },
      {
        title: "Writing for Digital and Research Purposes",
        content: [
          "# Writing for Digital and Research Purposes",
          "",
          "Academic blogs: accessible language, concise sections, engage readers, and link sources.",
          "Forums: thoughtful, evidence-based contributions with professional tone.",
          "",
          "Abstracts (150–300 words) include background, purpose, methods, results, and conclusions.",
          "Reports: follow structured sections (intro, methods, results, discussion, conclusions, recommendations).",
          "Literature reviews: define scope, synthesize findings, evaluate strengths/limits, and identify gaps.",
          "",
          "Communicate findings effectively: know your audience, highlight significance, be transparent, use visuals, and maintain accuracy."
        ].join("\n"),
        order: 6
      },
      {
        title: "Common Challenges and How to Overcome Them",
        content: [
          "# Common Challenges and How to Overcome Them",
          "",
          "Writer's block: causes include perfectionism, unclear goals, and fatigue.",
          "Strategies: freewriting, chunking, environment change, scheduled sessions, zero drafts, and physical activity.",
          "",
          "Improve academic tone: hedge appropriately, use precise terminology, and avoid colloquialisms and excessive first-person.",
          "",
          "Peer review: give specific, respectful feedback; receive with openness; prioritize and implement changes with a revision plan."
        ].join("\n"),
        order: 7
      }
    ];

    await db.courseContent.add({
      courseId,
      content: { sections }
    });

    console.log("Academic Writing course added successfully:", course);
    return course;
  } catch (error) {
    console.error("Error adding Academic Writing course:", error);
    throw error;
  }
};