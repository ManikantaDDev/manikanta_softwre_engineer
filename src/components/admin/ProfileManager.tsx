'use client';

import { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAdminStore } from '@/store/useAdminStore';
import { profileSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';

export function ProfileManager() {
  const { profile, isSaving, saveProfile, uploadFile, deleteFile } = useAdminStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    email: '',
    location: '',
    availabilityStatus: 'Available for opportunities',
    avatarKey: '',
    resumeKey: '',
    avatarId: '',
    resumeId: '',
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
        avatarKey: profile.avatarKey || '',
        resumeKey: profile.resumeKey || '',
        avatarId: profile.avatarId || '',
        resumeId: profile.resumeId || '',
        github: profile.socialLinks?.github || '',
        linkedin: profile.socialLinks?.linkedin || '',
        twitter: profile.socialLinks?.twitter || '',
        website: profile.socialLinks?.website || '',
      });
    }
  }, [profile]);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadFile(file, 'profile-image', 'profile', 'profile');
    const avatarKey = res.file?.key;
    const avatarId = res.file?.id;
    if (res.ok && avatarKey && avatarId) {
      setForm((prev) => ({ ...prev, avatarKey, avatarId }));
    }
    if (!res.ok && res.fieldErrors) {
      setErrors(res.fieldErrors);
    }
  }

  async function handleResumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadFile(file, 'resume', 'profile', 'profile');
    const resumeKey = res.file?.key;
    const resumeId = res.file?.id;
    if (res.ok && resumeKey && resumeId) {
      setForm((prev) => ({ ...prev, resumeKey, resumeId }));
    }
    if (!res.ok && res.fieldErrors) {
      setErrors(res.fieldErrors);
    }
  }

  async function handleDeleteAvatar() {
    console.log('[ProfileManager] handleDeleteAvatar avatarId:', profile?.avatarId, 'avatarKey:', profile?.avatarKey);
    if (!profile?.avatarId && !profile?.avatarKey) return;
    await deleteFile({ id: profile.avatarId ?? undefined, key: profile.avatarKey ?? undefined });
  }

  async function handleDeleteResume() {
    console.log('[ProfileManager] handleDeleteResume resumeId:', profile?.resumeId, 'resumeKey:', profile?.resumeKey);
    if (!profile?.resumeId && !profile?.resumeKey) return;
    await deleteFile({ id: profile.resumeId ?? undefined, key: profile.resumeKey ?? undefined });
  }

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
      avatarKey: form.avatarKey,
      resumeKey: form.resumeKey,
      socialLinks: {
        github: form.github,
        linkedin: form.linkedin,
        twitter: form.twitter,
        website: form.website,
      },
    };

    console.log('[ProfileManager] submit payload:', {
      name: payload.name,
      avatarKey: payload.avatarKey,
      resumeKey: payload.resumeKey,
      socialLinks: payload.socialLinks,
    });

    const parsed = profileSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodError(parsed.error));
      toast.error('Profile validation failed. Please check the highlighted fields.');
      return;
    }

    console.log('[ProfileManager] calling saveProfile with:', parsed.data);
    const res = await saveProfile(parsed.data);
    console.log('[ProfileManager] saveProfile response:', { ok: res.ok, fieldErrors: res.fieldErrors });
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

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Profile Image</label>
          <div className="flex flex-col gap-2">
            {profile?.avatarUrl && profile.avatarKey && (
              <div className="flex items-center gap-3">
                <img
                  src={profile.avatarUrl}
                  alt="Profile preview"
                  className="w-16 h-16 rounded-full object-cover border border-border"
                />
                <button
                  type="button"
                  onClick={handleDeleteAvatar}
                  disabled={isSaving}
                  className="rounded-lg border border-red-500/30 px-3 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              disabled={isSaving}
              className="block w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90 disabled:file:bg-muted"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Resume</label>
          <div className="flex flex-col gap-2">
            {profile?.resumeUrl && profile.resumeKey && (
              <div className="flex items-center gap-3">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent underline"
                >
                  View resume
                </a>
                <button
                  type="button"
                  onClick={handleDeleteResume}
                  disabled={isSaving}
                  className="rounded-lg border border-red-500/30 px-3 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            )}
            <input
              type="file"
              accept=".pdf"
              onChange={handleResumeChange}
              disabled={isSaving}
              className="block w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90 disabled:file:bg-muted"
            />
          </div>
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
