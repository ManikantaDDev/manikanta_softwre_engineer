import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Profile } from '../models/Profile';
import { Project } from '../models/Project';
import { Skill } from '../models/Skill';
import { Experience } from '../models/Experience';

dotenv.config({ path: '.env.local' });
dotenv.config();

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is not set. Add it to .env.local before running seed.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const existingProfile = await Profile.findOne();
  if (!existingProfile) {
    await Profile.create({
      name: 'Your Name',
      headline: 'Full-Stack Software Engineer & Product Builder',
      bio: 'I design and build fast, accessible web applications with TypeScript, Next.js, and MongoDB. Edit this profile anytime from the /admin dashboard.',
      email: 'hello@example.com',
      location: 'Remote / Your City',
      availabilityStatus: 'Available for new opportunities',
      avatarUrl: '',
      resumeUrl: '',
      socialLinks: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: '',
        website: '',
      },
    });
    console.log('Seeded default Profile');
  }

  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    await Project.insertMany([
      {
        title: 'Cloud Analytics Dashboard',
        slug: 'cloud-analytics-dashboard',
        summary: 'Real-time telemetry and usage analytics platform built with Next.js, TypeScript, and MongoDB.',
        description:
          'A full-stack analytics dashboard featuring role-based access control, interactive filtering, Zod-validated ingestion APIs, and responsive data visualizations.',
        techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'MongoDB', 'Zod'],
        category: 'Full-Stack',
        liveUrl: 'https://example.com',
        repoUrl: 'https://github.com/yourusername/analytics-dashboard',
        featured: true,
        published: true,
        order: 1,
      },
      {
        title: 'TaskFlow Collaboration App',
        slug: 'taskflow-collaboration-app',
        summary: 'Kanban workspace with real-time state management using Zustand and optimistic UI updates.',
        description:
          'Designed a collaborative project tracker with keyboard shortcuts, drag-and-drop columns, and instant search backed by REST APIs.',
        techStack: ['React', 'Zustand', 'TypeScript', 'Node.js', 'Tailwind CSS'],
        category: 'Frontend',
        liveUrl: 'https://example.com',
        repoUrl: 'https://github.com/yourusername/taskflow',
        featured: true,
        published: true,
        order: 2,
      },
      {
        title: 'API Gateway & Rate Limiter',
        slug: 'api-gateway-rate-limiter',
        summary: 'Lightweight TypeScript middleware for schema validation, JWT verification, and request throttling.',
        description:
          'Built a modular backend service layer with strict Zod request parsing, structured error responses, and automated integration tests.',
        techStack: ['Node.js', 'TypeScript', 'Zod', 'MongoDB'],
        category: 'Backend',
        liveUrl: '',
        repoUrl: 'https://github.com/yourusername/api-gateway',
        featured: false,
        published: true,
        order: 3,
      },
    ]);
    console.log('Seeded sample Projects');
  }

  const skillCount = await Skill.countDocuments();
  if (skillCount === 0) {
    await Skill.insertMany([
      { name: 'Next.js', category: 'Frontend', proficiency: 92, order: 1 },
      { name: 'TypeScript', category: 'Frontend', proficiency: 90, order: 2 },
      { name: 'Tailwind CSS', category: 'Frontend', proficiency: 90, order: 3 },
      { name: 'Zustand', category: 'Frontend', proficiency: 85, order: 4 },
      { name: 'Node.js', category: 'Backend', proficiency: 88, order: 5 },
      { name: 'Zod', category: 'Backend', proficiency: 88, order: 6 },
      { name: 'MongoDB & Mongoose', category: 'Database', proficiency: 86, order: 7 },
      { name: 'Docker & CI/CD', category: 'DevOps', proficiency: 78, order: 8 },
    ]);
    console.log('Seeded sample Skills');
  }

  const experienceCount = await Experience.countDocuments();
  if (experienceCount === 0) {
    await Experience.insertMany([
      {
        role: 'Full-Stack Engineer',
        company: 'Acme Tech Studio',
        location: 'Remote',
        startDate: 'Jan 2024',
        endDate: '',
        current: true,
        description: 'Architecting customer-facing Next.js applications and MongoDB-backed REST APIs.',
        highlights: [
          'Reduced API validation bugs by standardizing request/response schemas with Zod.',
          'Built modular client state stores using Zustand for instant UI responsiveness.',
        ],
        type: 'work',
        order: 1,
      },
      {
        role: 'B.S. in Computer Science',
        company: 'State University',
        location: 'Campus',
        startDate: '2019',
        endDate: '2023',
        current: false,
        description: 'Focused on distributed systems, databases, and human-computer interaction.',
        highlights: ['Graduated with Honors', 'Led the campus web engineering club'],
        type: 'education',
        order: 2,
      },
    ]);
    console.log('Seeded sample Experience');
  }

  await mongoose.disconnect();
  console.log('Seed complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
