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
import {
  adminInputClass,
  adminLabelClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
  StatusNotice,
} from "./ui";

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
  const [showSeo, setShowSeo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<"resume" | "image" | null>(
    null,
  );
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const [fileError, setFileError] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState(false);

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setProfileMessage(null);
    setProfileError(false);

    const result = await saveProfileAction(form);
    setProfileError(!result.ok);
    setProfileMessage(result.message);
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
    setFileMessage(null);
    setFileError(false);

    try {
      const supabase = createBrowserSupabaseClient();
      const folder = kind === "resume" ? "files" : "images";
      const safeName =
        sanitizeFilename(file.name) ||
        (kind === "resume" ? "resume.pdf" : "image.png");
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
      setFileMessage(
        `${kind === "resume" ? "Resume" : "Image"} uploaded to ${STORAGE_BUCKET}/${storagePath}.`,
      );
    } catch (err) {
      setFileError(true);
      setFileMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingKind(null);
      event.target.value = "";
    }
  }

  async function handleClearStoragePath(kind: "resume" | "image") {
    setUploadingKind(kind);
    setFileMessage(null);
    setFileError(false);

    const result = await updateStoragePathAction({ kind, storagePath: null });
    setFileError(!result.ok);
    setFileMessage(result.message);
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
    <div className="space-y-8 sm:space-y-10">
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Files & Images
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="rounded-lg border border-[#e5e4df] bg-white p-4">
            <p className={adminLabelClass}>Resume PDF (files/)</p>
            <p className="mb-3 break-all text-sm text-[#4a4945]">
              {profile.resume_path ||
                "Local fallback (/Sankalp_Pimpalkar_Resume.pdf)"}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <label className={`${adminSecondaryButtonClass} w-full sm:w-auto`}>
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
                  className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center justify-center text-xs text-[#5c5b56] underline decoration-[#b8b6ae] underline-offset-[3px] hover:text-[#141413] sm:min-h-0"
                >
                  Use local fallback
                </button>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[#e5e4df] bg-white p-4">
            <p className={adminLabelClass}>Profile / SEO Image (images/)</p>
            <p className="mb-3 break-all text-sm text-[#4a4945]">
              {profile.image_path || "None (used in OpenGraph / JSON-LD)"}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <label className={`${adminSecondaryButtonClass} w-full sm:w-auto`}>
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
                  className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center justify-center text-xs text-[#5c5b56] underline decoration-[#b8b6ae] underline-offset-[3px] hover:text-[#141413] sm:min-h-0"
                >
                  Clear image
                </button>
              )}
            </div>
          </div>
        </div>

        {fileMessage && <StatusNotice message={fileMessage} isError={fileError} />}
      </section>

      <section className="border-t border-[#e5e4df] pt-6 sm:pt-8">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Profile, Headline & Summary
        </h2>

        <form onSubmit={handleSaveProfile} className="space-y-4 sm:space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={adminLabelClass}>
                Name
              </label>
              <input
                id="profile-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={adminInputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="profile-role" className={adminLabelClass}>
                Headline / Role
              </label>
              <input
                id="profile-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={adminInputClass}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="profile-location" className={adminLabelClass}>
                Location
              </label>
              <input
                id="profile-location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={adminInputClass}
              />
            </div>
            <div>
              <label htmlFor="profile-email" className={adminLabelClass}>
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                autoCapitalize="none"
                autoCorrect="off"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={adminInputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="profile-site-url" className={adminLabelClass}>
                Site URL
              </label>
              <input
                id="profile-site-url"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                value={form.site_url}
                onChange={(e) => setForm({ ...form, site_url: e.target.value })}
                className={adminInputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-summary" className={adminLabelClass}>
              Summary
            </label>
            <textarea
              id="profile-summary"
              rows={5}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={adminInputClass}
              required
            />
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e5e4df] bg-white">
            <button
              type="button"
              onClick={() => setShowSeo((prev) => !prev)}
              aria-expanded={showSeo}
              className="flex min-h-[52px] w-full cursor-pointer touch-manipulation items-center justify-between px-4 py-3 text-left transition-colors active:bg-[#f7f6f2] sm:hover:bg-[#faf9f6]"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
                SEO Metadata
              </span>
              <span className="text-xs font-medium text-[#141413]">
                {showSeo ? "Hide" : "Edit"}
              </span>
            </button>

            {showSeo && (
              <div className="space-y-4 border-t border-[#efeee9] bg-[#fdfdfc] p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="seo-title" className={adminLabelClass}>
                      Meta Title
                    </label>
                    <input
                      id="seo-title"
                      value={form.seo_title}
                      onChange={(e) =>
                        setForm({ ...form, seo_title: e.target.value })
                      }
                      className={adminInputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="twitter-handle" className={adminLabelClass}>
                      Twitter / X Handle
                    </label>
                    <input
                      id="twitter-handle"
                      autoCapitalize="none"
                      autoCorrect="off"
                      value={form.twitter_handle}
                      onChange={(e) =>
                        setForm({ ...form, twitter_handle: e.target.value })
                      }
                      className={adminInputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="seo-description" className={adminLabelClass}>
                    Meta Description
                  </label>
                  <textarea
                    id="seo-description"
                    rows={3}
                    value={form.seo_description}
                    onChange={(e) =>
                      setForm({ ...form, seo_description: e.target.value })
                    }
                    className={adminInputClass}
                  />
                </div>
                <div>
                  <label htmlFor="seo-keywords" className={adminLabelClass}>
                    Keywords (comma-separated)
                  </label>
                  <textarea
                    id="seo-keywords"
                    rows={3}
                    value={form.seo_keywords_raw}
                    onChange={(e) =>
                      setForm({ ...form, seo_keywords_raw: e.target.value })
                    }
                    className={adminInputClass}
                  />
                </div>
              </div>
            )}
          </div>

          {profileMessage && (
            <StatusNotice message={profileMessage} isError={profileError} />
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={saving}
              className={adminPrimaryButtonClass}
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
