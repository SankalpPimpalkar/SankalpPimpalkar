"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  saveProfileAction,
  updateStoragePathAction,
} from "@/app/internal-studio/actions";
import type { AdminProfileRow } from "@/app/internal-studio/types";
import {
  createBrowserSupabaseClient,
  STORAGE_BUCKET,
} from "@/lib/supabase/client";

const inputClass =
  "w-full border border-[#d6d4cc] bg-white px-3 py-2 text-[15px] text-[#141413] outline-none focus:border-[#141413]";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";
const primaryButtonClass =
  "cursor-pointer border border-[#141413] bg-[#141413] px-4 py-2 text-sm text-[#fdfdfc] transition-colors hover:bg-[#2c2c29] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass =
  "cursor-pointer border border-[#d6d4cc] bg-white px-3 py-1.5 text-xs text-[#141413] transition-colors hover:border-[#141413] disabled:cursor-not-allowed disabled:opacity-60";

function sanitizeFilename(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9._-]/g, "");
}

interface ProfileAndFilesEditorProps {
  profile: AdminProfileRow;
  onUpdate: (next: AdminProfileRow) => void;
}

export function ProfileAndFilesEditor({
  profile,
  onUpdate,
}: ProfileAndFilesEditorProps) {
  const [form, setForm] = useState({
    name: profile.name,
    role: profile.role,
    location: profile.location,
    email: profile.email,
    site_url: profile.site_url,
    summary: profile.summary,
    seo_title: profile.seo_title,
    seo_description: profile.seo_description,
    twitter_handle: profile.twitter_handle,
    seo_keywords_raw: profile.seo_keywords.join(", "),
  });
  const [saving, setSaving] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<"resume" | "image" | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setIsError(false);

    const result = await saveProfileAction(form);
    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onUpdate(result.data);
    }
    setSaving(false);
  }

  async function handleFileUpload(
    kind: "resume" | "image",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingKind(kind);
    setMessage(null);
    setIsError(false);

    try {
      const supabase = createBrowserSupabaseClient();
      const folder = kind === "resume" ? "files" : "images";
      const safeName = sanitizeFilename(file.name) || (kind === "resume" ? "resume.pdf" : "image.png");
      const storagePath = `${folder}/${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, file, {
          upsert: true,
          contentType: file.type || undefined,
          cacheControl: "3600",
        });

      if (uploadError) {
        throw uploadError;
      }

      const dbResult = await updateStoragePathAction({ kind, storagePath });
      if (!dbResult.ok) {
        throw new Error(dbResult.message);
      }

      onUpdate({
        ...profile,
        resume_path: kind === "resume" ? storagePath : profile.resume_path,
        image_path: kind === "image" ? storagePath : profile.image_path,
      });
      setMessage(
        `${kind === "resume" ? "Resume" : "Image"} uploaded to ${STORAGE_BUCKET}/${storagePath} and live site updated.`,
      );
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingKind(null);
      event.target.value = "";
    }
  }

  async function handleClearStoragePath(kind: "resume" | "image") {
    setUploadingKind(kind);
    setMessage(null);
    setIsError(false);

    const result = await updateStoragePathAction({ kind, storagePath: null });
    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok) {
      onUpdate({
        ...profile,
        resume_path: kind === "resume" ? null : profile.resume_path,
        image_path: kind === "image" ? null : profile.image_path,
      });
    }
    setUploadingKind(null);
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Files & Images (Supabase Storage: {STORAGE_BUCKET})
        </h2>
        <div className="grid gap-6 border border-[#e5e4df] bg-white/60 p-5 sm:grid-cols-2">
          <div>
            <p className={labelClass}>Resume PDF (files/)</p>
            <p className="mb-3 break-all text-sm text-[#4a4945]">
              Current:{" "}
              <span className="italic">
                {profile.resume_path || "Local fallback (/Sankalp_Pimpalkar_Resume.pdf)"}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className={secondaryButtonClass}>
                {uploadingKind === "resume" ? "Uploading..." : "Upload PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={uploadingKind !== null}
                  onChange={(e) => handleFileUpload("resume", e)}
                  className="sr-only"
                />
              </label>
              {profile.resume_path && (
                <button
                  type="button"
                  disabled={uploadingKind !== null}
                  onClick={() => handleClearStoragePath("resume")}
                  className="cursor-pointer text-xs text-[#5c5b56] underline decoration-[#b8b6ae] underline-offset-[3px] hover:text-[#141413]"
                >
                  Use local fallback
                </button>
              )}
            </div>
          </div>

          <div>
            <p className={labelClass}>Profile / SEO Image (images/)</p>
            <p className="mb-3 break-all text-sm text-[#4a4945]">
              Current:{" "}
              <span className="italic">
                {profile.image_path || "None (used in OpenGraph / JSON-LD)"}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className={secondaryButtonClass}>
                {uploadingKind === "image" ? "Uploading..." : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
                  disabled={uploadingKind !== null}
                  onChange={(e) => handleFileUpload("image", e)}
                  className="sr-only"
                />
              </label>
              {profile.image_path && (
                <button
                  type="button"
                  disabled={uploadingKind !== null}
                  onClick={() => handleClearStoragePath("image")}
                  className="cursor-pointer text-xs text-[#5c5b56] underline decoration-[#b8b6ae] underline-offset-[3px] hover:text-[#141413]"
                >
                  Clear image
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#e5e4df] pt-8">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Profile, Headline & Summary
        </h2>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={labelClass}>
                Name
              </label>
              <input
                id="profile-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="profile-role" className={labelClass}>
                Headline / Role
              </label>
              <input
                id="profile-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="profile-location" className={labelClass}>
                Location
              </label>
              <input
                id="profile-location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="profile-email" className={labelClass}>
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="profile-site-url" className={labelClass}>
                Site URL
              </label>
              <input
                id="profile-site-url"
                value={form.site_url}
                onChange={(e) => setForm({ ...form, site_url: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-summary" className={labelClass}>
              Summary
            </label>
            <textarea
              id="profile-summary"
              rows={4}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={inputClass}
              required
            />
          </div>

          <div className="border-t border-[#e5e4df] pt-6">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
              SEO Metadata
            </h3>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="seo-title" className={labelClass}>
                    Meta Title
                  </label>
                  <input
                    id="seo-title"
                    value={form.seo_title}
                    onChange={(e) =>
                      setForm({ ...form, seo_title: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="twitter-handle" className={labelClass}>
                    Twitter / X Handle
                  </label>
                  <input
                    id="twitter-handle"
                    value={form.twitter_handle}
                    onChange={(e) =>
                      setForm({ ...form, twitter_handle: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="seo-description" className={labelClass}>
                  Meta Description
                </label>
                <textarea
                  id="seo-description"
                  rows={2}
                  value={form.seo_description}
                  onChange={(e) =>
                    setForm({ ...form, seo_description: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="seo-keywords" className={labelClass}>
                  Keywords (comma-separated)
                </label>
                <textarea
                  id="seo-keywords"
                  rows={2}
                  value={form.seo_keywords_raw}
                  onChange={(e) =>
                    setForm({ ...form, seo_keywords_raw: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
            {message && (
              <p
                className={`text-sm ${isError ? "text-[#8c3a32]" : "text-[#4a4945]"}`}
              >
                {message}
              </p>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
