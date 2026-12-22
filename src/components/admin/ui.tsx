"use client";

import { useState, type ReactNode } from "react";

export const adminInputClass =
  "w-full rounded-md border border-[#d6d4cc] bg-white px-3.5 py-2.5 text-base text-[#141413] outline-none transition-colors focus:border-[#141413] sm:py-2 sm:text-[15px]";

export const adminLabelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#5c5b56]";

export const adminPrimaryButtonClass =
  "inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#141413] bg-[#141413] px-5 py-2.5 text-sm font-medium text-[#fdfdfc] transition-colors hover:bg-[#2c2c29] active:bg-[#2c2c29] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[38px] sm:w-auto sm:py-2";

export const adminSecondaryButtonClass =
  "inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#d6d4cc] bg-white px-4 py-2 text-sm text-[#141413] transition-colors hover:border-[#141413] active:bg-[#f5f4ef] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[36px] sm:px-3 sm:py-1.5 sm:text-xs";

export const adminAddButtonClass =
  "inline-flex min-h-[40px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#141413] bg-white px-3.5 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#fdfdfc] active:bg-[#141413] active:text-[#fdfdfc]";

export function StatusNotice({
  message,
  isError = false,
}: {
  message: string;
  isError?: boolean;
}) {
  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-md border px-3 py-2 text-sm ${
        isError
          ? "border-[#d8b4af] bg-[#fdf6f5] text-[#8c3a32]"
          : "border-[#d6d4cc] bg-[#f7f6f2] text-[#2c2c29]"
      }`}
    >
      {message}
    </p>
  );
}

export function ToggleChip({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <label
      className={`inline-flex min-h-[40px] cursor-pointer touch-manipulation select-none items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors ${
        checked
          ? "border-[#141413] bg-[#f5f4ef] text-[#141413]"
          : "border-[#d6d4cc] bg-white text-[#5c5b56]"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[#141413]"
      />
      <span>{label}</span>
    </label>
  );
}

export function OrderStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (next: number) => void;
}) {
  const safeValue = Number.isFinite(value) ? value : 0;

  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#5c5b56]">
        Order
      </span>
      <div className="inline-flex overflow-hidden rounded-md border border-[#d6d4cc] bg-white">
        <button
          type="button"
          aria-label="Decrease order"
          onClick={() => onChange(safeValue - 1)}
          className="flex min-h-[40px] min-w-[40px] cursor-pointer touch-manipulation items-center justify-center border-r border-[#e5e4df] text-lg text-[#141413] active:bg-[#f5f4ef] sm:min-h-[34px] sm:min-w-[34px]"
        >
          -
        </button>
        <input
          type="number"
          inputMode="numeric"
          aria-label="Sort order"
          value={safeValue}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) ? parsed : 0);
          }}
          className="w-12 bg-white text-center text-base tabular-nums text-[#141413] outline-none sm:text-sm"
        />
        <button
          type="button"
          aria-label="Increase order"
          onClick={() => onChange(safeValue + 1)}
          className="flex min-h-[40px] min-w-[40px] cursor-pointer touch-manipulation items-center justify-center border-l border-[#e5e4df] text-lg text-[#141413] active:bg-[#f5f4ef] sm:min-h-[34px] sm:min-w-[34px]"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function InlineConfirmDelete({
  disabled,
  onConfirm,
}: {
  disabled: boolean;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setConfirming(false);
            onConfirm();
          }}
          className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#8c3a32] bg-[#8c3a32] px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:min-h-[34px]"
        >
          Confirm delete
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#d6d4cc] bg-white px-3 py-1.5 text-xs text-[#4a4945] hover:border-[#141413] sm:min-h-[34px]"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setConfirming(true)}
      className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center justify-center rounded-md border border-transparent px-3 py-1.5 text-xs text-[#8c3a32] underline decoration-[#d8b4af] underline-offset-[3px] hover:border-[#e8d5d2] hover:bg-[#fdf6f5] disabled:opacity-60 sm:min-h-[34px]"
    >
      Delete
    </button>
  );
}

export function CollapsibleCard({
  title,
  subtitle,
  order,
  isVisible = true,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  subtitle?: string;
  order?: number;
  isVisible?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#e5e4df] bg-white">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-h-[58px] w-full cursor-pointer touch-manipulation items-center justify-between gap-3 px-4 py-3 text-left transition-colors active:bg-[#f7f6f2] sm:hover:bg-[#faf9f6]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[15.5px] font-semibold text-[#141413]">
              {title}
            </p>
            {!isVisible && (
              <span className="rounded border border-[#d6d4cc] bg-[#f5f4ef] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5c5b56]">
                Hidden
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-xs italic text-[#5c5b56]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2.5 text-xs text-[#6b6a65]">
          {typeof order === "number" && (
            <span className="tabular-nums text-[#8a8880]">#{order}</span>
          )}
          <span className="font-medium text-[#141413]">
            {isOpen ? "Close" : "Edit"}
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-[#efeee9] bg-[#fdfdfc] p-4">
          {children}
        </div>
      )}
    </div>
  );
}
