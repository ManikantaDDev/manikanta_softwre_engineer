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

## File Management (Tigris Object Storage)

Files (avatars, resumes, project images, documents) are stored in a private Tigris bucket. Metadata is tracked in MongoDB via the `FileAsset` model under `src/models/FileAsset.ts`. Signed URLs are short-lived (600 seconds) and are never persisted.

### Configure Tigris

Copy `.env.example` to `.env.local` and fill in the Tigris variables:

```env
TIGRIS_BUCKET_NAME=your_bucket_name
AWS_REGION=auto
AWS_ENDPOINT_URL_S3=https://t3.storage.dev
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
```

### File API Endpoints

- `POST /api/admin/files` — Authenticated multipart upload (`file`, `category`, `ownerType`, `ownerId`). Validates file signatures, enforces size limits, and auto-replaces the current file for `resume`, `profile-image`, and `portfolio-image`.
- `GET /api/admin/files` — Authenticated file metadata list with fresh signed URLs. Supports `category`, `ownerType`, `ownerId`, and `current` query filters.
- `DELETE /api/admin/files/[id]` — Authenticated deletion by `FileAsset` `_id` with optional `ownerType`/`ownerId` ownership checks. Clears the related Profile/Project key reference when the deleted file was current.
- `GET /api/files/[key]` — Public redirect to a fresh signed URL for current images/resumes. Documents require admin authentication. Rate-limited per IP.

### Admin Dashboard Usage

Sign in to `/admin`. In the Profile tab, upload a profile image (JPEG/PNG/WebP/AVIF, ≤5 MB) or resume (PDF, ≤10 MB). In the Projects tab, upload a cover image per project. Previews update immediately after upload; Delete buttons remove the file and clear the stored key.

### Public Delivery

The public portfolio resolves `avatarKey`, `resumeKey`, and `project.imageKey` through `GET /api/profile`, `GET /api/projects`, and `GET /api/projects/[id]`, which return fresh signed URLs in `avatarUrl`, `resumeUrl`, and `imageUrl`. Direct public access uses `/api/files/[key]?download=true` for resume downloads.
