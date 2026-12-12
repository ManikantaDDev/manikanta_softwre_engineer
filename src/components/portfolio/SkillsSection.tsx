'use client';

import { useMemo } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { SkillDTO } from '@/types/portfolio';

export function SkillsSection() {
  const skills = usePortfolioStore((s) => s.skills);

  const grouped = useMemo(() => {
    const groups: Record<string, SkillDTO[]> = {};
    const sorted = [...skills].sort((a, b) => a.order - b.order);
    for (const skill of sorted) {
      if (!groups[skill.category]) {
        groups[skill.category] = [];
      }
      groups[skill.category].push(skill);
    }
    return Object.entries(groups);
  }, [skills]);

  return (
    <section id="skills" className="border-b border-border/60 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Skills &amp; Stack
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Core technologies, and where each one has been used in practice.
          </p>
        </div>

        {grouped.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No skills added yet. Add skills from the /admin dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {grouped.map(([category, items]) => (
              <div
                key={category}
                className="rounded-xl border border-border bg-card p-6"
              >
                <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                  {category}
                </h3>
                <ul className="mt-4 space-y-3">
                  {items.map((skill) => (
                    <li key={skill.id}>
                      <span className="text-sm font-medium text-foreground">
                        {skill.name}
                      </span>
                      {skill.usedIn && (
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          Used in: {skill.usedIn}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
