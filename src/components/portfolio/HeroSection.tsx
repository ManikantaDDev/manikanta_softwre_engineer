'use client';

import {
  ArrowRight,
  Database,
  FileText,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Twitter,
} from 'lucide-react';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export function HeroSection() {
  const { profile, dbConfigured, dbConnected } = usePortfolioStore();

  const name = profile?.name || 'Your Name';
  const headline =
    profile?.headline || 'Full-Stack Software Engineer & Product Builder';
  const bio =
    profile?.bio ||
    'Welcome to your dynamic portfolio. Connect your MongoDB URI in .env.local and manage all projects, skills, experience, and profile details from the /admin dashboard.';

  return (
    <section className="relative overflow-hidden border-b border-border/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {!dbConfigured && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-medium text-amber-300">MongoDB URI not configured yet</p>
              <p className="mt-1 text-xs text-amber-200/80">
                Add <code className="rounded bg-black/30 px-1.5 py-0.5">MONGODB_URI</code> to{' '}
                <code className="rounded bg-black/30 px-1.5 py-0.5">.env.local</code>, run{' '}
                <code className="rounded bg-black/30 px-1.5 py-0.5">npm run seed</code> (optional), and
                manage everything from <code className="rounded bg-black/30 px-1.5 py-0.5">/admin</code>.
              </p>
            </div>
          </div>
        )}

        {dbConfigured && dbConnected && !profile && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <p className="font-medium text-foreground">MongoDB connected — no profile saved yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Visit <a href="/admin" className="underline text-accent">/admin</a> to set up your
                profile or run <code className="rounded bg-muted px-1.5 py-0.5">npm run seed</code>.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {profile?.availabilityStatus || 'Available for opportunities'}
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {name}
              </h1>
              <p className="text-xl font-medium text-accent sm:text-2xl">{headline}</p>
            </div>

            <p className="text-base leading-relaxed text-muted-foreground">{bio}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {profile?.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-accent" />
                  {profile.location}
                </span>
              )}
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                >
                  <Mail className="h-4 w-4 text-accent" />
                  {profile.email}
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90 transition-opacity"
              >
                View Projects
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent/50 transition-colors"
              >
                Get in Touch
              </a>
              {profile?.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Resume
                </a>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              {profile?.socialLinks?.github && (
                <a
                  href={profile.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {profile?.socialLinks?.linkedin && (
                <a
                  href={profile.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {profile?.socialLinks?.twitter && (
                <a
                  href={profile.socialLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {profile?.socialLinks?.website && (
                <a
                  href={profile.socialLinks.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Website"
                  className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={name}
                className="h-44 w-44 rounded-2xl border border-border object-cover shadow-lg sm:h-56 sm:w-56"
              />
            ) : (
              <div className="h-44 w-44 rounded-2xl border border-border bg-muted flex items-center justify-center text-sm text-muted-foreground shadow-lg sm:h-56 sm:w-56">
                {name.charAt(0) || '?'}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
