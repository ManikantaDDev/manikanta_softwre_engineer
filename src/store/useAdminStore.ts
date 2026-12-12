import { create } from 'zustand';
import type {
  ExperienceDTO,
  MessageDTO,
  ProfileDTO,
  ProjectDTO,
  SkillDTO,
} from '@/types/portfolio';
import type {
  ExperienceInput,
  ProfileInput,
  ProjectInput,
  SkillInput,
} from '@/lib/validations/portfolio';

export type AdminTab = 'profile' | 'projects' | 'skills' | 'experience' | 'messages';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

interface AdminState {
  isAuthenticated: boolean;
  checkingAuth: boolean;
  activeTab: AdminTab;
  isLoadingData: boolean;
  isSaving: boolean;
  toast: ToastState | null;
  profile: ProfileDTO | null;
  projects: ProjectDTO[];
  skills: SkillDTO[];
  experiences: ExperienceDTO[];
  messages: MessageDTO[];
  setActiveTab: (tab: AdminTab) => void;
  clearToast: () => void;
  showToast: (type: 'success' | 'error', message: string) => void;
  checkSession: () => Promise<void>;
  login: (password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  fetchAllAdminData: () => Promise<void>;
  saveProfile: (input: ProfileInput) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  uploadFile: (
    file: File,
    category: string,
    ownerType: string,
    ownerId: string
  ) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  deleteFile: (assetId: string) => Promise<void>;
  createProject: (input: ProjectInput) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  updateProject: (id: string, input: Partial<ProjectInput>) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  deleteProject: (id: string) => Promise<void>;
  createSkill: (input: SkillInput) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  updateSkill: (id: string, input: Partial<SkillInput>) => Promise<{ ok: boolean }>;
  deleteSkill: (id: string) => Promise<void>;
  createExperience: (input: ExperienceInput) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  updateExperience: (id: string, input: Partial<ExperienceInput>) => Promise<{ ok: boolean; fieldErrors?: Record<string, string> }>;
  deleteExperience: (id: string) => Promise<void>;
  toggleMessageRead: (id: string, read: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  isAuthenticated: false,
  checkingAuth: true,
  activeTab: 'profile',
  isLoadingData: false,
  isSaving: false,
  toast: null,
  profile: null,
  projects: [],
  skills: [],
  experiences: [],
  messages: [],

  setActiveTab: (activeTab) => set({ activeTab }),
  clearToast: () => set({ toast: null }),
  showToast: (type, message) => {
    set({ toast: { type, message } });
    setTimeout(() => {
      if (get().toast?.message === message) {
        set({ toast: null });
      }
    }, 4000);
  },

  checkSession: async () => {
    set({ checkingAuth: true });
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      const data = await res.json();
      set({ isAuthenticated: Boolean(data.authenticated), checkingAuth: false });
      if (data.authenticated) {
        await get().fetchAllAdminData();
      }
    } catch {
      set({ isAuthenticated: false, checkingAuth: false });
    }
  },

  login: async (password) => {
    set({ isSaving: true });
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({ isSaving: false });
        return { ok: false, error: data.error || 'Login failed' };
      }
      set({ isAuthenticated: true, isSaving: false });
      await get().fetchAllAdminData();
      return { ok: true };
    } catch {
      set({ isSaving: false });
      return { ok: false, error: 'Network error during login' };
    }
  },

  logout: async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    set({
      isAuthenticated: false,
      profile: null,
      projects: [],
      skills: [],
      experiences: [],
      messages: [],
    });
  },

  fetchAllAdminData: async () => {
    set({ isLoadingData: true });
    try {
      const [profileRes, projectsRes, skillsRes, expRes, msgRes] = await Promise.all([
        fetch('/api/profile', { cache: 'no-store' }),
        fetch('/api/projects?all=true', { cache: 'no-store' }),
        fetch('/api/skills', { cache: 'no-store' }),
        fetch('/api/experience', { cache: 'no-store' }),
        fetch('/api/messages', { cache: 'no-store' }),
      ]);

      const [profileData, projectsData, skillsData, expData, msgData] = await Promise.all([
        profileRes.json(),
        projectsRes.json(),
        skillsRes.json(),
        expRes.json(),
        msgRes.json(),
      ]);

      set({
        profile: profileData.profile ?? null,
        projects: projectsData.projects ?? [],
        skills: skillsData.skills ?? [],
        experiences: expData.experiences ?? [],
        messages: msgData.messages ?? [],
        isLoadingData: false,
      });
    } catch {
      set({ isLoadingData: false });
      get().showToast('error', 'Failed to load admin data. Check your MongoDB connection.');
    }
  },

  saveProfile: async (input) => {
    set({ isSaving: true });
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to save profile');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set({ profile: data.profile });
      get().showToast('success', 'Profile saved successfully');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while saving profile');
      return { ok: false };
    }
  },

  uploadFile: async (file, category, ownerType, ownerId) => {
    set({ isSaving: true });
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('ownerType', ownerType);
      formData.append('ownerId', ownerId);

      const res = await fetch('/api/admin/files', { method: 'POST', body: formData });
      const data = await res.json();
      set({ isSaving: false });

      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to upload file');
        return { ok: false, fieldErrors: data.fieldErrors };
      }

      const uploaded = (data.file ?? {}) as { id?: string };

      if (ownerType === 'profile' && ownerId === 'profile') {
        const profile = get().profile;
        if (profile) {
          if (category === 'profile-image') {
            set({ profile: { ...profile, avatarKey: uploaded.id ?? '' } });
          } else if (category === 'resume') {
            set({ profile: { ...profile, resumeKey: uploaded.id ?? '' } });
          }
        }
      } else if (ownerType === 'project' && category === 'portfolio-image') {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === ownerId ? { ...p, imageKey: uploaded.id ?? '' } : p
          ),
        }));
      }

      get().showToast('success', 'File uploaded');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while uploading file');
      return { ok: false };
    }
  },

  createProject: async (input) => {
    set({ isSaving: true });
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to create project');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set((state) => ({ projects: [data.project, ...state.projects] }));
      get().showToast('success', 'Project created');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while creating project');
      return { ok: false };
    }
  },

  updateProject: async (id, input) => {
    set({ isSaving: true });
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to update project');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? data.project : p)),
      }));
      get().showToast('success', 'Project updated');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while updating project');
      return { ok: false };
    }
  },

  deleteProject: async (id) => {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      set((state) => ({ projects: state.projects.filter((p) => p.id !== id) }));
      get().showToast('success', 'Project deleted');
    } catch {
      get().showToast('error', 'Failed to delete project');
    }
  },

  deleteFile: async (assetId) => {
    try {
      const res = await fetch(`/api/admin/files/${assetId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      await get().fetchAllAdminData();
      get().showToast('success', 'File deleted');
    } catch {
      get().showToast('error', 'Failed to delete file');
    }
  },

  createSkill: async (input) => {
    set({ isSaving: true });
    try {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to add skill');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set((state) => ({ skills: [...state.skills, data.skill] }));
      get().showToast('success', 'Skill added');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while adding skill');
      return { ok: false };
    }
  },

  updateSkill: async (id, input) => {
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to update skill');
        return { ok: false };
      }
      set((state) => ({
        skills: state.skills.map((s) => (s.id === id ? data.skill : s)),
      }));
      get().showToast('success', 'Skill updated');
      return { ok: true };
    } catch {
      get().showToast('error', 'Failed to update skill');
      return { ok: false };
    }
  },

  deleteSkill: async (id) => {
    try {
      const res = await fetch(`/api/skills/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      set((state) => ({ skills: state.skills.filter((s) => s.id !== id) }));
      get().showToast('success', 'Skill deleted');
    } catch {
      get().showToast('error', 'Failed to delete skill');
    }
  },

  createExperience: async (input) => {
    set({ isSaving: true });
    try {
      const res = await fetch('/api/experience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to add experience');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set((state) => ({ experiences: [data.experience, ...state.experiences] }));
      get().showToast('success', 'Experience added');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while adding experience');
      return { ok: false };
    }
  },

  updateExperience: async (id, input) => {
    set({ isSaving: true });
    try {
      const res = await fetch(`/api/experience/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      set({ isSaving: false });
      if (!res.ok) {
        get().showToast('error', data.error || 'Failed to update experience');
        return { ok: false, fieldErrors: data.fieldErrors };
      }
      set((state) => ({
        experiences: state.experiences.map((e) => (e.id === id ? data.experience : e)),
      }));
      get().showToast('success', 'Experience updated');
      return { ok: true };
    } catch {
      set({ isSaving: false });
      get().showToast('error', 'Network error while updating experience');
      return { ok: false };
    }
  },

  deleteExperience: async (id) => {
    try {
      const res = await fetch(`/api/experience/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      set((state) => ({ experiences: state.experiences.filter((e) => e.id !== id) }));
      get().showToast('success', 'Experience deleted');
    } catch {
      get().showToast('error', 'Failed to delete experience');
    }
  },

  toggleMessageRead: async (id, read) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      set((state) => ({
        messages: state.messages.map((m) => (m.id === id ? data.message : m)),
      }));
    } catch {
      get().showToast('error', 'Failed to update message status');
    }
  },

  deleteMessage: async (id) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      set((state) => ({ messages: state.messages.filter((m) => m.id !== id) }));
      get().showToast('success', 'Message deleted');
    } catch {
      get().showToast('error', 'Failed to delete message');
    }
  },
}));
