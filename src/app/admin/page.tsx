"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  FolderKanban,
  Lock,
  LogOut,
  Mail,
  User,
  Wrench,
} from "lucide-react";
import { useAdminStore, type AdminTab } from "@/store/useAdminStore";
import { ProfileManager } from "@/components/admin/ProfileManager";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { ExperienceManager } from "@/components/admin/ExperienceManager";
import { MessagesManager } from "@/components/admin/MessagesManager";
import { cn } from "@/lib/utils";

const TABS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "messages", label: "Messages", icon: Mail },
];

export default function AdminPage() {
  const {
    isAuthenticated,
    checkingAuth,
    activeTab,
    isLoadingData,
    isSaving,
    toast,
    messages,
    setActiveTab,
    checkSession,
    login,
    logout,
  } = useAdminStore();

  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    const res = await login(password);
    if (!res.ok) {
      setLoginError(res.error || "Invalid password");
    } else {
      setPassword("");
    }
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Portfolio Admin
              </h1>
              <p className="text-xs text-muted-foreground">
                Sign in with your ADMIN_SECRET from .env.local
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {loginError}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_SECRET"
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isSaving ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Public Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {toast && (
        <div
          className={cn(
            "fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg",
            toast.type === "success"
              ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
              : "border-red-500/40 bg-red-950/90 text-red-200",
          )}
        >
          {toast.message}
        </div>
      )}

      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Site
            </Link>
            <h1 className="text-base font-bold text-foreground">
              Portfolio CMS
            </h1>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  activeTab === tab.id
                    ? "bg-accent text-accent-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {tab.id === "messages" && unreadCount > 0 && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px]">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isLoadingData ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            Loading portfolio data from MongoDB...
          </div>
        ) : (
          <>
            {activeTab === "profile" && <ProfileManager />}
            {activeTab === "projects" && <ProjectsManager />}
            {activeTab === "skills" && <SkillsManager />}
            {activeTab === "experience" && <ExperienceManager />}
            {activeTab === "messages" && <MessagesManager />}
          </>
        )}
      </div>
    </div>
  );
}
