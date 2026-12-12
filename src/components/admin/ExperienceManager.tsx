'use client';

import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAdminStore } from '@/store/useAdminStore';
import { experienceSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import type { ExperienceDTO, ExperienceType } from '@/types/portfolio';

const emptyExp = {
  role: '',
  company: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  highlightsText: '',
  type: 'work' as ExperienceType,
  order: 0,
};

export function ExperienceManager() {
  const { experiences, isSaving, createExperience, updateExperience, deleteExperience } =
    useAdminStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyExp);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function startCreate() {
    setEditingId(null);
    setForm(emptyExp);
    setErrors({});
    setShowForm(true);
  }

  function startEdit(exp: ExperienceDTO) {
    setEditingId(exp.id);
    setForm({
      role: exp.role,
      company: exp.company,
      location: exp.location || '',
      startDate: exp.startDate,
      endDate: exp.endDate || '',
      current: exp.current,
      description: exp.description,
      highlightsText: exp.highlights.join('\n'),
      type: exp.type,
      order: exp.order,
    });
    setErrors({});
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const payload = {
      role: form.role,
      company: form.company,
      location: form.location,
      startDate: form.startDate,
      endDate: form.current ? '' : form.endDate,
      current: form.current,
      description: form.description,
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      type: form.type,
      order: Number(form.order) || 0,
    };

    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodError(parsed.error));
      toast.error('Experience validation failed. Please check the highlighted fields.');
      return;
    }

    const res = editingId
      ? await updateExperience(editingId, parsed.data)
      : await createExperience(parsed.data);

    if (!res.ok) {
      if (res.fieldErrors) setErrors(res.fieldErrors);
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyExp);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Experience &amp; Education ({experiences.length})
          </h2>
          <p className="text-xs text-muted-foreground">Manage your career and academic timeline.</p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add Entry
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">
              {editingId ? 'Edit Entry' : 'New Entry'}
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
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Role / Degree *
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.role && <p className="mt-1 text-xs text-red-400">{errors.role}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Company / Institution *
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.company && <p className="mt-1 text-xs text-red-400">{errors.company}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as ExperienceType })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              >
                <option value="work">Work Experience</option>
                <option value="education">Education</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Start Date *
              </label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                placeholder="Jan 2024"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-red-400">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">End Date</label>
              <input
                type="text"
                disabled={form.current}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                placeholder={form.current ? 'Present' : 'Dec 2025'}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground disabled:opacity-50 focus:border-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.current}
                  onChange={(e) => setForm({ ...form, current: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Currently active / ongoing
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Description *
              </label>
              <textarea
                rows={3}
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
                Key Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : editingId ? 'Update Entry' : 'Create Entry'}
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
        {experiences.map((exp) => (
          <div
            key={exp.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-semibold text-foreground">{exp.role}</h3>
              <p className="text-xs text-muted-foreground">
                {exp.company} · {exp.startDate} — {exp.current ? 'Present' : exp.endDate || 'Present'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(exp)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteExperience(exp.id)}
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
