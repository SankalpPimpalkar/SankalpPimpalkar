"use client";

import { useState } from "react";
import { refreshPortfolioCacheAction } from "@/app/internal-studio/actions";
import type { AdminInitialData } from "@/app/internal-studio/types";
import { ExperienceEditor } from "./ExperienceEditor";
import { LinksEditor } from "./LinksEditor";
import { ProfileAndFilesEditor } from "./ProfileAndFilesEditor";
import { ProjectsEditor } from "./ProjectsEditor";
import { SkillsEditor } from "./SkillsEditor";
import { StatusNotice } from "./ui";

type TabId = "profile" | "experience" | "projects" | "skills" | "links";

const TABS: { id: TabId; label: string; shortLabel: string }[] = [
  { id: "profile", label: "Profile & Files", shortLabel: "Profile" },
  { id: "experience", label: "Experience", shortLabel: "Work" },
  { id: "projects", label: "Projects", shortLabel: "Projects" },
  { id: "skills", label: "Skills & Education", shortLabel: "Skills" },
  { id: "links", label: "Links", shortLabel: "Links" },
];

const actionButtonClass =
  "inline-flex min-h-[38px] cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#e5e4df] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] active:bg-[#f5f4ef] disabled:opacity-50 sm:min-h-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:font-normal sm:underline sm:decoration-[#b8b6ae] sm:underline-offset-[3px] sm:hover:decoration-[#141413]";

interface AdminDashboardProps {
  initialData: AdminInitialData;
  adminEmail: string;
}

export function AdminDashboard({
  initialData,
  adminEmail,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [profile, setProfile] = useState(initialData.profile);
  const [links, setLinks] = useState(initialData.links);
  const [experience, setExperience] = useState(initialData.experience);
  const [projects, setProjects] = useState(initialData.projects);
  const [skills, setSkills] = useState(initialData.skills);
  const [education, setEducation] = useState(initialData.education);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  function selectTab(tabId: TabId) {
    setActiveTab(tabId);
    setStatusMessage(null);
    setStatusError(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleRefreshCache() {
    setRefreshing(true);
    const result = await refreshPortfolioCacheAction();
    setStatusError(!result.ok);
    setStatusMessage(result.message);
    setRefreshing(false);
  }

  return (
    <div>
      <header className="border-b border-[#e5e4df] pb-5 sm:pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-normal tracking-[-0.015em] text-[#141413] sm:text-2xl">
              Portfolio Studio
            </h1>
            <p className="mt-0.5 truncate text-xs italic text-[#5c5b56] sm:mt-1 sm:text-sm">
              {adminEmail}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1 sm:text-sm sm:text-[#6b6a65]">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={actionButtonClass}
            >
              View site
            </a>
            <span aria-hidden="true" className="hidden text-[#b8b6ae] sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={handleRefreshCache}
              disabled={refreshing}
              className={actionButtonClass}
            >
              {refreshing ? "Syncing..." : "Sync cache"}
            </button>
            <span aria-hidden="true" className="hidden text-[#b8b6ae] sm:inline">
              ·
            </span>
            <form action="/auth/signout" method="post" className="contents sm:inline">
              <button type="submit" className={actionButtonClass}>
                Sign out
              </button>
            </form>
          </div>
        </div>

        <nav
          aria-label="Studio sections"
          className="mt-6 hidden flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:flex"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`cursor-pointer pb-1 transition-colors ${
                  isActive
                    ? "border-b border-[#141413] font-semibold text-[#141413]"
                    : "border-b border-transparent text-[#5c5b56] hover:text-[#141413]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {statusMessage && (
          <div className="mt-4">
            <StatusNotice message={statusMessage} isError={statusError} />
          </div>
        )}
      </header>

      <div className="pt-6 sm:pt-8">
        {activeTab === "profile" && (
          <ProfileAndFilesEditor profile={profile} onUpdate={setProfile} />
        )}
        {activeTab === "experience" && (
          <ExperienceEditor items={experience} onUpdate={setExperience} />
        )}
        {activeTab === "projects" && (
          <ProjectsEditor items={projects} onUpdate={setProjects} />
        )}
        {activeTab === "skills" && (
          <SkillsEditor
            skills={skills}
            education={education}
            onUpdateSkills={setSkills}
            onUpdateEducation={setEducation}
          />
        )}
        {activeTab === "links" && (
          <LinksEditor items={links} onUpdate={setLinks} />
        )}
      </div>

      {/* Fixed bottom navigation bar for one-handed iPhone use */}
      <nav
        aria-label="Mobile studio sections"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dcdad2] bg-[#fdfdfc]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <div className="grid grid-cols-5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[54px] cursor-pointer touch-manipulation items-center justify-center border-t-2 px-1 text-[12px] tracking-[0.01em] transition-colors ${
                  isActive
                    ? "border-[#141413] bg-white/80 font-semibold text-[#141413]"
                    : "border-transparent text-[#6b6a65] active:bg-[#f5f4ef]"
                }`}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
