import { jsPDF } from 'jspdf';

// Simple guard to prevent duplicate downloads from rapid repeated clicks
let __pdfDownloadGuard = { active: false, lastTs: 0 };

/**
 * Generates a PDF from course content
 * @param {Object} course - The course object containing title, topic, difficulty and content
 * @returns {Blob} - PDF file as a Blob
 */
export const generateCoursePDF = (course) => {
  const doc = new jsPDF();
  
  // Set up document properties
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  const contentLineSpacing = 1.5; // 1.5 line spacing for content
  const notesLineSpacing = 1.3; // 1.3 line spacing for notes
  const baseLineHeight = 7;
  const contentLineHeight = baseLineHeight * contentLineSpacing;
  const notesLineHeight = baseLineHeight * notesLineSpacing;
  
  // Process content sections - each section gets its own page
  let yPosition = 20;
  
  if (course.content && Array.isArray(course.content)) {
    course.content.forEach((section, index) => {
      // Always start each section on a new page to ensure one heading per page
      if (index > 0) {
        doc.addPage();
      }
      yPosition = 20;
      
      // Always generate 4-paragraph lecture notes for this heading
      const detailedNotes = generateDetailedNotes(section.title, course.topic, course.department);
      
      // Calculate total height needed for this subheading and its content
      const sectionTitle = `${index + 1}. ${section.title || 'Section ' + (index + 1)}`;
      
      // Calculate height for detailed notes
      const noteLines = doc.splitTextToSize(detailedNotes, contentWidth);
      const detailHeight = noteLines.length * notesLineHeight + 12; // Add space for heading
      
      // Add section title
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 180); // Blue headings (accessible, professional)
      doc.text(sectionTitle, margin, yPosition);
      doc.setTextColor(0, 0, 0); // Reset to black for body
      yPosition += 15;

      // Show detailed explanation directly under the content without subheading
      doc.setFontSize(12);
      doc.setFont('times', 'normal'); // Use Times (Times New Roman-like)

      // Calculate if notes will fit on the same page with the header
      // Ensure content reaches near the footer but does not overlap it
      const footerY = 290; // Footer page number baseline
      const footerMarginTop = 6; // Gap above footer to avoid overlap
      const maxYPosition = footerY - footerMarginTop;
      const notesHeight = noteLines.length * notesLineHeight;

      // If notes overflow the page, slice lines to keep all content on one page.
      // Ensure the printed text ends on a complete sentence by trimming to the last sentence boundary.
      const availableHeight = maxYPosition - yPosition;
      let maxLines = Math.floor(availableHeight / notesLineHeight);

      // If the initial generated notes don't fill the page, append supplementary notes
      let allLines = noteLines;
      if (noteLines.length < maxLines - 1) {
        const supplementary = generateSupplementaryNotes(course.topic, course.department, sectionTitle);
        const supplementaryLines = doc.splitTextToSize(supplementary, contentWidth);
        allLines = noteLines.concat(supplementaryLines);
      }

      let fittingNoteLines = allLines.slice(0, Math.max(0, maxLines));

      // Join lines and trim to the last sentence-ending punctuation within the allowed space.
      let joinedText = fittingNoteLines.join(' ');
      const getTrimmedToSentence = (text) => {
        const match = text.match(/[\s\S]*[.!?](?=\s|$)/);
        return match ? match[0].trim() : '';
      };

      let trimmedText = getTrimmedToSentence(joinedText);
      // If no sentence boundary found, step back line-by-line until we find one or run out.
      while ((!trimmedText || trimmedText.length === 0) && maxLines > 0) {
        maxLines -= 1;
        fittingNoteLines = noteLines.slice(0, Math.max(0, maxLines));
        joinedText = fittingNoteLines.join(' ');
        trimmedText = getTrimmedToSentence(joinedText);
      }

      // Fallback: if still no boundary, use the current joinedText as-is.
      const finalText = (trimmedText && trimmedText.length > 0) ? trimmedText : joinedText;
      const finalLines = doc.splitTextToSize(finalText, contentWidth);
      doc.text(finalLines, margin, yPosition);
      
      // Function to count words in a string
      function countWords(text) {
        return text.split(/\s+/).filter(word => word.length > 0).length;
      }
      
      // Function to generate specialized notes based on section title
      function generateDetailedNotes(sectionTitle, topic, department) {
        // Create specialized content based on the section title
        if (sectionTitle.toUpperCase().includes("INTRODUCTION")) {
          return generateIntroductionNotes(topic, department);
        } else if (sectionTitle.toUpperCase().includes("CORE CONCEPT")) {
          return generateCoreConceptNotes(topic, department);
        } else if (sectionTitle.toUpperCase().includes("PRACTICAL APPLICATION")) {
          return generatePracticalApplicationNotes(topic, department);
        } else if (sectionTitle.toUpperCase().includes("ADVANCED TECHNIQUE")) {
          return generateAdvancedTechniqueNotes(topic, department);
        } else if (sectionTitle.toUpperCase().includes("PROJECT") || sectionTitle.toUpperCase().includes("EXERCISE")) {
          return generateProjectsAndExercisesNotes(topic, department);
        } else {
          // Default content for other sections
          return generateDefaultNotes(sectionTitle, topic, department);
        }
      }

      // Supplementary content to extend notes towards the footer if needed
      function generateSupplementaryNotes(topic, department, sectionTitle) {
        const extra = [
          `Extended Analysis: The implications of ${sectionTitle} within ${topic} for ${department} practice encompass methodological rigor, contextual sensitivity, and ethical responsibility. Professionals must integrate theoretical perspectives with experiential insights to formulate responses that are both technically sound and socially responsive. Practical scenarios illustrate the necessity of adaptive reasoning that reconciles competing constraints while preserving core objectives.`,
          `Critical Reflection: Sustained engagement with ${topic} requires reflection upon assumptions embedded within prevailing frameworks. Practitioners in ${department} benefit from interrogating the limits of models as they confront ambiguous or novel situations. Reflective practice fosters deliberate learning cycles in which evaluation, adjustment, and iteration coalesce to improve outcomes over time.`,
          `Integration Strategies: Translating ${sectionTitle} into operational routines demands alignment across stakeholders, resources, and timelines. For ${department} contexts, integration plans balance feasibility with ambition, emphasizing communication pathways, accountability structures, and continuous feedback mechanisms that secure durable results.`,
          `Future Considerations: Anticipating developments in ${topic} equips ${department} professionals to navigate uncertainty with informed judgment. Emerging technologies, cross-disciplinary collaborations, and evolving standards will reshape how ${sectionTitle} is executed in practice. Building adaptable capacities ensures resilience and sustained effectiveness.`
        ];
        return extra.join('\n\n');
      }
      
      // Generate introduction notes about the course and all areas (at least 5 paragraphs)
      function generateIntroductionNotes(topic, department) {
        const paragraphs = [
          `Welcome to this comprehensive exploration of ${topic}, designed specifically for ${department} learners. This course offers a structured journey through fundamental concepts, practical applications, and advanced techniques in the field. The curriculum balances theoretical knowledge with hands-on experience, ensuring you develop both conceptual understanding and applicable skills. As you progress through the materials, you will encounter increasingly complex ideas built upon earlier foundations, creating a coherent learning pathway that prepares you for professional excellence.`,
          
          `The study of ${topic} has evolved significantly over recent decades, incorporating insights from multiple disciplines and adapting to technological innovations. Historical developments provide context for current practices, illustrating how theoretical frameworks have shaped modern approaches. Contemporary challenges in ${department} demand professionals who can navigate complexity with confidence and precision. This course prepares you to meet these demands through systematic skill development and knowledge acquisition across diverse domains within the field.`,
          
          `Learning objectives for this course encompass mastering essential terminology, understanding core principles, applying analytical frameworks to real-world scenarios, evaluating competing methodologies, and synthesizing original solutions to complex problems. Each module builds toward these objectives through carefully sequenced content and activities. Assessment strategies emphasize both knowledge retention and practical application, reflecting authentic professional contexts where ${topic} expertise proves valuable for career advancement and organizational success.`,
          
          `The structure of this course follows a logical progression from foundational elements to specialized applications. Initial sections establish common vocabulary and conceptual frameworks necessary for deeper exploration. Middle sections examine practical implementations across various contexts relevant to ${department}. Advanced sections investigate cutting-edge developments and emerging trends that shape future directions in the field. Throughout this progression, connections between theoretical understanding and practical implementation remain explicit and actionable.`,
          
          `Resources provided throughout this course include annotated readings, multimedia presentations, interactive simulations, case studies, and opportunities for collaborative learning. These diverse materials accommodate different learning preferences while reinforcing key concepts from multiple perspectives. Supplementary resources extend beyond required materials, offering pathways for those wishing to explore particular aspects of ${topic} in greater depth. The combination of core and supplementary materials creates a rich learning environment suitable for beginners and those with prior experience alike.`,
          
          `Engagement with course content extends beyond passive consumption of information. Active participation through discussions, problem-solving activities, reflective exercises, and practical projects deepens understanding and develops critical thinking skills essential for ${department} professionals. Collaborative opportunities mirror workplace scenarios where complex challenges require diverse perspectives and complementary expertise. Individual activities promote self-directed learning habits that support continued professional development beyond formal education, fostering lifelong learning mindset crucial for success in rapidly evolving fields.`
        ];
        
        return paragraphs.join('\n\n');
      }
      
      // Generate core concept notes about foundational ideas (at least 5 paragraphs)
      function generateCoreConceptNotes(topic, department) {
        const paragraphs = [
          `The foundational principles of ${topic} establish a conceptual framework essential for all subsequent learning in this field. These core concepts function as intellectual building blocks, providing structure and coherence to what might otherwise appear as disconnected information. Understanding these fundamental ideas enables practitioners in ${department} to approach novel situations with analytical tools that reveal underlying patterns and relationships. Mastery of these concepts distinguishes superficial familiarity from genuine comprehension, allowing professionals to adapt knowledge to changing circumstances rather than merely applying memorized procedures.`,
          
          `Theoretical models in ${topic} serve multiple functions within the discipline. They simplify complex phenomena to highlight essential relationships, generate testable predictions about behavior under specified conditions, organize empirical observations into coherent explanations, and guide the development of practical applications. The evolution of these models reflects ongoing dialogue between theoretical innovation and practical experience. Historical context reveals how current understanding emerged through successive refinements, with each generation of scholars addressing limitations in previous frameworks while preserving valuable insights that continue to inform contemporary practice.`,
          
          `Taxonomies and classification systems provide organizational structure to the diverse elements within ${topic}. These frameworks identify meaningful categories based on shared attributes, functional similarities, or developmental relationships. Well-constructed taxonomies balance comprehensiveness with parsimony, capturing important distinctions without creating unnecessary complexity. For ${department} practitioners, these classification systems facilitate communication, support systematic analysis, and highlight gaps in current knowledge. Understanding the rationale behind classification decisions reveals underlying assumptions about what constitutes meaningful differences within the field.`,
          
          `Causal mechanisms explain how and why particular outcomes occur within systems relevant to ${topic}. These explanations identify necessary and sufficient conditions for specific effects, describe processes through which influences propagate, and account for variations in outcomes across different contexts. Mechanistic understanding moves beyond correlation to establish logical connections between actions and consequences. This knowledge enables ${department} professionals to design effective interventions, anticipate potential complications, and diagnose unexpected results. Sophisticated causal models incorporate feedback loops, threshold effects, and contextual moderators that capture real-world complexity.`,
          
          `Methodological approaches within ${topic} establish disciplined procedures for investigation, analysis, and validation. These approaches encompass qualitative and quantitative techniques, each with distinct strengths and limitations. Rigorous methodology ensures reliability and validity, allowing findings to build upon one another across multiple studies and applications. For ${department} practitioners, methodological expertise enables critical evaluation of evidence, appropriate selection of analytical techniques, and confident interpretation of results. Understanding methodological assumptions reveals boundary conditions that limit generalizability and identify circumstances requiring modified approaches.`,
          
          `Ethical frameworks provide normative guidance for decisions within ${topic}, especially when technical capabilities outpace societal consensus about appropriate applications. These frameworks articulate values, principles, and standards that should govern professional practice in ${department}. Ethical considerations include responsibilities to various stakeholders, potential consequences of actions across different timeframes, and tensions between competing values such as innovation and safety. Developing ethical sensitivity alongside technical expertise prepares professionals to navigate complex decisions where technical feasibility must be balanced against broader societal implications and moral obligations.`
        ];
        
        return paragraphs.join('\n\n');
      }
      
      // Generate practical application notes about real-world uses (at least 5 paragraphs)
      function generatePracticalApplicationNotes(topic, department) {
        const paragraphs = [
          `Practical applications of ${topic} transform theoretical knowledge into actionable solutions for real-world challenges faced by ${department} professionals. Implementation strategies bridge the gap between conceptual understanding and tangible outcomes, requiring attention to contextual factors that influence effectiveness. Case studies demonstrate successful applications across diverse settings, highlighting adaptations necessary for different environments. These examples illustrate how principles maintain coherence while implementation details flex to accommodate specific constraints and opportunities. Learning from both successes and failures accelerates professional development beyond what theory alone can provide.`,
          
          `Workflow optimization applies ${topic} principles to enhance efficiency and effectiveness in ${department} operations. Systematic analysis identifies bottlenecks, redundancies, and opportunities for improvement within existing processes. Intervention strategies include reconfiguring sequential steps, redistributing responsibilities, implementing technological supports, and establishing feedback mechanisms that enable continuous refinement. Measurement frameworks track performance indicators before and after changes, quantifying improvements while highlighting areas needing further attention. Balanced scorecards ensure that efficiency gains in one dimension do not create unintended consequences in others, maintaining holistic organizational health.`,
          
          `Decision support frameworks guide practitioners through complex choices where multiple factors must be considered simultaneously. These frameworks incorporate analytical tools from ${topic} that structure available information, clarify evaluation criteria, generate alternatives, assess potential outcomes, and manage uncertainty. For ${department} professionals, these approaches transform overwhelming complexity into manageable components without oversimplifying important nuances. Sensitivity analysis reveals which factors most significantly influence outcomes, directing attention to critical variables where additional information would most improve decision quality. Documentation of decision processes creates organizational memory that supports consistency and enables retrospective learning.`,
          
          `Quality assurance methodologies establish systematic approaches to maintaining standards across implementations of ${topic} in ${department} contexts. These methodologies encompass preventive measures that reduce error likelihood, detection mechanisms that identify issues promptly, correction procedures that address problems effectively, and verification processes that confirm resolution. Statistical quality control techniques distinguish random variation from systematic problems requiring intervention. Documentation requirements create transparency and accountability while supporting process improvement through trend analysis. Maturity models provide roadmaps for organizations seeking to advance from basic compliance to continuous innovation and excellence.`,
          
          `Stakeholder engagement strategies recognize that successful implementation of ${topic} in ${department} settings requires addressing diverse perspectives and priorities. These strategies include communication approaches tailored to different audiences, participation structures that incorporate relevant voices in appropriate ways, expectation management techniques that align perceptions with realities, and conflict resolution mechanisms that transform disagreements into constructive dialogue. Stakeholder mapping identifies individuals and groups affected by initiatives, assessing their influence and interest to guide engagement priorities. Feedback channels ensure implementation remains responsive to emerging concerns and changing circumstances throughout project lifecycles.`,
          
          `Technology integration considerations address how digital tools can enhance ${topic} applications in ${department} environments. Selection criteria balance functionality, usability, interoperability, scalability, security, and cost factors relevant to specific contexts. Implementation planning encompasses infrastructure requirements, data migration pathways, training needs, support structures, and change management approaches. Adoption strategies recognize that technical capability alone does not ensure effective utilization, requiring attention to workflow integration, perceived benefits, ease of use, and organizational culture. Evaluation frameworks assess both technical performance and human factors that determine real-world effectiveness and user satisfaction.`
        ];
        
        return paragraphs.join('\n\n');
      }
      
      // Generate advanced technique notes about modern methods and technologies (at least 5 paragraphs)
      function generateAdvancedTechniqueNotes(topic, department) {
        const paragraphs = [
          `Advanced analytical techniques extend the capabilities of ${department} professionals working with ${topic} beyond what conventional approaches can achieve. These sophisticated methodologies enable practitioners to extract insights from complex datasets, model multidimensional relationships, simulate dynamic systems, and predict outcomes under varying conditions. Computational approaches overcome cognitive limitations that constrain manual analysis, revealing patterns that might otherwise remain invisible. Mathematical formalisms provide precise language for describing relationships, while algorithmic implementations transform abstract concepts into practical tools. Mastering these techniques requires both theoretical understanding and practical experience applying them to realistic scenarios.`,
          
          `Specialized instrumentation and equipment expand the observable domain within ${topic}, allowing ${department} practitioners to measure phenomena previously inaccessible to direct examination. These technological advances include enhanced sensitivity that detects subtle signals, improved specificity that distinguishes closely related elements, increased temporal resolution that captures rapid changes, and extended spatial reach that examines remote or microscopic targets. Calibration protocols ensure measurement accuracy across different contexts and timeframes. Data integration frameworks combine information from multiple instruments to create comprehensive understanding beyond what any single device could provide. Interpretation guidelines help practitioners distinguish meaningful signals from artifacts or noise inherent in measurement processes.`,
          
          `Visualization methodologies transform abstract data into perceptible representations that leverage human visual processing capabilities. These approaches include static displays that highlight relationships within complex datasets, interactive systems that enable exploration across multiple dimensions, and animated sequences that reveal temporal patterns or causal chains. For ${department} professionals working with ${topic}, effective visualizations reduce cognitive load, facilitate pattern recognition, support comparative analysis, and enhance communication with diverse audiences. Design principles balance information density with clarity, ensuring visualizations reveal rather than obscure significant insights. Customization options accommodate different analytical needs and presentation contexts while maintaining scientific rigor.`,
          
          `Computational modeling and simulation create virtual environments where ${topic} principles can be explored under controlled conditions. These approaches enable ${department} practitioners to examine scenarios too costly, dangerous, or time-consuming for physical implementation. Parameter manipulation reveals system sensitivity to different variables, while stochastic elements capture inherent uncertainty in real-world processes. Validation protocols compare model predictions against empirical observations, calibrating simulations to reflect actual behavior. Hybrid approaches combine mechanistic understanding with data-driven techniques, leveraging theoretical knowledge while remaining responsive to empirical realities. Ensemble methods integrate multiple models to overcome limitations inherent in any single approach, improving prediction accuracy and reliability.`,
          
          `Knowledge management systems preserve and organize insights generated through application of ${topic} in ${department} contexts. These systems include taxonomies that structure information logically, search capabilities that retrieve relevant content efficiently, version control mechanisms that track changes over time, and access controls that balance security with availability. Annotation features enable practitioners to add context, interpretation, and connections that enhance raw information. Collaborative functions support knowledge co-creation across distributed teams, while integration with workflow tools embeds knowledge resources within daily practice. Analytics reveal usage patterns that guide continuous improvement of both content and delivery mechanisms, ensuring systems evolve to meet changing user needs.`,
          
          `Interdisciplinary approaches combine methodologies from ${topic} with techniques from adjacent fields, creating synergies that address complex challenges facing ${department} practitioners. These integrative frameworks transcend traditional boundaries, applying concepts and tools from diverse disciplines to illuminate problems from multiple perspectives. Collaborative structures bring together specialists with complementary expertise, establishing common language and shared objectives that enable productive exchange. Methodological triangulation applies different analytical approaches to the same phenomenon, increasing confidence when convergent results emerge while prompting deeper investigation when divergent findings appear. Theoretical integration develops new conceptual frameworks that coherently incorporate insights from previously separate traditions, advancing knowledge frontiers.`
        ];
        
        return paragraphs.join('\n\n');
      }
      
      // Generate projects and exercises notes with questions (at least 5 paragraphs)
      function generateProjectsAndExercisesNotes(topic, department) {
        const paragraphs = [
          `Foundational Knowledge Assessment: How would you define the core principles of ${topic} as they apply specifically to ${department} contexts? Identify and explain three fundamental concepts that provide the theoretical foundation for this field. Compare and contrast competing frameworks that have shaped understanding of ${topic}, noting their respective strengths and limitations. Trace the historical development of a key idea within this domain, highlighting how it has evolved in response to new evidence and changing contexts. Construct a concept map illustrating relationships between major elements within ${topic}, with particular attention to hierarchical structures and reciprocal influences that demonstrate interconnectedness.`,
          
          `Critical Analysis Exercises: Evaluate a recent development in ${topic} regarding its implications for ${department} practice. What assumptions underlie current approaches to this subject, and how might challenging these assumptions lead to alternative perspectives? Analyze a case study where application of ${topic} principles produced unexpected outcomes, identifying factors that contributed to the discrepancy between anticipated and actual results. Compare methodological approaches used to investigate questions within this field, assessing their respective advantages for different types of inquiry. Critique a published study related to ${topic}, addressing both technical soundness and practical relevance for ${department} professionals working in contemporary settings.`,
          
          `Applied Problem-Solving Scenarios: Design a solution to a specific challenge in ${department} using principles derived from ${topic}. Your response should include problem analysis, consideration of alternative approaches, detailed implementation strategy, anticipated obstacles, and evaluation criteria. Develop a decision-making framework that ${department} practitioners could apply when facing situations characterized by incomplete information, competing priorities, and time constraints. Create a troubleshooting guide for addressing common difficulties encountered when implementing ${topic} concepts in practical settings. Propose modifications to existing protocols that would enhance their effectiveness across diverse contexts within ${department}, considering resource limitations and organizational constraints.`,
          
          `Integration and Synthesis Projects: Develop a proposal for investigating an unresolved question related to ${topic} that has significant implications for ${department}. Your proposal should include research questions, methodological approach, required resources, timeline, and potential applications of findings. Create a training module that would prepare novice practitioners to apply ${topic} principles effectively in ${department} settings. Design an assessment instrument that would validly measure competence in applying key concepts from this course to realistic scenarios. Construct a framework for evaluating ethical dimensions of decisions related to ${topic} implementation in ${department} contexts, considering stakeholder perspectives and long-term consequences of professional choices.`,
          
          `Reflective Practice Assignments: Document your evolving understanding of ${topic} throughout this course, noting specific instances where your perspective shifted in response to new information or experiences. How might you apply concepts from this course to address a challenge you have encountered or anticipate encountering in your professional practice? What aspects of ${topic} do you find most challenging to implement in ${department} contexts, and what strategies might help overcome these difficulties? Identify areas where further development of ${topic} would most benefit ${department} practice, explaining the current limitations and potential pathways for advancement. How would you explain the value of ${topic} expertise to stakeholders who may not share your technical background but whose support is essential for successful implementation?`,
          
          `Collaborative Learning Activities: Working with colleagues, develop a case study that illustrates application of ${topic} principles to a complex challenge in ${department}. Your case should include background information, key decision points, implementation details, outcomes, and discussion questions that promote critical analysis. Design a peer review protocol that ${department} practitioners could use to provide constructive feedback on implementation of ${topic} concepts. Create a debate format addressing a controversial aspect of ${topic} as applied in ${department}, with structured positions, evidence requirements, and evaluation criteria. Develop a simulation exercise that allows participants to experience consequences of different approaches to a situation requiring application of ${topic} principles, incorporating realistic constraints and unexpected complications that mirror professional practice.`
        ];
        
        return paragraphs.join('\n\n');
      }
      
      // Generate default notes for other sections
      function generateDefaultNotes(sectionTitle, topic, department) {
        const paragraphs = [
          `This section on ${sectionTitle} explores important aspects of ${topic} relevant to ${department} practitioners. The material builds upon foundational concepts while introducing specialized knowledge applicable to particular contexts and challenges. Understanding these elements enhances professional capability and prepares learners for advanced applications in the field. Connections between theoretical principles and practical implementation remain central throughout this discussion, emphasizing how abstract ideas translate into concrete actions and decisions that drive meaningful outcomes.`,
          
          `Key frameworks within ${sectionTitle} provide structured approaches to analyzing situations commonly encountered in ${department} settings. These analytical tools help practitioners identify relevant factors, understand relationships between variables, anticipate potential outcomes, and develop appropriate responses. Examples illustrate how these frameworks apply across different scenarios, demonstrating their flexibility and highlighting necessary adaptations for specific circumstances. Limitations and boundary conditions clarify when alternative approaches might prove more effective, ensuring practitioners select optimal strategies for particular contexts.`,
          
          `Methodological considerations for ${sectionTitle} address procedural aspects of applying ${topic} principles in ${department} contexts. Step-by-step processes guide implementation while emphasizing decision points where professional judgment becomes particularly important. Quality assurance mechanisms help maintain standards across applications, ensuring consistency without sacrificing necessary customization. Documentation requirements support both accountability and knowledge transfer, creating resources that benefit the broader professional community and facilitate organizational learning over time.`,
          
          `Case studies within ${sectionTitle} demonstrate real-world applications of ${topic} in ${department} environments. These examples highlight successful implementations while also examining challenges encountered and strategies for overcoming obstacles. Analysis identifies factors that contributed to outcomes, distinguishing between context-specific elements and generalizable principles. Lessons learned from these cases inform future practice, accelerating professional development through shared experience rather than requiring each practitioner to discover insights independently through trial and error.`,
          
          `Future directions for ${sectionTitle} point toward emerging developments likely to influence how ${topic} is understood and applied within ${department}. Technological innovations, evolving methodologies, new theoretical insights, and changing contextual factors all shape the evolution of professional practice. Awareness of these trends helps practitioners remain current in their field, anticipating changes rather than merely reacting to them. Continuous learning strategies support ongoing professional development as the discipline advances, ensuring practitioners maintain relevance and effectiveness throughout their careers.`
        ];
        
        return paragraphs.join('\n\n');
      }
    });
  } else {
    // Handle case where content is not in expected format
    doc.setFontSize(12);
    doc.setFont('times', 'normal');
    doc.text('No structured content available for this course.', margin, yPosition);
  }
  
  // Add footer with page numbers
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, 290, { align: 'center' });
  }
  
  return doc.output('blob');
};

/**
 * Downloads a course as PDF
 * Works in both online and offline mode
 * @param {Object} course - The course object
 * @returns {Promise<boolean>} - True if download was successful
 */
export const downloadCoursePDF = (course) => {
  try {
    // Generate PDF regardless of online/offline status
    // jsPDF works entirely client-side so this will work offline
    const pdfBlob = generateCoursePDF(course);
    const url = URL.createObjectURL(pdfBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${course.title.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Failed to generate PDF. Please try again.');
    return false;
  }
};