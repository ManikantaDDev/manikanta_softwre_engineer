'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { profileSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';

export function ProfileManager() {
  const { profile, isSaving, saveProfile } = useAdminStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    email: '',
    location: '',
    availabilityStatus: 'Available for opportunities',
    avatarUrl: '',
    resumeUrl: '',
    github: '',
    linkedin: '',
    twitter: '',
    website: '',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        headline: profile.headline || '',
        bio: profile.bio || '',
        email: profile.email || '',
        location: profile.location || '',
        availabilityStatus: profile.availabilityStatus || 'Available for opportunities',
        avatarUrl: profile.avatarUrl || '',
        resumeUrl: profile.resumeUrl || '',
        github: profile.socialLinks?.github || '',
        linkedin: profile.socialLinks?.linkedin || '',
        twitter: profile.socialLinks?.twitter || '',
        website: profile.socialLinks?.website || '',
      });
    }
  }, [profile]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const payload = {
      name: form.name,
      headline: form.headline,
      bio: form.bio,
      email: form.email,
      location: form.location,
      availabilityStatus: form.availabilityStatus,
      avatarUrl: form.avatarUrl,
      resumeUrl: form.resumeUrl,
      socialLinks: {
        github: form.github,
        linkedin: form.linkedin,
        twitter: form.twitter,
        website: form.website,
      },
    };

    const parsed = profileSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodError(parsed.error));
      return;
    }

    const res = await saveProfile(parsed.data);
    if (!res.ok && res.fieldErrors) {
      setErrors(res.fieldErrors);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-border bg-card p-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Profile &amp; Settings</h2>
        <p className="text-xs text-muted-foreground">
          Controls your hero section, contact email, and social links.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Full Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Email *</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Headline *</label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            placeholder="Full-Stack Software Engineer"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.headline && <p className="mt-1 text-xs text-red-400">{errors.headline}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Location *</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Bengaluru, India / Remote"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.location && <p className="mt-1 text-xs text-red-400">{errors.location}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Availability Status
          </label>
          <input
            type="text"
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Bio *</label>
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.bio && <p className="mt-1 text-xs text-red-400">{errors.bio}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Avatar URL</label>
          <input
            type="url"
            value={form.avatarUrl}
            onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
            placeholder="https://..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.avatarUrl && <p className="mt-1 text-xs text-red-400">{errors.avatarUrl}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Resume URL</label>
          <input
            type="url"
            value={form.resumeUrl}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
            placeholder="https://..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {errors.resumeUrl && <p className="mt-1 text-xs text-red-400">{errors.resumeUrl}</p>}
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="mb-3 text-sm font-medium text-foreground">Social Links</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">GitHub URL</label>
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Twitter / X URL</label>
            <input
              type="url"
              value={form.twitter}
              onChange={(e) => setForm({ ...form, twitter: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Personal Website</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        {isSaving ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
