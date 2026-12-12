'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAdminStore } from '@/store/useAdminStore';
import { skillSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import type { SkillCategory } from '@/types/portfolio';

const CATEGORIES: SkillCategory[] = ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Other'];

export function SkillsManager() {
  const { skills, isSaving, createSkill, deleteSkill } = useAdminStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Frontend');
  const [proficiency, setProficiency] = useState(85);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    const parsed = skillSchema.safeParse({
      name,
      category,
      proficiency: Number(proficiency),
      order: skills.length + 1,
    });
    if (!parsed.success) {
      setErrors(formatZodError(parsed.error));
      toast.error('Skill validation failed. Please check the highlighted fields.');
      return;
    }

    const res = await createSkill(parsed.data);
    if (res.ok) {
      setName('');
      setProficiency(85);
    } else if (res.fieldErrors) {
      setErrors(res.fieldErrors);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-border bg-card p-6"
      >
        <h2 className="text-lg font-semibold text-foreground">Add Skill</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Skill Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TypeScript"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Proficiency ({proficiency}%)
            </label>
            <input
              type="range"
              min={1}
              max={100}
              value={proficiency}
              onChange={(e) => setProficiency(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
          >
            <div>
              <p className="font-medium text-foreground">{skill.name}</p>
              <p className="text-xs text-muted-foreground">
                {skill.category} · {skill.proficiency}%
              </p>
            </div>
            <button
              type="button"
              onClick={() => deleteSkill(skill.id)}
              aria-label={`Delete ${skill.name}`}
              className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
