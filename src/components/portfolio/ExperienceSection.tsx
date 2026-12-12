'use client';

import { Briefcase, GraduationCap } from 'lucide-react';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export function ExperienceSection() {
  const experiences = usePortfolioStore((s) => s.experiences);

  return (
    <section id="experience" className="border-b border-border/60 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Experience &amp; Education
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Career timeline and academic background.
          </p>
        </div>

        {experiences.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No experience entries yet. Add work or education entries from /admin.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {experiences.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-border/80"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-accent">
                      {item.type === 'education' ? (
                        <GraduationCap className="h-5 w-5" />
                      ) : (
                        <Briefcase className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{item.role}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.company}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                    {item.startDate} — {item.current ? 'Present' : item.endDate || 'Present'}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>

                {item.highlights.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                    {item.highlights.map((highlight, idx) => (
                      <li key={idx}>{highlight}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
