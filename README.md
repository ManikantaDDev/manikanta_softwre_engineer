# Dynamic Portfolio

Full-stack dynamic developer portfolio built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, **Zustand**, and **MongoDB (Mongoose)**.

## Features

- **Public Portfolio (`/`)**: Server-rendered & Zustand-hydrated Hero/Profile, searchable & filterable Projects grid with detail modal, categorized Skills with proficiency bars, Work/Education Timeline, Dark/Light theme toggle, and a Zod-validated Contact form.
- **Admin CMS Dashboard (`/admin`)**: Protected by JWT HTTP-only cookie authentication (`ADMIN_SECRET`). Manage Profile, Projects, Skills, Experience, and Contact Messages in real time.
- **Full-Stack Validation**: Shared Zod schemas (`src/lib/validations/portfolio.ts`) validate both client forms and backend API routes.
- **MongoDB Models**: `Profile`, `Project`, `Skill`, `Experience`, and `Message` under `src/models/`.

## Quick Start

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env.local` and add your MongoDB connection string:

```bash
cp .env.example .env.local
```

Update `.env.local`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dynamic-portfolio?retryWrites=true&w=majority
ADMIN_SECRET=your-strong-admin-password
JWT_SECRET=your-random-32-char-jwt-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

3. **Seed initial sample data (optional)**

```bash
npm run seed
```

4. **Run the development server**

```bash
npm run dev
```

Open `http://localhost:3000` for the portfolio and `http://localhost:3000/admin` to sign in and manage your content.

## API Endpoints

- `GET /api/health` — Database configuration & connection status
- `GET /api/portfolio` — Aggregated public portfolio payload
- `GET / PUT /api/profile` — Read or update profile (admin-protected `PUT`)
- `GET / POST /api/projects` & `GET / PATCH / DELETE /api/projects/[id]`
- `GET / POST /api/skills` & `PATCH / DELETE /api/skills/[id]`
- `GET / POST /api/experience` & `PATCH / DELETE /api/experience/[id]`
- `POST /api/contact` — Public contact form submission
- `GET /api/messages` & `PATCH / DELETE /api/messages/[id]` — Admin inbox
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`
