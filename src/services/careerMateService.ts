import { CareerModuleTopic, PracticeQuestion, ResumeTip } from '../types/careerMate';

// Check if an AI backend/API key is configured
// Note: In production, API calls should go through your secure backend proxy
const AI_API_CONFIGURED = false;

export interface CareerAssistantStatus {
  isAiConnected: boolean;
  engineName: string;
  description: string;
}

export function getCareerAssistantStatus(): CareerAssistantStatus {
  return {
    isAiConnected: AI_API_CONFIGURED,
    engineName: AI_API_CONFIGURED ? 'Gemini AI Assistant' : 'Campus Knowledge Engine',
    description: AI_API_CONFIGURED
      ? 'Connected to Live AI Placement Model'
      : 'Using Curated Campus Placement Knowledge Base (Connect an AI key in settings to enable live LLM)',
  };
}

/**
 * Curated practice questions categorized by subject
 */
export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'pq-1',
    topic: 'DSA',
    difficulty: 'Medium',
    question: 'How do you detect and remove a cycle in a singly linked list?',
    answerHint: "Floyd's Cycle-Finding Algorithm (Slow and Fast pointers).",
    sampleAnswer:
      "Use two pointers (slow and fast). Move slow by 1 step and fast by 2 steps. If they meet at node M, a cycle exists. To find the start of the loop: reset slow to the head and move both slow and fast 1 step at a time until they meet again at node S. Then traverse to find the node pointing to S and set its next to null.",
  },
  {
    id: 'pq-2',
    topic: 'DSA',
    difficulty: 'Medium',
    question: 'What is the difference between BFS and DFS in graph traversal, and when do you use each?',
    answerHint: 'BFS uses a Queue (shortest path in unweighted graphs); DFS uses a Stack/recursion (connected components, topological sort).',
    sampleAnswer:
      'BFS explores level-by-level using a Queue and guarantees the shortest path in unweighted graphs. DFS explores deep along each branch using recursion or a Stack, optimal for cycle detection, topological sorting, and maze/backtracking problems.',
  },
  {
    id: 'pq-3',
    topic: 'DBMS/SQL',
    difficulty: 'Easy',
    question: 'What is the difference between WHERE and HAVING clauses in SQL?',
    answerHint: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups.',
    sampleAnswer:
      'WHERE is applied to individual rows before any GROUP BY operations take place. It cannot use aggregate functions like COUNT() or AVG(). HAVING is applied after grouping and can filter on aggregate function results (e.g. HAVING COUNT(order_id) > 5).',
  },
  {
    id: 'pq-4',
    topic: 'DBMS/SQL',
    difficulty: 'Medium',
    question: 'Explain ACID properties in Database Management Systems.',
    answerHint: 'Atomicity, Consistency, Isolation, Durability.',
    sampleAnswer:
      'Atomicity ensures all operations succeed or all rollback (all-or-nothing). Consistency ensures data remains valid according to constraints. Isolation ensures concurrent transactions do not interfere with each other. Durability guarantees committed data survives system crashes.',
  },
  {
    id: 'pq-5',
    topic: 'OS & Networks',
    difficulty: 'Medium',
    question: 'What happens under the hood when you type https://google.com in your browser?',
    answerHint: 'DNS lookup -> TCP handshake -> TLS handshake -> HTTP GET -> Server Response -> DOM Rendering.',
    sampleAnswer:
      '1. Browser checks cache (DNS cache). 2. Resolves IP via DNS query. 3. Establishes TCP 3-way handshake (SYN, SYN-ACK, ACK). 4. Performs TLS/SSL handshake for HTTPS security. 5. Sends HTTP GET request. 6. Server responds with HTML/CSS/JS. 7. Browser engine parses DOM, CSSOM, and renders page.',
  },
  {
    id: 'pq-6',
    topic: 'HR & Behavioral',
    difficulty: 'Medium',
    question: 'Tell me about a time you handled a conflict or disagreement in a college team project.',
    answerHint: 'Use the STAR method: Situation, Task, Action, Result. Focus on active listening and outcome.',
    sampleAnswer:
      'Situation: During our final semester project, our 4-person team disagreed on using Firebase vs PostgreSQL. Task: We were falling behind deadline. Action: I proposed listing the pros and cons objectively against our 3-week timeline and MVP features. We agreed Firebase would cut dev time in half. Result: We delivered 4 days early and scored top grade in our department.',
  },
  {
    id: 'pq-7',
    topic: 'HR & Behavioral',
    difficulty: 'Easy',
    question: 'Why should we hire you over other candidates from your college?',
    answerHint: 'Highlight your consistency, project execution, willingness to learn, and specific alignment with the company.',
    sampleAnswer:
      'Beyond my strong foundation in computer science and problem solving, I bring hands-on project building experience. When I face unknown technologies, I learn rapidly and build working solutions. I am committed to contributing from day one while continuously leveling up my technical skills.',
  },
];

