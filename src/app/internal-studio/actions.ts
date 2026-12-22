"use server";

import { updateTag } from "next/cache";
import { isAuthorizedAdminEmail } from "@/lib/adminConfig";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ActionResult,
  AdminEducationRow,
  AdminExperienceRow,
  AdminLinkRow,
  AdminProfileRow,
  AdminProjectRow,
  AdminSkillRow,
} from "./types";

async function requireAdmin() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAuthorizedAdminEmail(user.email)) {
    return null;
  }

  return { supabase, user };
}

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseKeywords(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function saveProfileAction(input: {
  name: string;
  role: string;
  location: string;
  email: string;
  site_url: string;
  summary: string;
  seo_title: string;
  seo_description: string;
  twitter_handle: string;
  seo_keywords_raw: string;
}): Promise<ActionResult<AdminProfileRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const name = input.name.trim();
  const role = input.role.trim();
  const location = input.location.trim();
  const email = input.email.trim();
  const site_url = input.site_url.trim().replace(/\/+$/, "");
  const summary = input.summary.trim();
  const seo_title = input.seo_title.trim();
  const seo_description = input.seo_description.trim();
  const twitter_handle = input.twitter_handle.trim();
  const seo_keywords = parseKeywords(input.seo_keywords_raw);

  if (!name || !role || !email || !summary) {
    return {
      ok: false,
      message: "Name, headline, email, and summary are required.",
    };
  }

  const { data, error } = await auth.supabase
    .from("portfolio_profile")
    .upsert(
      {
        id: 1,
        name,
        role,
        location,
        email,
        site_url,
        summary,
        seo_title: seo_title || `${name} | ${role}`,
        seo_description: seo_description || summary,
        twitter_handle,
        seo_keywords,
      },
      { onConflict: "id" },
    )
    .select(
      "id, name, role, location, email, site_url, summary, resume_path, image_path, seo_title, seo_description, twitter_handle, seo_keywords",
    )
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: "Profile saved and live site updated.",
    data: data as AdminProfileRow,
  };
}

export async function updateStoragePathAction(input: {
  kind: "resume" | "image";
  storagePath: string | null;
}): Promise<ActionResult<{ storagePath: string | null }>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const column = input.kind === "resume" ? "resume_path" : "image_path";
  const value = input.storagePath?.trim() || null;

  const { error } = await auth.supabase
    .from("portfolio_profile")
    .update({ [column]: value })
    .eq("id", 1);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message:
      input.kind === "resume"
        ? value
          ? "Resume path updated."
          : "Resume reset to local fallback PDF."
        : value
          ? "Image path updated."
          : "Image cleared.",
    data: { storagePath: value },
  };
}

export async function saveLinkAction(input: {
  id?: number;
  label: string;
  href: string;
  external: boolean;
  is_resume: boolean;
  sort_order: number;
  is_visible: boolean;
}): Promise<ActionResult<AdminLinkRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const payload = {
    label: input.label.trim(),
    href: input.href.trim(),
    external: input.external,
    is_resume: input.is_resume,
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_visible: input.is_visible,
  };

  if (!payload.label || !payload.href) {
    return { ok: false, message: "Label and URL are required." };
  }

  const query = input.id
    ? auth.supabase
        .from("portfolio_links")
        .update(payload)
        .eq("id", input.id)
    : auth.supabase.from("portfolio_links").insert(payload);

  const { data, error } = await query
    .select("id, label, href, external, is_resume, sort_order, is_visible")
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: input.id ? "Link updated." : "Link added.",
    data: data as AdminLinkRow,
  };
}

export async function deleteLinkAction(id: number): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("portfolio_links")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return { ok: true, message: "Link deleted." };
}

