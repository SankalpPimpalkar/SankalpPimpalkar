"use client";

import { useState, type FormEvent } from "react";
import {
  deleteProjectAction,
  saveProjectAction,
} from "@/app/internal-studio/actions";
import type { AdminProjectRow } from "@/app/internal-studio/types";
import {
  adminAddButtonClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButtonClass,
  CollapsibleCard,
  InlineConfirmDelete,
  OrderStepper,
  StatusNotice,
  ToggleChip,
} from "./ui";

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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={adminLabelClass}>Project Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div>
          <label className={adminLabelClass}>Tech Stack</label>
          <input
            value={stack}
            onChange={(e) => setStack(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={adminLabelClass}>Live URL (optional)</label>
          <input
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://..."
            className={adminInputClass}
          />
        </div>
        <div>
          <label className={adminLabelClass}>GitHub URL (optional)</label>
          <input
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/..."
            className={adminInputClass}
          />
        </div>
      </div>

      <div>
        <label className={adminLabelClass}>
          Highlights (one bullet per line)
        </label>
        <textarea
          rows={5}
          value={highlightsRaw}
          onChange={(e) => setHighlightsRaw(e.target.value)}
          className={adminInputClass}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleChip
          checked={isVisible}
          onChange={setIsVisible}
          label="Visible"
        />
        <OrderStepper value={sortOrder} onChange={setSortOrder} />
      </div>

      {message && <StatusNotice message={message} isError={isError} />}

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        {initial && onDelete ? (
          <InlineConfirmDelete disabled={busy} onConfirm={handleDelete} />
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={busy}
          className={adminPrimaryButtonClass}
        >
          {busy ? "Saving..." : initial ? "Save changes" : "Add project"}
        </button>
      </div>
    </form>
  );
}

export function ProjectsEditor({ items, onUpdate }: ProjectsEditorProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Projects ({items.length})
        </h2>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className={adminAddButtonClass}
        >
          {showAdd ? "Close" : "+ Add project"}
        </button>
      </div>

      {showAdd && (
        <div className="rounded-lg border border-[#141413] bg-white p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
            New Project
          </p>
          <ProjectForm
            onSave={(created) => {
              onUpdate(sortRows([...items, created]));
              setShowAdd(false);
            }}
          />
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <CollapsibleCard
            key={item.id}
            title={item.name}
            subtitle={item.stack}
            order={item.sort_order}
            isVisible={item.is_visible}
            isOpen={openId === item.id}
            onToggle={() =>
              setOpenId((prev) => (prev === item.id ? null : item.id))
            }
          >
            <ProjectForm
              initial={item}
              onSave={(saved) =>
                onUpdate(
                  sortRows(
                    items.map((row) => (row.id === saved.id ? saved : row)),
                  ),
                )
              }
              onDelete={(id) => {
                onUpdate(items.filter((row) => row.id !== id));
                setOpenId(null);
              }}
            />
          </CollapsibleCard>
        ))}

        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-[#d6d4cc] px-4 py-6 text-center text-sm italic text-[#5c5b56]">
            No projects yet. Tap &ldquo;+ Add project&rdquo; to create one.
          </p>
        )}
      </div>
    </section>
  );
}