/**
 * Curated resume tips
 */
export const RESUME_TIPS: ResumeTip[] = [
  {
    title: 'Use the Google X-Y-Z Formula',
    description: 'Format bullet points as: "Accomplished [X], as measured by [Y], by doing [Z]".',
    example: 'Reduced API response latency by 35% (Y) on the campus food ordering system (X) by implementing Redis caching and indexing MongoDB queries (Z).',
    icon: 'document-text',
  },
  {
    title: 'Cut Generic Buzzwords',
    description: 'Replace "hardworking team player" with concrete evidence of leadership and collaboration.',
    example: 'Led a 4-person engineering team to win 2nd place among 120 teams in Smart Campus Hackathon 2025.',
    icon: 'checkmark-circle',
  },
  {
    title: 'Include Live GitHub & Demo Links',
    description: 'Recruiters spend 6 seconds on a resume. Clickable links prove you write real code.',
    example: 'Provide live Vercel/Expo links and clean GitHub README with architecture diagrams.',
    icon: 'link',
  },
  {
    title: 'Tailor Skills to Job Descriptions',
    description: 'Place your top 6-8 core technical skills first rather than listing 30 tools you barely used once.',
    example: 'Languages: TypeScript, Python, Java | Frameworks: React Native, Express.js | Tools: Git, Docker, Firebase.',
    icon: 'sparkles',
  },
];

/**
 * Core Assistant Response Generator
 * Provides an extensible integration point for LLM API backends.
 */
