"use client";

import { useState, type FormEvent } from "react";
import {
  deleteExperienceAction,
  saveExperienceAction,
} from "@/app/internal-studio/actions";
import type { AdminExperienceRow } from "@/app/internal-studio/types";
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={adminLabelClass}>Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div>
          <label className={adminLabelClass}>Role</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div>
          <label className={adminLabelClass}>Period</label>
          <input
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={adminInputClass}
            required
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
          {busy ? "Saving..." : initial ? "Save changes" : "Add experience"}
        </button>
      </div>
    </form>
  );
}

export function ExperienceEditor({ items, onUpdate }: ExperienceEditorProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Experience ({items.length})
        </h2>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className={adminAddButtonClass}
        >
          {showAdd ? "Close" : "+ Add role"}
        </button>
      </div>

      {showAdd && (
        <div className="rounded-lg border border-[#141413] bg-white p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
            New Experience
          </p>
          <ExperienceForm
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
            title={item.company}
            subtitle={`${item.role} · ${item.period}`}
            order={item.sort_order}
            isVisible={item.is_visible}
            isOpen={openId === item.id}
            onToggle={() =>
              setOpenId((prev) => (prev === item.id ? null : item.id))
            }
          >
            <ExperienceForm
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
            No experience entries yet. Tap &ldquo;+ Add role&rdquo; to create one.
          </p>
        )}
      </div>
    </section>
  );
}
