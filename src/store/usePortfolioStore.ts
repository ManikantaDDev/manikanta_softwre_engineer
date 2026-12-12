import { create } from 'zustand';
import type {
  ExperienceDTO,
  PortfolioPayload,
  ProfileDTO,
  ProjectDTO,
  SkillDTO,
} from '@/types/portfolio';

interface PortfolioState {
  dbConfigured: boolean;
  dbConnected: boolean;
  profile: ProfileDTO | null;
  projects: ProjectDTO[];
  skills: SkillDTO[];
  experiences: ExperienceDTO[];
  selectedCategory: string;
  searchQuery: string;
  activeProject: ProjectDTO | null;
  isLoading: boolean;
  error: string | null;
  hydrate: (payload: PortfolioPayload) => void;
  fetchPortfolio: () => Promise<void>;
  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setActiveProject: (project: ProjectDTO | null) => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  dbConfigured: true,
  dbConnected: false,
  profile: null,
  projects: [],
  skills: [],
  experiences: [],
  selectedCategory: 'All',
  searchQuery: '',
  activeProject: null,
  isLoading: false,
  error: null,

  hydrate: (payload) =>
    set({
      dbConfigured: payload.dbConfigured,
      dbConnected: payload.dbConnected,
      profile: payload.profile,
      projects: payload.projects,
      skills: payload.skills,
      experiences: payload.experiences,
      isLoading: false,
      error: null,
    }),

  fetchPortfolio: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/portfolio', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load portfolio');
      }
      set({
        dbConfigured: data.dbConfigured ?? true,
        dbConnected: data.dbConnected ?? false,
        profile: data.profile ?? null,
        projects: data.projects ?? [],
        skills: data.skills ?? [],
        experiences: data.experiences ?? [],
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Unable to load portfolio',
      });
    }
  },

  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setActiveProject: (activeProject) => set({ activeProject }),
}));
