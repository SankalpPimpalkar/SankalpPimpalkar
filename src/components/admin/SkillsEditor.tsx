"use client";

import { useState, type FormEvent } from "react";
import {
  deleteEducationAction,
  deleteSkillAction,
  saveEducationAction,
  saveSkillAction,
} from "@/app/internal-studio/actions";
import type {
  AdminEducationRow,
  AdminSkillRow,
} from "@/app/internal-studio/types";

const inputClass =
  "w-full border border-[#d6d4cc] bg-white px-3 py-1.5 text-[15px] text-[#141413] outline-none focus:border-[#141413]";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";
const primaryButtonClass =
  "cursor-pointer border border-[#141413] bg-[#141413] px-4 py-1.5 text-sm text-[#fdfdfc] hover:bg-[#2c2c29] disabled:opacity-60";

function sortRows<T extends { sort_order: number; id: number }>(rows: T[]) {
  return [...rows].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

function SkillForm({
  initial,
  onSave,
  onDelete,
}: {
  initial?: AdminSkillRow;
  onSave: (row: AdminSkillRow) => void;
  onDelete?: (id: number) => void;
}) {
  const [category, setCategory] = useState(initial?.category ?? "");
  const [items, setItems] = useState(initial?.items ?? "");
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

    const result = await saveSkillAction({
      id: initial?.id,
      category,
      items,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    });

    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onSave(result.data);
      if (!initial) {
        setCategory("");
        setItems("");
        setSortOrder(0);
        setIsVisible(true);
      }
    }
    setBusy(false);
  }

  async function handleDelete() {
    if (!initial || !onDelete) return;
    if (!window.confirm(`Delete skill category "${initial.category}"?`)) return;
    setBusy(true);
    const result = await deleteSkillAction(initial.id);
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
          <label className={labelClass}>Category</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Skills (comma-separated)</label>
          <input
            value={items}
            onChange={(e) => setItems(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-4 text-sm text-[#4a4945]">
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

        <div className="flex items-center gap-4">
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
            {busy ? "Saving..." : initial ? "Save" : "Add category"}
          </button>
        </div>
      </div>
    </form>
  );
}

function EducationForm({
  initial,
  onSave,
  onDelete,
}: {
  initial?: AdminEducationRow;
  onSave: (row: AdminEducationRow) => void;
  onDelete?: (id: number) => void;
}) {
  const [institution, setInstitution] = useState(initial?.institution ?? "");
  const [degree, setDegree] = useState(initial?.degree ?? "");
  const [year, setYear] = useState(initial?.year ?? "");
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

    const result = await saveEducationAction({
      id: initial?.id,
      institution,
      degree,
      year,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    });

    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok && result.data) {
      onSave(result.data);
      if (!initial) {
        setInstitution("");
        setDegree("");
        setYear("");
        setSortOrder(0);
        setIsVisible(true);
      }
    }
    setBusy(false);
  }

  async function handleDelete() {
    if (!initial || !onDelete) return;
    if (!window.confirm(`Delete education at "${initial.institution}"?`)) return;
    setBusy(true);
    const result = await deleteEducationAction(initial.id);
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
          <label className={labelClass}>Institution</label>
          <input
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Degree</label>
          <input
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Year</label>
          <input
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-4 text-sm text-[#4a4945]">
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

        <div className="flex items-center gap-4">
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
            {busy ? "Saving..." : initial ? "Save" : "Add education"}
          </button>
        </div>
      </div>
    </form>
  );
}

interface SkillsEditorProps {
  skills: AdminSkillRow[];
  education: AdminEducationRow[];
  onUpdateSkills: (next: AdminSkillRow[]) => void;
  onUpdateEducation: (next: AdminEducationRow[]) => void;
}

export function SkillsEditor({
  skills,
  education,
  onUpdateSkills,
  onUpdateEducation,
}: SkillsEditorProps) {
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Technical Skills ({skills.length})
        </h2>
        {skills.map((item) => (
          <SkillForm
            key={item.id}
            initial={item}
            onSave={(saved) =>
              onUpdateSkills(
                sortRows(
                  skills.map((row) => (row.id === saved.id ? saved : row)),
                ),
              )
            }
            onDelete={(id) =>
              onUpdateSkills(skills.filter((row) => row.id !== id))
            }
          />
        ))}
        <SkillForm
          onSave={(created) => onUpdateSkills(sortRows([...skills, created]))}
        />
      </section>

      <section className="space-y-4 border-t border-[#e5e4df] pt-8">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
          Education ({education.length})
        </h2>
        {education.map((item) => (
          <EducationForm
            key={item.id}
            initial={item}
            onSave={(saved) =>
              onUpdateEducation(
                sortRows(
                  education.map((row) => (row.id === saved.id ? saved : row)),
                ),
              )
            }
            onDelete={(id) =>
              onUpdateEducation(education.filter((row) => row.id !== id))
            }
          />
        ))}
        <EducationForm
          onSave={(created) =>
            onUpdateEducation(sortRows([...education, created]))
          }
        />
      </section>
    </div>
  );
}
