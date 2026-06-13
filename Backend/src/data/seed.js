const dotenv = require('dotenv');

const connectDB = require('../config/db');
const Application = require('../models/Application');
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Job = require('../models/Job');
const Submission = require('../models/Submission');
const User = require('../models/User');

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    Application.deleteMany({}),
    Submission.deleteMany({}),
    Assignment.deleteMany({}),
    Course.deleteMany({}),
    Job.deleteMany({}),
    User.deleteMany({})
  ]);

  const [admin, trainer, student] = await User.create([
    {
      name: 'Aisha Raman',
      email: 'admin@smartlearn.dev',
      password: 'password123',
      role: 'admin',
      avatarColor: '#2563eb',
      bio: 'Placement coordinator and platform administrator.'
    },
    {
      name: 'Rahul Menon',
      email: 'trainer@smartlearn.dev',
      password: 'password123',
      role: 'trainer',
      avatarColor: '#0f766e',
      skills: ['React', 'Node.js', 'MongoDB'],
      bio: 'Full-stack mentor focused on project-based learning.'
    },
    {
      name: 'Meera Iyer',
      email: 'student@smartlearn.dev',
      password: 'password123',
      role: 'student',
      avatarColor: '#c2410c',
      skills: ['JavaScript', 'HTML', 'CSS'],
      instituteId: 'STU-2026-014'
    }
  ]);

  const courses = await Course.create([
    {
      title: 'MERN Stack Career Track',
      category: 'Full Stack Development',
      level: 'Intermediate',
      description:
        'Build production-ready applications with React, Express, MongoDB, authentication, dashboards, and deployment workflows.',
      durationWeeks: 12,
      trainer: trainer._id,
      enrolledStudents: [student._id],
      modules: [
        { title: 'React foundations and routing', contentType: 'video', estimatedHours: 6 },
        { title: 'REST API design with Express', contentType: 'project', estimatedHours: 8 },
        { title: 'MongoDB modelling', contentType: 'article', estimatedHours: 5 }
      ],
      outcomes: ['Build reusable React components', 'Secure APIs with JWT', 'Deploy a MERN project'],
      tags: ['React', 'Node', 'MongoDB'],
      accent: '#0f766e'
    },
    {
      title: 'Interview Readiness Sprint',
      category: 'Placement Preparation',
      level: 'Beginner',
      description:
        'Practice aptitude, coding rounds, communication, resume reviews, and mock HR interviews with trainer feedback.',
      durationWeeks: 4,
      trainer: trainer._id,
      modules: [
        { title: 'Resume and portfolio clinic', contentType: 'live', estimatedHours: 3 },
        { title: 'Coding round drills', contentType: 'project', estimatedHours: 5 }
      ],
      outcomes: ['Improve interview confidence', 'Prepare application materials'],
      tags: ['Career', 'Interview'],
      accent: '#7c3aed'
    }
  ]);

  const assignment = await Assignment.create({
    title: 'Build a role-based dashboard',
    course: courses[0]._id,
    trainer: trainer._id,
    instructions:
      'Create a dashboard page with role-specific widgets, protected routes, and clean responsive cards.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxScore: 100
  });

  await Submission.create({
    assignment: assignment._id,
    student: student._id,
    answerText: 'Submitted GitHub link with dashboard implementation and screenshots.',
    score: 86,
    feedback: 'Strong layout and clean code. Improve empty state handling.',
    status: 'evaluated',
    evaluatedAt: new Date()
  });

  const job = await Job.create({
    title: 'Junior MERN Developer',
    company: 'NovaTech Labs',
    location: 'Hyderabad',
    type: 'Full-time',
    salary: '4.5 LPA - 6 LPA',
    skills: ['React', 'Node.js', 'MongoDB'],
    description:
      'Join a product team building dashboards, APIs, and internal workflow tools for enterprise customers.',
    eligibility: 'Students with completed MERN projects and strong JavaScript fundamentals.',
    deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    postedBy: admin._id
  });

  await Application.create({
    job: job._id,
    student: student._id,
    coverLetter: 'I have completed MERN projects and would like to contribute to product dashboards.',
    status: 'shortlisted'
  });

  console.log('Seed complete.');
  console.log('Demo logins:');
  console.log('admin@smartlearn.dev / password123');
  console.log('trainer@smartlearn.dev / password123');
  console.log('student@smartlearn.dev / password123');
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
