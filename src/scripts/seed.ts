import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Profile } from '../models/Profile';
import { Project } from '../models/Project';
import { Skill } from '../models/Skill';
import { Experience } from '../models/Experience';

dotenv.config({ path: '.env.local' });
dotenv.config();

/**
 * Seeds the portfolio from Manikanta Dongala's resume.
 *
 * WARNING: running this script REPLACES all existing Projects, Skills and
 * Experiences, and upserts the single Profile. Run it manually with:
 *   npm run seed
 */
async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is not set. Add it to .env.local before running seed.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // ---- Profile (upserted, never duplicated) --------------------------------
  await Profile.findOneAndUpdate(
    {},
    {
      name: 'Manikanta Dongala',
      headline: 'Software Engineer | Full-Stack Developer',
      bio: 'Software Engineer with 2+ years of experience building and optimizing full-stack web applications, including Fintech platforms. Strong experience in Go, Python, Next.js, React.js, TypeScript, and MongoDB, with hands-on expertise in REST API development, authentication, RBAC, and database performance optimization. Improved MongoDB reporting query performance by 80% across 1M+ transaction records and contributed to reusable application architecture that reduced feature development time by 30%.',
      email: 'manikanta.d.dev@gmail.com',
      location: 'Ramachandrapuram, Andhra Pradesh, India',
      availabilityStatus: 'Available for new opportunities',
      avatarUrl: '',
      resumeUrl: '',
      avatarKey: '',
      resumeKey: '',
      socialLinks: {
        github: 'https://github.com/manikanta-dongala-nyros',
        linkedin: 'https://linkedin.com/in/manikanta-dongala-7324a5212',
        twitter: '',
        website: '',
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  console.log('Seeded Profile');

  // ---- Projects -------------------------------------------------------------
  // Old sample/manual projects are replaced with the resume projects.
  await Project.deleteMany({});
  await Project.insertMany([
    {
      title: 'Vishnu Sai Finance Corporation – Fintech Platform',
      slug: 'vishnu-sai-finance-corporation-fintech-platform',
      summary:
        'Fintech platform built with Next.js and Go Fiber v2. MongoDB reporting queries optimized by 80% across 1M+ transaction records.',
      description:
        'Designed and implemented a configuration-driven full-stack architecture using Next.js and Go Fiber v2, with generic TypeScript types, reusable frontend components and utilities, and modular backend APIs — reducing feature development time by 30%. Built secure REST APIs with middleware, request validation, centralized error handling, JWT authentication, and role-based access control (RBAC). Applied MongoDB data modeling and multi-document transactions for financial-record consistency, Go concurrency (goroutines) for parallel backend tasks, and SSR / Server Components / Client-side Rendering with React Hooks and Zustand state management, improving frontend page load and interaction performance by 40%. Supported deployment with Docker, Linux, and CI/CD pipelines, and drove implementation with Claude Code under hands-on architecture and code-quality review.',
      techStack: [
        'Next.js',
        'Go Fiber v2',
        'TypeScript',
        'MongoDB',
        'Zustand',
        'JWT Authentication',
        'RBAC',
        'Docker',
        'CI/CD',
        'Linux',
      ],
      category: 'Fintech',
      liveUrl: '',
      repoUrl: '',
      featured: true,
      published: true,
      order: 1,
    },
    {
      title: 'Storytime – Content Management System',
      slug: 'storytime-content-management-system',
      summary:
        'Content management system and administration panels built with React.js, Node.js, Express.js, and MongoDB.',
      description:
        'Developed full-stack application features and administration panels using React.js, Node.js, Express.js, and MongoDB, with Material UI components and Redux state management. Implemented REST API integrations, database operations, JWT authentication, and role-based authorization for content management workflows.',
      techStack: [
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'Material UI',
        'Redux',
        'JWT Authentication',
        'REST API',
      ],
      category: 'Content Management',
      liveUrl: '',
      repoUrl: '',
      featured: false,
      published: true,
      order: 2,
    },
    {
      title: 'SupportDesk – Customer Support and Ticketing Platform',
      slug: 'supportdesk-customer-support-and-ticketing-platform',
      summary:
        'Multi-role customer support and ticketing platform for customers, support agents, managers, and administrators.',
      description:
        'Designed a multi-role customer support platform supporting customer, support agent, manager, and administrator workflows. Developed REST APIs and relational database models for ticket creation, assignment, status tracking, comments, and team management, with JWT authentication, role-based access control, ticket activity tracking, and support analytics.',
      techStack: [
        'Python',
        'Flask',
        'React.js',
        'TypeScript',
        'PostgreSQL',
        'SQLAlchemy',
        'JWT Authentication',
        'RBAC',
      ],
      category: 'Customer Support',
      liveUrl: '',
      repoUrl: '',
      featured: false,
      published: true,
      order: 3,
    },
  ]);
  console.log('Seeded Projects');

  // ---- Skills (each skill names where it was used) --------------------------
  const VISHNU = 'Vishnu Sai Finance Corporation – Fintech Platform';
  const STORYTIME = 'Storytime – Content Management System';
  const SUPPORTDESK = 'SupportDesk – Customer Support and Ticketing Platform';
  const EASYSHIKSHA = 'EasyShiksha — Software Engineering Intern';
  const AI_WORKFLOWS = 'Nyros Futureworks — AI-assisted development workflows';

  const skills = [
    // Languages
    { name: 'Go', category: 'Languages', usedIn: VISHNU, order: 1 },
    { name: 'Python', category: 'Languages', usedIn: SUPPORTDESK, order: 2 },
    { name: 'TypeScript', category: 'Languages', usedIn: VISHNU, order: 3 },
    { name: 'JavaScript (ES6+)', category: 'Languages', usedIn: EASYSHIKSHA, order: 4 },

    // Frontend
    { name: 'React.js', category: 'Frontend', usedIn: STORYTIME, order: 5 },
    { name: 'Next.js', category: 'Frontend', usedIn: VISHNU, order: 6 },
    { name: 'React Hooks', category: 'Frontend', usedIn: VISHNU, order: 7 },
    { name: 'Server Components', category: 'Frontend', usedIn: VISHNU, order: 8 },
    { name: 'SSR', category: 'Frontend', usedIn: VISHNU, order: 9 },
    { name: 'Client-side Rendering', category: 'Frontend', usedIn: VISHNU, order: 10 },
    { name: 'Redux', category: 'Frontend', usedIn: STORYTIME, order: 11 },
    { name: 'Zustand', category: 'Frontend', usedIn: VISHNU, order: 12 },
    { name: 'Material UI', category: 'Frontend', usedIn: STORYTIME, order: 13 },
    { name: 'HTML5', category: 'Frontend', usedIn: EASYSHIKSHA, order: 14 },
    { name: 'CSS3', category: 'Frontend', usedIn: EASYSHIKSHA, order: 15 },

    // Backend
    { name: 'Go Fiber v2', category: 'Backend', usedIn: VISHNU, order: 16 },
    { name: 'Flask', category: 'Backend', usedIn: SUPPORTDESK, order: 17 },
    { name: 'Node.js', category: 'Backend', usedIn: STORYTIME, order: 18 },
    { name: 'Express.js', category: 'Backend', usedIn: STORYTIME, order: 19 },
    { name: 'REST API Design', category: 'Backend', usedIn: VISHNU, order: 20 },
    { name: 'Middleware', category: 'Backend', usedIn: VISHNU, order: 21 },
    { name: 'JWT Authentication', category: 'Backend', usedIn: VISHNU, order: 22 },
    { name: 'RBAC', category: 'Backend', usedIn: VISHNU, order: 23 },
    { name: 'Request Validation', category: 'Backend', usedIn: VISHNU, order: 24 },
    { name: 'Error Handling', category: 'Backend', usedIn: VISHNU, order: 25 },
    { name: 'Concurrency', category: 'Backend', usedIn: VISHNU, order: 26 },

    // Database
    { name: 'MongoDB', category: 'Database', usedIn: VISHNU, order: 27 },
    { name: 'PostgreSQL', category: 'Database', usedIn: SUPPORTDESK, order: 28 },
    { name: 'SQLAlchemy', category: 'Database', usedIn: SUPPORTDESK, order: 29 },
    { name: 'Aggregation Pipelines', category: 'Database', usedIn: VISHNU, order: 30 },
    { name: 'Indexing', category: 'Database', usedIn: VISHNU, order: 31 },
    { name: 'Transactions', category: 'Database', usedIn: VISHNU, order: 32 },
    { name: 'Query Optimization', category: 'Database', usedIn: VISHNU, order: 33 },
    { name: 'Data Modeling', category: 'Database', usedIn: VISHNU, order: 34 },

    // Tools & Engineering (+ testing, + AI tools)
    { name: 'Git', category: 'Tools', usedIn: VISHNU, order: 35 },
    { name: 'GitHub', category: 'Tools', usedIn: VISHNU, order: 36 },
    { name: 'Postman', category: 'Tools', usedIn: VISHNU, order: 37 },
    { name: 'VS Code', category: 'Tools', usedIn: VISHNU, order: 38 },
    { name: 'Debugging', category: 'Tools', usedIn: VISHNU, order: 39 },
    { name: 'Code Reviews', category: 'Tools', usedIn: VISHNU, order: 40 },
    { name: 'Git Workflows', category: 'Tools', usedIn: VISHNU, order: 41 },
    { name: 'Unit Testing', category: 'Tools', usedIn: VISHNU, order: 42 },
    { name: 'Integration Testing', category: 'Tools', usedIn: VISHNU, order: 43 },
    { name: 'API Testing', category: 'Tools', usedIn: VISHNU, order: 44 },
    { name: 'Claude Code', category: 'Tools', usedIn: VISHNU, order: 45 },
    { name: 'ChatGPT', category: 'Tools', usedIn: AI_WORKFLOWS, order: 46 },

    // DevOps / deployment exposure
    { name: 'Docker', category: 'DevOps', usedIn: VISHNU, order: 47 },
    { name: 'Linux', category: 'DevOps', usedIn: VISHNU, order: 48 },
    { name: 'CI/CD', category: 'DevOps', usedIn: VISHNU, order: 49 },
    { name: 'Application Deployment', category: 'DevOps', usedIn: VISHNU, order: 50 },
  ];

  await Skill.deleteMany({});
  await Skill.insertMany(skills);
  console.log('Seeded Skills');

  // ---- Experience & Education -------------------------------------------------
  await Experience.deleteMany({});
  await Experience.insertMany([
    {
      role: 'Software Engineer',
      company: 'Nyros Futureworks',
      location: 'Ganganapalle, India',
      startDate: 'May 2025',
      endDate: '',
      current: true,
      description:
        'Building and optimizing the Vishnu Sai Finance Corporation fintech platform — a configuration-driven full-stack architecture in Next.js and Go Fiber v2 backed by MongoDB.',
      highlights: [
        'Optimized MongoDB aggregation pipelines across 1M+ transaction records, reducing reporting query latency by 80% (4.5s to approximately 800ms) using indexing, projection, pagination, and pipeline restructuring.',
        'Designed and implemented a configuration-driven full-stack architecture using Next.js and Go, leveraging generic TypeScript types, reusable frontend components and utilities, and modular backend API development with separation of business logic, reducing feature development time by 30%.',
        'Developed secure REST APIs using Go Fiber v2, implementing middleware, request validation, centralized error handling, JWT authentication, and role-based access control (RBAC).',
        'Applied MongoDB data modeling and multi-document transactions to maintain consistency of financial records, and used Go concurrency (goroutines) for parallel backend tasks.',
        'Improved frontend page load and interaction performance by 40% using SSR, Server Components, and Client-side Rendering, along with React Hooks, API improvements, and Zustand state management.',
        'Drove feature development using a self-designed configuration-driven architecture, leveraging Claude Code to accelerate implementation while retaining control over architecture, technical decisions, and code quality through hands-on review and refinement.',
        'Performed unit, integration, and API testing (Postman), debugged issues, and participated in code reviews using Git and GitHub workflows in VS Code.',
        'Supported application deployment using Docker, Linux, and CI/CD pipelines.',
      ],
      type: 'work',
      order: 1,
    },
    {
      role: 'Software Engineer - Trainee',
      company: 'Nyros Futureworks',
      location: '',
      startDate: 'Nov 2024',
      endDate: 'Apr 2025',
      current: false,
      description:
        'Trainee engineer delivering full-stack features across the Storytime content management system and the SupportDesk customer support and ticketing platform.',
      highlights: [
        'Storytime – Content Management System: Developed full-stack application features and administration panels using React.js, Node.js, Express.js, and MongoDB, with Material UI components and Redux state management.',
        'Storytime – Content Management System: Implemented REST API integrations, database operations, JWT authentication, and role-based authorization for content management workflows.',
        'SupportDesk – Customer Support and Ticketing Platform (Python, Flask, React.js, TypeScript, PostgreSQL, SQLAlchemy): Designed a multi-role platform supporting customer, support agent, manager, and administrator workflows.',
        'SupportDesk: Developed REST APIs and relational database models for ticket creation, assignment, status tracking, comments, and team management.',
        'SupportDesk: Implemented JWT authentication, role-based access control, ticket activity tracking, and support analytics.',
      ],
      type: 'work',
      order: 2,
    },
    {
      role: 'Software Engineering Intern',
      company: 'EasyShiksha',
      location: 'Remote, India',
      startDate: 'May 2024',
      endDate: 'Jul 2024',
      current: false,
      description:
        'Converted Figma designs into responsive web interfaces using HTML5, CSS3, and JavaScript.',
      highlights: [
        'Converted 20+ Figma designs into responsive interfaces using HTML5, CSS3, and JavaScript.',
        'Improved page load efficiency by 25% through semantic HTML, CSS optimization, and cross-browser testing.',
      ],
      type: 'work',
      order: 3,
    },
    {
      role: 'B.Tech in Computer Science and Engineering',
      company: 'Aditya Engineering College',
      location: '',
      startDate: '2020',
      endDate: '2024',
      current: false,
      description: 'B.Tech in Computer Science and Engineering.',
      highlights: ['CGPA: 7.98/10'],
      type: 'education',
      order: 4,
    },
  ]);
  console.log('Seeded Experience');

  await mongoose.disconnect();
  console.log('Seed complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
