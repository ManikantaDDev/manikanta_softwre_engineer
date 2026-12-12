'use client';

import { useEffect, useRef } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { PortfolioPayload } from '@/types/portfolio';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { ProjectsSection } from './ProjectsSection';
import { ProjectModal } from './ProjectModal';
import { SkillsSection } from './SkillsSection';
import { ExperienceSection } from './ExperienceSection';
import { ContactSection } from './ContactSection';

export function PortfolioView({ initialData }: { initialData: PortfolioPayload }) {
  const hydrate = usePortfolioStore((s) => s.hydrate);
  const profile = usePortfolioStore((s) => s.profile);
  const hydrated = useRef(false);

  if (!hydrated.current) {
    hydrate(initialData);
    hydrated.current = true;
  }

  useEffect(() => {
    hydrate(initialData);
  }, [initialData, hydrate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <HeroSection />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          © {new Date().getFullYear()} {profile?.name || 'Dynamic Portfolio'}. Built with Next.js,
          TypeScript, Tailwind CSS, Zod, Zustand &amp; MongoDB.
        </div>
      </footer>
      <ProjectModal />
    </div>
  );
}
