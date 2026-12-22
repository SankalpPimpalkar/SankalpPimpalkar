import { cacheLife, cacheTag } from "next/cache";
import {
  education as fallbackEducation,
  experience as fallbackExperience,
  profile as fallbackProfile,
  projects as fallbackProjects,
  seo as fallbackSeo,
  skills as fallbackSkills,
  type EducationItem,
  type ExperienceItem,
  type ProfileLink,
  type ProjectItem,
  type SkillGroup,
} from "@/data/portfolio";
import { getSupabaseServerClient, resolveStorageUrl } from "@/lib/supabase";

export interface PortfolioData {
  profile: {
    name: string;
    role: string;
    location: string;
    email: string;
    siteUrl: string;
    summary: string;
    links: ProfileLink[];
    resumeUrl: string;
    imageUrl: string | null;
  };
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationItem[];
  seo: {
    title: string;
    description: string;
    twitterHandle: string;
    keywords: string[];
  };
  lastModified: string;
}

interface ProfileRow {
  name: string;
  role: string;
  location: string;
  email: string;
  site_url: string;
  summary: string;
  resume_path: string | null;
  image_path: string | null;
  seo_title: string;
  seo_description: string;
  twitter_handle: string | null;
  seo_keywords: string[] | null;
  updated_at: string | null;
}

interface LinkRow {
  label: string;
  href: string;
  external: boolean;
  is_resume: boolean;
}

interface ExperienceRow {
  company: string;
  role: string;
  period: string;
  highlights: string[] | null;
}

interface ProjectRow {
  name: string;
  stack: string;
  github_url: string | null;
  live_url: string | null;
  highlights: string[] | null;
}

interface SkillRow {
  category: string;
  items: string;
}

interface EducationRow {
  institution: string;
  degree: string;
  year: string;
}

const DEFAULT_RESUME_URL = "/Sankalp_Pimpalkar_Resume.pdf";

function getFallbackData(): PortfolioData {
  return {
    profile: {
      name: fallbackProfile.name,
      role: fallbackProfile.role,
      location: fallbackProfile.location,
      email: fallbackProfile.email,
      siteUrl: fallbackProfile.siteUrl,
      summary: fallbackProfile.summary,
      links: fallbackProfile.links,
      resumeUrl: DEFAULT_RESUME_URL,
      imageUrl: null,
    },
    experience: fallbackExperience,
    projects: fallbackProjects,
    skills: fallbackSkills,
    education: fallbackEducation,
    seo: fallbackSeo,
    lastModified: new Date().toISOString(),
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  "use cache";
  cacheLife("hours");
  cacheTag("portfolio");

  const fallback = getFallbackData();
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return fallback;
  }

  try {
    const [
      profileRes,
      linksRes,
      experienceRes,
      projectsRes,
      skillsRes,
      educationRes,
    ] = await Promise.all([
      supabase
        .from("portfolio_profile")
        .select(
          "name, role, location, email, site_url, summary, resume_path, image_path, seo_title, seo_description, twitter_handle, seo_keywords, updated_at",
        )
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("portfolio_links")
        .select("label, href, external, is_resume")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("portfolio_experience")
        .select("company, role, period, highlights")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("portfolio_projects")
        .select("name, stack, github_url, live_url, highlights")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("portfolio_skills")
        .select("category, items")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("portfolio_education")
        .select("institution, degree, year")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
    ]);

    const profileRow = !profileRes.error
      ? (profileRes.data as ProfileRow | null)
      : null;

    const resolvedResumeFromProfile = resolveStorageUrl(
      profileRow?.resume_path,
    );
    const resumeUrl = resolvedResumeFromProfile || DEFAULT_RESUME_URL;
    const imageUrl = resolveStorageUrl(profileRow?.image_path);

    const linkRows =
      !linksRes.error && linksRes.data && linksRes.data.length > 0
        ? (linksRes.data as LinkRow[])
        : null;

    const links: ProfileLink[] = linkRows
      ? linkRows.map((row) => ({
          label: row.label,
          href:
            row.is_resume && resolvedResumeFromProfile
              ? resolvedResumeFromProfile
              : row.href,
          ...(row.external ? { external: true } : {}),
        }))
      : fallback.profile.links.map((link) =>
          link.href === DEFAULT_RESUME_URL && resolvedResumeFromProfile
            ? { ...link, href: resolvedResumeFromProfile }
            : link,
        );

    const experience: ExperienceItem[] =
      !experienceRes.error &&
      experienceRes.data &&
      experienceRes.data.length > 0
        ? (experienceRes.data as ExperienceRow[]).map((row) => ({
            company: row.company,
            role: row.role,
            period: row.period,
            highlights: row.highlights ?? [],
          }))
        : fallback.experience;

    const projects: ProjectItem[] =
      !projectsRes.error && projectsRes.data && projectsRes.data.length > 0
        ? (projectsRes.data as ProjectRow[]).map((row) => ({
            name: row.name,
            stack: row.stack,
            githubUrl: row.github_url ?? undefined,
            liveUrl: row.live_url ?? undefined,
            highlights: row.highlights ?? [],
          }))
        : fallback.projects;

    const skills: SkillGroup[] =
      !skillsRes.error && skillsRes.data && skillsRes.data.length > 0
        ? (skillsRes.data as SkillRow[]).map((row) => ({
            category: row.category,
            items: row.items,
          }))
        : fallback.skills;

    const education: EducationItem[] =
      !educationRes.error && educationRes.data && educationRes.data.length > 0
        ? (educationRes.data as EducationRow[]).map((row) => ({
            institution: row.institution,
            degree: row.degree,
            year: row.year,
          }))
        : fallback.education;

    return {
      profile: {
        name: profileRow?.name?.trim() || fallback.profile.name,
        role: profileRow?.role?.trim() || fallback.profile.role,
        location: profileRow?.location?.trim() || fallback.profile.location,
        email: profileRow?.email?.trim() || fallback.profile.email,
        siteUrl: profileRow?.site_url?.trim() || fallback.profile.siteUrl,
        summary: profileRow?.summary?.trim() || fallback.profile.summary,
        links,
        resumeUrl,
        imageUrl,
      },
      experience,
      projects,
      skills,
      education,
      seo: {
        title: profileRow?.seo_title?.trim() || fallback.seo.title,
        description:
          profileRow?.seo_description?.trim() || fallback.seo.description,
        twitterHandle:
          profileRow?.twitter_handle?.trim() || fallback.seo.twitterHandle,
        keywords:
          profileRow?.seo_keywords && profileRow.seo_keywords.length > 0
            ? profileRow.seo_keywords
            : fallback.seo.keywords,
      },
      lastModified: profileRow?.updated_at || fallback.lastModified,
    };
  } catch {
    return fallback;
  }
}
