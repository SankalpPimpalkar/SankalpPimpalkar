import type { Metadata } from "next";
import { io } from "next/cache";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import {
  profile as fallbackProfile,
  seo as fallbackSeo,
} from "@/data/portfolio";
import {
  ADMIN_REWRITE_HEADER,
  getAdminRewriteToken,
  isAuthorizedAdminEmail,
} from "@/lib/adminConfig";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  AdminEducationRow,
  AdminExperienceRow,
  AdminInitialData,
  AdminLinkRow,
  AdminProfileRow,
  AdminProjectRow,
  AdminSkillRow,
} from "./types";

export const metadata: Metadata = {
  title: "Studio",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

type SearchParamsPromise = Promise<{ error?: string | string[] }>;

async function AdminSessionGate({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  await io();

  const headerStore = await headers();
  const rewriteToken = headerStore.get(ADMIN_REWRITE_HEADER);

  if (rewriteToken !== getAdminRewriteToken()) {
    notFound();
  }

  const resolvedParams = await searchParams;
  const errorParam = Array.isArray(resolvedParams.error)
    ? resolvedParams.error[0]
    : resolvedParams.error;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAuthorizedAdminEmail(user.email)) {
    return (
      <AdminLoginView error={errorParam} currentEmail={user?.email ?? null} />
    );
  }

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
        "id, name, role, location, email, site_url, summary, resume_path, image_path, seo_title, seo_description, twitter_handle, seo_keywords",
      )
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("portfolio_links")
      .select("id, label, href, external, is_resume, sort_order, is_visible")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("portfolio_experience")
      .select("id, company, role, period, highlights, sort_order, is_visible")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("portfolio_projects")
      .select(
        "id, name, stack, github_url, live_url, highlights, sort_order, is_visible",
      )
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("portfolio_skills")
      .select("id, category, items, sort_order, is_visible")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("portfolio_education")
      .select("id, institution, degree, year, sort_order, is_visible")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  const fallbackAdminProfile: AdminProfileRow = {
    id: 1,
    name: fallbackProfile.name,
    role: fallbackProfile.role,
    location: fallbackProfile.location,
    email: fallbackProfile.email,
    site_url: fallbackProfile.siteUrl,
    summary: fallbackProfile.summary,
    resume_path: null,
    image_path: null,
    seo_title: fallbackSeo.title,
    seo_description: fallbackSeo.description,
    twitter_handle: fallbackSeo.twitterHandle,
    seo_keywords: fallbackSeo.keywords,
  };

  const initialData: AdminInitialData = {
    profile: (profileRes.data as AdminProfileRow | null) ?? fallbackAdminProfile,
    links: (linksRes.data as AdminLinkRow[] | null) ?? [],
    experience: (experienceRes.data as AdminExperienceRow[] | null) ?? [],
    projects: (projectsRes.data as AdminProjectRow[] | null) ?? [],
    skills: (skillsRes.data as AdminSkillRow[] | null) ?? [],
    education: (educationRes.data as AdminEducationRow[] | null) ?? [],
  };

  return <AdminDashboard initialData={initialData} adminEmail={user.email!} />;
}

export default function InternalStudioPage(props: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <main className="mx-auto max-w-[54rem] px-4 pt-6 pb-28 sm:px-6 sm:py-16">
      <Suspense
        fallback={
          <p className="text-sm italic text-[#5c5b56]">Loading studio...</p>
        }
      >
        <AdminSessionGate searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