export async function saveExperienceAction(input: {
  id?: number;
  company: string;
  role: string;
  period: string;
  highlights_raw: string;
  sort_order: number;
  is_visible: boolean;
}): Promise<ActionResult<AdminExperienceRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const payload = {
    company: input.company.trim(),
    role: input.role.trim(),
    period: input.period.trim(),
    highlights: parseLines(input.highlights_raw),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_visible: input.is_visible,
  };

  if (!payload.company || !payload.role || !payload.period) {
    return { ok: false, message: "Company, role, and period are required." };
  }

  const query = input.id
    ? auth.supabase
        .from("portfolio_experience")
        .update(payload)
        .eq("id", input.id)
    : auth.supabase.from("portfolio_experience").insert(payload);

  const { data, error } = await query
    .select("id, company, role, period, highlights, sort_order, is_visible")
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: input.id ? "Experience updated." : "Experience added.",
    data: data as AdminExperienceRow,
  };
}

export async function deleteExperienceAction(
  id: number,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("portfolio_experience")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return { ok: true, message: "Experience deleted." };
}

export async function saveProjectAction(input: {
  id?: number;
  name: string;
  stack: string;
  github_url: string;
  live_url: string;
  highlights_raw: string;
  sort_order: number;
  is_visible: boolean;
}): Promise<ActionResult<AdminProjectRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const payload = {
    name: input.name.trim(),
    stack: input.stack.trim(),
    github_url: input.github_url.trim() || null,
    live_url: input.live_url.trim() || null,
    highlights: parseLines(input.highlights_raw),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_visible: input.is_visible,
  };

  if (!payload.name || !payload.stack) {
    return { ok: false, message: "Project name and stack are required." };
  }

  const query = input.id
    ? auth.supabase
        .from("portfolio_projects")
        .update(payload)
        .eq("id", input.id)
    : auth.supabase.from("portfolio_projects").insert(payload);

  const { data, error } = await query
    .select(
      "id, name, stack, github_url, live_url, highlights, sort_order, is_visible",
    )
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: input.id ? "Project updated." : "Project added.",
    data: data as AdminProjectRow,
  };
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("portfolio_projects")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return { ok: true, message: "Project deleted." };
}

export async function saveSkillAction(input: {
  id?: number;
  category: string;
  items: string;
  sort_order: number;
  is_visible: boolean;
}): Promise<ActionResult<AdminSkillRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const payload = {
    category: input.category.trim(),
    items: input.items.trim(),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_visible: input.is_visible,
  };

  if (!payload.category || !payload.items) {
    return { ok: false, message: "Category and skills list are required." };
  }

  const query = input.id
    ? auth.supabase
        .from("portfolio_skills")
        .update(payload)
        .eq("id", input.id)
    : auth.supabase.from("portfolio_skills").insert(payload);

  const { data, error } = await query
    .select("id, category, items, sort_order, is_visible")
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: input.id ? "Skill group updated." : "Skill group added.",
    data: data as AdminSkillRow,
  };
}

export async function deleteSkillAction(id: number): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("portfolio_skills")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return { ok: true, message: "Skill group deleted." };
}

export async function saveEducationAction(input: {
  id?: number;
  institution: string;
  degree: string;
  year: string;
  sort_order: number;
  is_visible: boolean;
}): Promise<ActionResult<AdminEducationRow>> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const payload = {
    institution: input.institution.trim(),
    degree: input.degree.trim(),
    year: input.year.trim(),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_visible: input.is_visible,
  };

  if (!payload.institution || !payload.degree || !payload.year) {
    return {
      ok: false,
      message: "Institution, degree, and year are required.",
    };
  }

  const query = input.id
    ? auth.supabase
        .from("portfolio_education")
        .update(payload)
        .eq("id", input.id)
    : auth.supabase.from("portfolio_education").insert(payload);

  const { data, error } = await query
    .select("id, institution, degree, year, sort_order, is_visible")
    .single();

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return {
    ok: true,
    message: input.id ? "Education updated." : "Education added.",
    data: data as AdminEducationRow,
  };
}

export async function deleteEducationAction(id: number): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("portfolio_education")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("portfolio");
  return { ok: true, message: "Education deleted." };
}

export async function refreshPortfolioCacheAction(): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth) {
    return { ok: false, message: "Unauthorized." };
  }

  updateTag("portfolio");
  return { ok: true, message: "Portfolio cache refreshed." };
}
