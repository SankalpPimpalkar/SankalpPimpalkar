"use client";

import { useState, type FormEvent } from "react";
import {
  deleteLinkAction,
  saveLinkAction,
} from "@/app/internal-studio/actions";
import type { AdminLinkRow } from "@/app/internal-studio/types";

const inputClass =
  "w-full border border-[#d6d4cc] bg-white px-3 py-1.5 text-[15px] text-[#141413] outline-none focus:border-[#141413]";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";
const primaryButtonClass =
  "cursor-pointer border border-[#141413] bg-[#141413] px-4 py-1.5 text-sm text-[#fdfdfc] hover:bg-[#2c2c29] disabled:opacity-60";

interface LinksEditorProps {
  items: AdminLinkRow[];
  onUpdate: (next: AdminLinkRow[]) => void;
}

function sortRows(rows: AdminLinkRow[]) {
  return [...rows].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

function LinkForm({
  initial,
  onSave,
  onDelete,
}: {
  initial?: AdminLinkRow;
  onSave: (row: AdminLinkRow) => void;
  onDelete?: (id: number) => void;
}) {
  const [label, setLabel] = useState(initial?.label ?? "");
  const [href, setHref] = useState(initial?.href ?? "");
  const [external, setExternal] = useState(initial?.external ?? true);
  const [isResume, setIsResume] = useState(initial?.is_resume ?? false);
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

    const result = await saveLinkAction({
      id: initial?.id,
      label,
      href,
      external,
      is_resume: isResume,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    });

    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onSave(result.data);
      if (!initial) {
        setLabel("");
        setHref("");
        setExternal(true);
        setIsResume(false);
        setSortOrder(0);
        setIsVisible(true);
      }
    }
    setBusy(false);
  }

  async function handleDelete() {
    if (!initial || !onDelete) return;
    if (!window.confirm(`Delete link "${initial.label}"?`)) return;
    setBusy(true);
    const result = await deleteLinkAction(initial.id);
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
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Label</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>URL / Mailto</label>
          <input
            value={href}
            onChange={(e) => setHref(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-sm text-[#4a4945]">
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={external}
            onChange={(e) => setExternal(e.target.checked)}
          />
          External tab
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={isResume}
            onChange={(e) => setIsResume(e.target.checked)}
          />
          Uses uploaded resume PDF
        </label>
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

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? "Saving..." : initial ? "Save link" : "Add link"}
        </button>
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
        {message && (
          <p
            className={`text-sm ${isError ? "text-[#8c3a32]" : "text-[#4a4945]"}`}
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}

export function LinksEditor({ items, onUpdate }: LinksEditorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Existing Links ({items.length})
        </h2>
        {items.map((item) => (
          <LinkForm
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
          Add New Link
        </h2>
        <LinkForm onSave={(created) => onUpdate(sortRows([...items, created]))} />
      </section>
    </div>
  );
}
