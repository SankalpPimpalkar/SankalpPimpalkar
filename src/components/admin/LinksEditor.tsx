"use client";

import { useState, type FormEvent } from "react";
import {
  deleteLinkAction,
  saveLinkAction,
} from "@/app/internal-studio/actions";
import type { AdminLinkRow } from "@/app/internal-studio/types";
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={adminLabelClass}>Label</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className={adminLabelClass}>URL / Mailto</label>
          <input
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            value={href}
            onChange={(e) => setHref(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ToggleChip
          checked={external}
          onChange={setExternal}
          label="External tab"
        />
        <ToggleChip
          checked={isResume}
          onChange={setIsResume}
          label="Uses resume PDF"
        />
        <ToggleChip
          checked={isVisible}
          onChange={setIsVisible}
          label="Visible"
        />
      </div>

      <div className="flex items-center">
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
          {busy ? "Saving..." : initial ? "Save link" : "Add link"}
        </button>
      </div>
    </form>
  );
}

export function LinksEditor({ items, onUpdate }: LinksEditorProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Links ({items.length})
        </h2>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className={adminAddButtonClass}
        >
          {showAdd ? "Close" : "+ Add link"}
        </button>
      </div>

      {showAdd && (
        <div className="rounded-lg border border-[#141413] bg-white p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
            New Link
          </p>
          <LinkForm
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
            title={item.label}
            subtitle={item.href}
            order={item.sort_order}
            isVisible={item.is_visible}
            isOpen={openId === item.id}
            onToggle={() =>
              setOpenId((prev) => (prev === item.id ? null : item.id))
            }
          >
            <LinkForm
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
            No links yet. Tap &ldquo;+ Add link&rdquo; to create one.
          </p>
        )}
      </div>
    </section>
  );
}
