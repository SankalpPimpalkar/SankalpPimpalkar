"use client";

import { useState } from "react";
import { refreshPortfolioCacheAction } from "@/app/internal-studio/actions";
import type { AdminInitialData } from "@/app/internal-studio/types";
import { ExperienceEditor } from "./ExperienceEditor";
import { LinksEditor } from "./LinksEditor";
import { ProfileAndFilesEditor } from "./ProfileAndFilesEditor";
import { ProjectsEditor } from "./ProjectsEditor";
import { SkillsEditor } from "./SkillsEditor";

type TabId = "profile" | "experience" | "projects" | "skills" | "links";

const TABS: { id: TabId; label: string }[] = [
  { id: "profile", label: "Profile & Files" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills & Education" },
  { id: "links", label: "Links" },
];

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
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshCache() {
    setRefreshing(true);
    const result = await refreshPortfolioCacheAction();
    setStatusMessage(result.message);
    setRefreshing(false);
  }

  return (
    <div>
      <header className="border-b border-[#e5e4df] pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h1 className="text-2xl font-normal tracking-[-0.015em] text-[#141413]">
              Portfolio Studio
            </h1>
            <p className="mt-1 text-sm italic text-[#5c5b56]">{adminEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#6b6a65]">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413]"
            >
              View site
            </a>
            <span aria-hidden="true" className="text-[#b8b6ae]">
              ·
            </span>
            <button
              type="button"
              onClick={handleRefreshCache}
              disabled={refreshing}
              className="cursor-pointer text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413] disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh cache"}
            </button>
            <span aria-hidden="true" className="text-[#b8b6ae]">
              ·
            </span>
            <form action="/auth/signout" method="post" className="inline">
              <button
                type="submit"
                className="cursor-pointer text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413]"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        <nav
          aria-label="Studio sections"
          className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setStatusMessage(null);
                }}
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
          <p className="mt-4 text-sm text-[#4a4945]">{statusMessage}</p>
        )}
      </header>

      <div className="pt-8">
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
    </div>
  );
}
