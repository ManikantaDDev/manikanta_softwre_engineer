'use client';

import { ExternalLink, FolderGit2, X } from 'lucide-react';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export function ProjectModal() {
  const { activeProject, setActiveProject } = usePortfolioStore();

  if (!activeProject) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => setActiveProject(null)}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setActiveProject(null)}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg border border-border p-1.5 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        {activeProject.imageUrl ? (
          <img
            src={activeProject.imageUrl}
            alt={activeProject.title}
            className="mb-5 h-56 w-full rounded-xl border border-border object-cover"
          />
        ) : (
          <div className="mb-5 h-56 w-full rounded-xl border border-border bg-muted flex items-center justify-center text-xs text-muted-foreground">
            No project image
          </div>
        )}

        <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {activeProject.category}
        </span>

        <h3 className="mt-3 text-2xl font-bold text-foreground">{activeProject.title}</h3>
        <p className="mt-2 text-sm font-medium text-accent">{activeProject.summary}</p>

        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {activeProject.description}
        </div>

        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tech Stack
          </h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {activeProject.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-4">
          {activeProject.liveUrl && (
            <a
              href={activeProject.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
            >
              <ExternalLink className="h-4 w-4" />
              Open Live Site
            </a>
          )}
          {activeProject.repoUrl && (
            <a
              href={activeProject.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:border-accent/50"
            >
              <FolderGit2 className="h-4 w-4" />
              View Repository
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