export async function getCareerMateResponse(
  userQuery: string,
  category: CareerModuleTopic
): Promise<{ text: string; suggestions?: string[] }> {
  // If an external AI endpoint is wired up in the future, invoke it here:
  if (AI_API_CONFIGURED) {
    /*
     * Example future integration point:
     * const response = await fetch('YOUR_SECURE_BACKEND/api/careermate', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify({ query: userQuery, category })
     * });
     * return await response.json();
     */
  }

  // Curated intelligent knowledge response engine
  const q = userQuery.toLowerCase();

  // 1. Resume Review & Bullets
  if (q.includes('resume') || category === 'resume') {
    if (q.includes('bullet') || q.includes('point') || q.includes('formula')) {
      return {
        text: `Here is the best framework for college resume bullets (Google X-Y-Z formula):\n\n❌ Weak: "Worked on an e-commerce website using React."\n\n✅ Strong: "Engineered responsive e-commerce web platform serving 500+ student users, reducing cart checkout abandonment by 20% through Stripe SDK integration."\n\nKey rules:\n1. Start with strong action verbs (Architected, Engineered, Implemented, Streamlined).\n2. Quantify results (% improvement, users impacted, lines of code, speedup).\n3. State the exact technologies used.`,
        suggestions: [
          'Give me 5 strong action verbs for resumes',
          'Review my project description',
          'What sections should a fresher resume have?',
        ],
      };
    }
    return {
      text: `MAMU's Top Fresher Resume Checklist:\n\n1. Single Page Only: Never submit a 2-page resume as a college student.\n2. Clean 1-Column Layout: Applicant Tracking Systems (ATS) read single-column formats best.\n3. Section Order: Education (with USN & GPA) → Technical Skills → Featured Projects → Internships/Experience → Achievements.\n4. Project Depth: Each project must have 2-3 bullets highlighting problem, tech stack, and impact.\n5. Links: Hyperlink your GitHub profile, LinkedIn, and live project demos.`,
      suggestions: [
        'How do I write resume bullets?',
        'How to explain gap or low CGPA?',
        'Ask me a technical interview question',
      ],
    };
  }

  // 2. Technical Interview Questions
  if (q.includes('technical') || q.includes('dsa') || q.includes('code') || category === 'technical') {
    return {
      text: `Here are the top 5 must-crack technical interview topics for campus recruitment:\n\n1. Array & Two Pointers: Sliding window, Kadane's algorithm, Trapping rain water.\n2. Trees & Graphs: Binary tree traversals (inorder/pre/post), BFS/DFS, Lowest Common Ancestor.\n3. Hashing & Strings: Longest substring without repeating characters, Group anagrams.\n4. SQL & Indexing: Joins (Inner, Left, Cross), 2nd highest salary query, Clustered vs Non-clustered index.\n5. OOPS Concepts: Polymorphism (overloading vs overriding), Encapsulation vs Abstraction with real-world examples.`,
      suggestions: [
        'Give me a tricky SQL interview question',
        'Explain OOPS concepts simply',
        'How do I prepare for 45-min coding rounds?',
      ],
    };
  }

  // 3. HR & Behavioral Interview
  if (q.includes('hr') || q.includes('behavioral') || q.includes('weakness') || category === 'hr') {
    return {
      text: `Master the STAR method for campus HR rounds:\n\n• S (Situation): Set the scene and context in 2 sentences.\n• T (Task): What was your responsibility or the challenge?\n• A (Action): What specific actions did YOU take? (Use "I", not "we").\n• R (Result): What was the measurable positive outcome or lesson learned?\n\nSample HR questions to practice:\n1. "Tell me about yourself" (Elevator pitch: Background → Key Projects → Why this company).\n2. "What is your biggest weakness?" (Pick a genuine skill, show how you actively improve it).\n3. "Where do you see yourself in 3 years?" (Show passion for mastery, mentorship, and growing with the organization).`,
      suggestions: [
        'Give me a script for "Tell me about yourself"',
        'How to answer "Why our company?"',
        'What questions should I ask the interviewer?',
      ],
    };
  }

  // 4. Subjects & Core CS
  if (q.includes('subject') || q.includes('os') || q.includes('dbms') || category === 'subjects') {
    return {
      text: `Core CS Subject Breakdown for Campus Tests:\n\n• DBMS: Normalization (1NF to BCNF), Transactions & ACID, ER Modeling, Indexing B-trees.\n• Operating Systems: Process vs Thread, Deadlocks (4 conditions & Banker's algo), Virtual Memory & Paging, CPU Scheduling.\n• Computer Networks: OSI vs TCP/IP models, IPv4 vs IPv6, TCP vs UDP, Subnetting, HTTP vs HTTPS.\n• Software Engineering: Agile/Scrum fundamentals, Git branching models, SDLC phases.`,
      suggestions: [
        'Explain Deadlock conditions',
        'Difference between TCP and UDP',
        'What is BCNF in DBMS?',
      ],
    };
  }

  // 5. General Tips & Roadmap
  return {
    text: `MAMU Campus Placement Strategy (3-Step Formula):\n\nStep 1: Daily DSA (Solve 2 problems/day on LeetCode/GeeksForGeeks - 1 medium, 1 easy).\nStep 2: Polish 2 Star Projects (Deploy them live, write clear README, record 1-min demo video).\nStep 3: Mock Interviews (Pair up with college peers using SkillSwap to practice speaking your thoughts out loud).\n\nRemember: "Mamu hai na!" Stay consistent and keep coding!`,
    suggestions: [
      'Resume improvement suggestions',
      'Practice technical interview questions',
      'Practice HR interview questions',
      'Core CS subject refreshers',
    ],
  };
}
