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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={adminLabelClass}>Category</label>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={adminInputClass}
          required
        />
      </div>
      <div>
        <label className={adminLabelClass}>Skills (comma-separated)</label>
        <textarea
          rows={3}
          value={items}
          onChange={(e) => setItems(e.target.value)}
          className={adminInputClass}
          required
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
          {busy ? "Saving..." : initial ? "Save changes" : "Add category"}
        </button>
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={adminLabelClass}>Institution</label>
          <input
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div>
          <label className={adminLabelClass}>Degree</label>
          <input
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
        <div>
          <label className={adminLabelClass}>Year</label>
          <input
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={adminInputClass}
            required
          />
        </div>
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
          {busy ? "Saving..." : initial ? "Save changes" : "Add education"}
        </button>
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
  const [openSkillId, setOpenSkillId] = useState<number | null>(null);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [openEduId, setOpenEduId] = useState<number | null>(null);
  const [showAddEdu, setShowAddEdu] = useState(false);

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
            Technical Skills ({skills.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddSkill((prev) => !prev)}
            className={adminAddButtonClass}
          >
            {showAddSkill ? "Close" : "+ Add skill"}
          </button>
        </div>

        {showAddSkill && (
          <div className="rounded-lg border border-[#141413] bg-white p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
              New Skill Category
            </p>
            <SkillForm
              onSave={(created) => {
                onUpdateSkills(sortRows([...skills, created]));
                setShowAddSkill(false);
              }}
            />
          </div>
        )}

        <div className="space-y-3">
          {skills.map((item) => (
            <CollapsibleCard
              key={item.id}
              title={item.category}
              subtitle={item.items}
              order={item.sort_order}
              isVisible={item.is_visible}
              isOpen={openSkillId === item.id}
              onToggle={() =>
                setOpenSkillId((prev) => (prev === item.id ? null : item.id))
              }
            >
              <SkillForm
                initial={item}
                onSave={(saved) =>
                  onUpdateSkills(
                    sortRows(
                      skills.map((row) => (row.id === saved.id ? saved : row)),
                    ),
                  )
                }
                onDelete={(id) => {
                  onUpdateSkills(skills.filter((row) => row.id !== id));
                  setOpenSkillId(null);
                }}
              />
            </CollapsibleCard>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-[#e5e4df] pt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
            Education ({education.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddEdu((prev) => !prev)}
            className={adminAddButtonClass}
          >
            {showAddEdu ? "Close" : "+ Add entry"}
          </button>
        </div>

        {showAddEdu && (
          <div className="rounded-lg border border-[#141413] bg-white p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b56]">
              New Education Entry
            </p>
            <EducationForm
              onSave={(created) => {
                onUpdateEducation(sortRows([...education, created]));
                setShowAddEdu(false);
              }}
            />
          </div>
        )}

        <div className="space-y-3">
          {education.map((item) => (
            <CollapsibleCard
              key={item.id}
              title={item.institution}
              subtitle={`${item.degree} · ${item.year}`}
              order={item.sort_order}
              isVisible={item.is_visible}
              isOpen={openEduId === item.id}
              onToggle={() =>
                setOpenEduId((prev) => (prev === item.id ? null : item.id))
              }
            >
              <EducationForm
                initial={item}
                onSave={(saved) =>
                  onUpdateEducation(
                    sortRows(
                      education.map((row) =>
                        row.id === saved.id ? saved : row,
                      ),
                    ),
                  )
                }
                onDelete={(id) => {
                  onUpdateEducation(education.filter((row) => row.id !== id));
                  setOpenEduId(null);
                }}
              />
            </CollapsibleCard>
          ))}
        </div>
      </section>
    </div>
  );
}
