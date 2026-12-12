'use client';

import Link from 'next/link';
import { Moon, Sun, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const profile = usePortfolioStore((s) => s.profile);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a
          href="#"
          className="text-base font-semibold tracking-tight text-foreground hover:text-accent transition-colors"
        >
          {profile?.name || 'Portfolio'}
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <a href="#projects" className="hover:text-foreground transition-colors">
            Projects
          </a>
          <a href="#skills" className="hover:text-foreground transition-colors">
            Skills
          </a>
          <a href="#experience" className="hover:text-foreground transition-colors">
            Experience
          </a>
          <a href="#contact" className="hover:text-foreground transition-colors">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/60 hover:text-accent transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
