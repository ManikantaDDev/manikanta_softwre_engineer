'use client';

import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAdminStore } from '@/store/useAdminStore';
import { projectSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import type { ProjectDTO } from '@/types/portfolio';

const emptyForm = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  techStackText: '',
  category: 'Full-Stack',
  liveUrl: '',
  repoUrl: '',
  featured: false,
  published: true,
  order: 0,
};

export function ProjectsManager() {
  const {
    projects,
    isSaving,
    createProject,
    updateProject,
    deleteProject,
    uploadFile,
    deleteFile,
  } = useAdminStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setShowForm(true);
  }

  function startEdit(project: ProjectDTO) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description: project.description,
      techStackText: project.techStack.join(', '),
      category: project.category,
      liveUrl: project.liveUrl || '',
      repoUrl: project.repoUrl || '',
      featured: project.featured,
      published: project.published,
      order: project.order,
    });
    setErrors({});
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const payload = {
      title: form.title,
      slug: form.slug,
      summary: form.summary,
      description: form.description,
      techStack: form.techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      category: form.category,
      liveUrl: form.liveUrl,
      repoUrl: form.repoUrl,
      featured: form.featured,
      published: form.published,
      order: Number(form.order) || 0,
    };

    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodError(parsed.error));
      toast.error('Project validation failed. Please check the highlighted fields.');
      return;
    }

    const res = editingId
      ? await updateProject(editingId, parsed.data)
      : await createProject(parsed.data);

    if (!res.ok) {
      if (res.fieldErrors) setErrors(res.fieldErrors);
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleProjectImageChange(projectId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file, 'portfolio-image', 'project', projectId);
  }

  async function handleDeleteProjectImage(project: ProjectDTO) {
    console.log('[ProjectsManager] handleDeleteProjectImage imageId:', project.imageId, 'imageKey:', project.imageKey);
    if (!project.imageId && !project.imageKey) return;
    await deleteFile({ id: project.imageId ?? undefined, key: project.imageKey ?? undefined });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Projects ({projects.length})</h2>
          <p className="text-xs text-muted-foreground">
            Create, edit, feature, or unpublish portfolio projects.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">
              {editingId ? 'Edit Project' : 'Create Project'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Category *
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Full-Stack, Frontend, Backend, AI"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.category && <p className="mt-1 text-xs text-red-400">{errors.category}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Short Summary *
              </label>
              <input
                type="text"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.summary && <p className="mt-1 text-xs text-red-400">{errors.summary}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Full Description *
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-400">{errors.description}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Tech Stack (comma-separated) *
              </label>
              <input
                type="text"
                value={form.techStackText}
                onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                placeholder="Next.js, TypeScript, MongoDB, Zod, Zustand"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.techStack && (
                <p className="mt-1 text-xs text-red-400">{errors.techStack}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Live URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.liveUrl && <p className="mt-1 text-xs text-red-400">{errors.liveUrl}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Repo URL</label>
              <input
                type="url"
                value={form.repoUrl}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.repoUrl && <p className="mt-1 text-xs text-red-400">{errors.repoUrl}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Sort Order
              </label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 rounded border-border accent-accent"
              />
              Featured project
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="h-4 w-4 rounded border-border accent-accent"
              />
              Published (visible on site)
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-foreground">{project.title}</h3>
                <span className="rounded bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  {project.category}
                </span>
                {!project.published && (
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-400">
                    Draft
                  </span>
                )}
                {project.featured && (
                  <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] text-accent">
                    Featured
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{project.summary}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {project.imageKey ? (
                <div className="flex items-center gap-3">
                  <img
                    src={project.imageUrl}
                    alt={`${project.title} cover`}
                    className="w-12 h-12 rounded object-cover border border-border"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProjectImageChange(project.id, e)}
                    disabled={isSaving}
                    className="block text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90 disabled:file:bg-muted"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteProjectImage(project)}
                    disabled={isSaving}
                    className="rounded-lg border border-red-500/30 px-3 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleProjectImageChange(project.id, e)}
                  disabled={isSaving}
                  className="block text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90 disabled:file:bg-muted"
                />
              )}
              <button
                type="button"
                onClick={() => startEdit(project)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteProject(project.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
