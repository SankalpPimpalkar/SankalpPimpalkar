"use client";

import { useState, type FormEvent } from "react";
import {
  deleteProjectAction,
  saveProjectAction,
} from "@/app/internal-studio/actions";
import type { AdminProjectRow } from "@/app/internal-studio/types";

const inputClass =
  "w-full border border-[#d6d4cc] bg-white px-3 py-1.5 text-[15px] text-[#141413] outline-none focus:border-[#141413]";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";
const primaryButtonClass =
  "cursor-pointer border border-[#141413] bg-[#141413] px-4 py-1.5 text-sm text-[#fdfdfc] hover:bg-[#2c2c29] disabled:opacity-60";

interface ProjectsEditorProps {
  items: AdminProjectRow[];
  onUpdate: (next: AdminProjectRow[]) => void;
}

function sortRows(rows: AdminProjectRow[]) {
  return [...rows].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

function ProjectForm({
  initial,
  onSave,
  onDelete,
}: {
  initial?: AdminProjectRow;
  onSave: (row: AdminProjectRow) => void;
  onDelete?: (id: number) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [stack, setStack] = useState(initial?.stack ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? "");
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? "");
  const [highlightsRaw, setHighlightsRaw] = useState(
    initial?.highlights.join("\n") ?? "",
  );
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? 0);
  const [isVisible, setIsVisible] = useState(initial?.is_visible ?? true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setIsError(false);

    const result = await saveProjectAction({
      id: initial?.id,
      name,
      stack,
      github_url: githubUrl,
      live_url: liveUrl,
      highlights_raw: highlightsRaw,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    });

    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onSave(result.data);
      if (!initial) {
        setName("");
        setStack("");
        setLiveUrl("");
        setGithubUrl("");
        setHighlightsRaw("");
        setSortOrder(0);
        setIsVisible(true);
      }
    }
    setBusy(false);
  }

  async function handleDelete() {
    if (!initial || !onDelete) return;
    if (!window.confirm(`Delete project "${initial.name}"?`)) return;
    setBusy(true);
    const result = await deleteProjectAction(initial.id);
    if (result.ok) {
      onDelete(initial.id);
    } else {
      setIsError(true);
      setMessage(result.message);
    }
    setBusy(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 border border-[#e5e4df] bg-white/60 p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Project Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Tech Stack</label>
          <input
            value={stack}
            onChange={(e) => setStack(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Live URL (optional)</label>
          <input
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://..."
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>GitHub URL (optional)</label>
          <input
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/..."
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Highlights (one bullet per line)</label>
        <textarea
          rows={4}
          value={highlightsRaw}
          onChange={(e) => setHighlightsRaw(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-4 text-sm text-[#4a4945]">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            Visible
          </label>
          <label className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-[0.1em] text-[#5c5b56]">
              Order
            </span>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-16 border border-[#d6d4cc] bg-white px-2 py-1 text-sm text-[#141413]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {message && (
            <p
              className={`text-sm ${isError ? "text-[#8c3a32]" : "text-[#4a4945]"}`}
            >
              {message}
            </p>
          )}
          {initial && onDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="cursor-pointer text-xs text-[#8c3a32] underline underline-offset-[3px] hover:opacity-80"
            >
              Delete
            </button>
          )}
          <button type="submit" disabled={busy} className={primaryButtonClass}>
            {busy ? "Saving..." : initial ? "Save" : "Add project"}
          </button>
        </div>
      </div>
    </form>
  );
}

export function ProjectsEditor({ items, onUpdate }: ProjectsEditorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Projects ({items.length})
        </h2>
        {items.map((item) => (
          <ProjectForm
            key={item.id}
            initial={item}
            onSave={(saved) =>
              onUpdate(
                sortRows(items.map((row) => (row.id === saved.id ? saved : row))),
              )
            }
            onDelete={(id) => onUpdate(items.filter((row) => row.id !== id))}
          />
        ))}
      </section>

      <section className="space-y-4 border-t border-[#e5e4df] pt-8">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Add Project
        </h2>
        <ProjectForm
          onSave={(created) => onUpdate(sortRows([...items, created]))}
        />
      </section>
    </div>
  );
}
