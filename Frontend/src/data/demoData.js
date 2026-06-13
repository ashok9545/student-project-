export const demoUsers = [
  {
    id: 'admin-demo',
    name: 'Aisha Raman',
    email: 'admin@smartlearn.dev',
    password: 'password123',
    role: 'admin',
    instituteId: 'ADM-001',
    skills: ['Placement strategy', 'Analytics'],
    avatarColor: '#2563eb'
  },
  {
    id: 'trainer-demo',
    name: 'Rahul Menon',
    email: 'trainer@smartlearn.dev',
    password: 'password123',
    role: 'trainer',
    instituteId: 'TRN-118',
    skills: ['React', 'Node.js', 'MongoDB'],
    avatarColor: '#0f766e'
  },
  {
    id: 'student-demo',
    name: 'Meera Iyer',
    email: 'student@smartlearn.dev',
    password: 'password123',
    role: 'student',
    instituteId: 'STU-2026-014',
    skills: ['JavaScript', 'HTML', 'CSS'],
    avatarColor: '#c2410c'
  }
];

export const roleCopy = {
  admin: {
    title: 'Admin Command Center',
    intro: 'Monitor learning, users, and placement activity from one calm operations view.'
  },
  trainer: {
    title: 'Trainer Studio',
    intro: 'Manage courses, assignments, evaluations, and student progress with less friction.'
  },
  student: {
    title: 'Student Learning Hub',
    intro: 'Track courses, submit work, and move from training to placement-ready applications.'
  }
};

export const demoCourses = [
  {
    id: 'course-mern',
    title: 'MERN Stack Career Track',
    category: 'Full Stack Development',
    level: 'Intermediate',
    description:
      'Build production-ready applications with React, Express, MongoDB, authentication, dashboards, and deployment workflows.',
    durationWeeks: 12,
    trainerId: 'trainer-demo',
    trainerName: 'Rahul Menon',
    modules: 9,
    enrolledStudents: ['student-demo'],
    progress: { 'student-demo': 72 },
    outcomes: ['Reusable components', 'JWT-secured APIs', 'MongoDB schemas'],
    tags: ['React', 'Node', 'MongoDB'],
    accent: '#0f766e'
  },
  {
    id: 'course-interview',
    title: 'Interview Readiness Sprint',
    category: 'Placement Preparation',
    level: 'Beginner',
    description:
      'Practice aptitude, coding rounds, communication, resume reviews, and mock HR interviews with trainer feedback.',
    durationWeeks: 4,
    trainerId: 'trainer-demo',
    trainerName: 'Rahul Menon',
    modules: 5,
    enrolledStudents: [],
    progress: {},
    outcomes: ['Resume polish', 'Mock interviews', 'Coding drills'],
    tags: ['Career', 'Interview'],
    accent: '#7c3aed'
  },
  {
    id: 'course-data',
    title: 'Data Analytics Essentials',
    category: 'Analytics',
    level: 'Beginner',
    description:
      'Learn spreadsheet modelling, SQL foundations, dashboard thinking, and data storytelling for analyst roles.',
    durationWeeks: 6,
    trainerId: 'trainer-demo',
    trainerName: 'Rahul Menon',
    modules: 7,
    enrolledStudents: ['student-demo'],
    progress: { 'student-demo': 48 },
    outcomes: ['SQL basics', 'Dashboard metrics', 'Presentation stories'],
    tags: ['SQL', 'Excel', 'BI'],
    accent: '#e85d4f'
  }
];

export const demoAssignments = [
  {
    id: 'assignment-dashboard',
    title: 'Build a role-based dashboard',
    courseId: 'course-mern',
    trainerId: 'trainer-demo',
    dueDate: '2026-06-18',
    maxScore: 100,
    instructions:
      'Create a dashboard page with role-specific widgets, protected routes, and clean responsive cards.',
    status: 'open'
  },
  {
    id: 'assignment-api',
    title: 'Design REST APIs for enrollment',
    courseId: 'course-mern',
    trainerId: 'trainer-demo',
    dueDate: '2026-06-24',
    maxScore: 80,
    instructions:
      'Create Express routes for course creation, enrollment, and progress updates with validation.',
    status: 'open'
  },
  {
    id: 'assignment-resume',
    title: 'Placement resume review',
    courseId: 'course-interview',
    trainerId: 'trainer-demo',
    dueDate: '2026-06-15',
    maxScore: 50,
    instructions: 'Submit a one-page resume aligned to a junior developer or analyst role.',
    status: 'open'
  }
];

export const demoSubmissions = [
  {
    id: 'submission-dashboard',
    assignmentId: 'assignment-dashboard',
    studentId: 'student-demo',
    answerText: 'GitHub link submitted with dashboard implementation and screenshots.',
    score: 86,
    feedback: 'Strong layout and clean code. Improve empty state handling.',
    status: 'evaluated',
    submittedAt: '2026-06-09'
  }
];

export const demoJobs = [
  {
    id: 'job-mern',
    title: 'Junior MERN Developer',
    company: 'NovaTech Labs',
    location: 'Hyderabad',
    type: 'Full-time',
    salary: '4.5 LPA - 6 LPA',
    skills: ['React', 'Node.js', 'MongoDB'],
    description:
      'Join a product team building dashboards, APIs, and internal workflow tools for enterprise customers.',
    eligibility: 'Completed MERN projects and strong JavaScript fundamentals.',
    deadline: '2026-07-01',
    status: 'open'
  },
  {
    id: 'job-frontend',
    title: 'Frontend Intern',
    company: 'PixelForge Studio',
    location: 'Remote',
    type: 'Internship',
    salary: '18K stipend',
    skills: ['React', 'CSS', 'Figma'],
    description:
      'Create polished interfaces for education products with accessibility and responsive design in mind.',
    eligibility: 'Portfolio with at least two responsive React screens.',
    deadline: '2026-06-22',
    status: 'open'
  },
  {
    id: 'job-analyst',
    title: 'Data Analyst Trainee',
    company: 'InsightWorks',
    location: 'Bengaluru',
    type: 'Full-time',
    salary: '3.8 LPA - 5 LPA',
    skills: ['SQL', 'Excel', 'Dashboarding'],
    description:
      'Work with business teams to build dashboards, clean data, and present weekly operating insights.',
    eligibility: 'SQL basics, spreadsheet confidence, and clear communication.',
    deadline: '2026-07-08',
    status: 'open'
  }
];

export const demoApplications = [
  {
    id: 'application-mern',
    jobId: 'job-mern',
    studentId: 'student-demo',
    coverLetter: 'I have completed MERN projects and would like to contribute to product dashboards.',
    status: 'shortlisted',
    appliedAt: '2026-06-08'
  }
];
