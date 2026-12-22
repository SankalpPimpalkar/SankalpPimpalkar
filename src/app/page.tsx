import { cacheLife, cacheTag } from "next/cache";
import { EducationSection } from "@/components/EducationSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SkillsSection } from "@/components/SkillsSection";
import { getPortfolioData } from "@/lib/getPortfolioData";

export const ensureStatic = "navigation";

export default async function Home() {
  "use cache";
  cacheLife("hours");
  cacheTag("portfolio");

  const { profile, experience, projects, skills, education } =
    await getPortfolioData();

  return (
    <main
      id="main-content"
      className="mx-auto max-w-[50rem] px-5 pt-10 pb-[calc(3.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-20"
    >
      <Header
        name={profile.name}
        role={profile.role}
        location={profile.location}
        summary={profile.summary}
        links={profile.links}
      />
      <ExperienceSection items={experience} />
      <ProjectsSection items={projects} />
      <SkillsSection groups={skills} />
      <EducationSection items={education} />
      <Footer name={profile.name} email={profile.email} />
    </main>
  );
}
