"use client";

import { useState, type FormEvent } from "react";
import {
  deleteExperienceAction,
  saveExperienceAction,
} from "@/app/internal-studio/actions";
import type { AdminExperienceRow } from "@/app/internal-studio/types";

const inputClass =
  "w-full border border-[#d6d4cc] bg-white px-3 py-1.5 text-[15px] text-[#141413] outline-none focus:border-[#141413]";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";
const primaryButtonClass =
  "cursor-pointer border border-[#141413] bg-[#141413] px-4 py-1.5 text-sm text-[#fdfdfc] hover:bg-[#2c2c29] disabled:opacity-60";

interface ExperienceEditorProps {
  items: AdminExperienceRow[];
  onUpdate: (next: AdminExperienceRow[]) => void;
}

function sortRows(rows: AdminExperienceRow[]) {
  return [...rows].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

function ExperienceForm({
  initial,
  onSave,
  onDelete,
}: {
  initial?: AdminExperienceRow;
  onSave: (row: AdminExperienceRow) => void;
  onDelete?: (id: number) => void;
}) {
  const [company, setCompany] = useState(initial?.company ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [period, setPeriod] = useState(initial?.period ?? "");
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

    const result = await saveExperienceAction({
      id: initial?.id,
      company,
      role,
      period,
      highlights_raw: highlightsRaw,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    });

    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onSave(result.data);
      if (!initial) {
        setCompany("");
        setRole("");
        setPeriod("");
        setHighlightsRaw("");
        setSortOrder(0);
        setIsVisible(true);
      }
    }
    setBusy(false);
  }

  async function handleDelete() {
    if (!initial || !onDelete) return;
    if (!window.confirm(`Delete experience at "${initial.company}"?`)) return;
    setBusy(true);
    const result = await deleteExperienceAction(initial.id);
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
          <label className={labelClass}>Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Role</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Period</label>
          <input
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={inputClass}
            required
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
            {busy ? "Saving..." : initial ? "Save" : "Add experience"}
          </button>
        </div>
      </div>
    </form>
  );
}

export function ExperienceEditor({ items, onUpdate }: ExperienceEditorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Experience Entries ({items.length})
        </h2>
        {items.map((item) => (
          <ExperienceForm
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
          Add Experience
        </h2>
        <ExperienceForm
          onSave={(created) => onUpdate(sortRows([...items, created]))}
        />
      </section>
    </div>
  );
}
