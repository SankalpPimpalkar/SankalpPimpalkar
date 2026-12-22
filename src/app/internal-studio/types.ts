export interface AdminProfileRow {
  id: number;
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
  twitter_handle: string;
  seo_keywords: string[];
}

export interface AdminLinkRow {
  id: number;
  label: string;
  href: string;
  external: boolean;
  is_resume: boolean;
  sort_order: number;
  is_visible: boolean;
}

export interface AdminExperienceRow {
  id: number;
  company: string;
  role: string;
  period: string;
  highlights: string[];
  sort_order: number;
  is_visible: boolean;
}

export interface AdminProjectRow {
  id: number;
  name: string;
  stack: string;
  github_url: string | null;
  live_url: string | null;
  highlights: string[];
  sort_order: number;
  is_visible: boolean;
}

export interface AdminSkillRow {
  id: number;
  category: string;
  items: string;
  sort_order: number;
  is_visible: boolean;
}

export interface AdminEducationRow {
  id: number;
  institution: string;
  degree: string;
  year: string;
  sort_order: number;
  is_visible: boolean;
}

export interface AdminInitialData {
  profile: AdminProfileRow;
  links: AdminLinkRow[];
  experience: AdminExperienceRow[];
  projects: AdminProjectRow[];
  skills: AdminSkillRow[];
  education: AdminEducationRow[];
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}
