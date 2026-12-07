"use client";

// Small building blocks shared by the event list editors (agenda, mentors, documents).

export const inputClass =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 outline-none transition focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20";

/** Swap an entry with its neighbour; returns the list unchanged at either end. */
export function move<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function IconButton({
  title,
  onClick,
  disabled,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg p-1.5 text-xs transition disabled:opacity-30 ${
        danger
          ? "text-red-400 hover:bg-red-50 hover:text-red-600"
          : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
      }`}
    >
      {children}
    </button>
  );
}

/** Move up / move down / delete buttons for one row of a list editor. */
export function RowActions({
  noun,
  index,
  count,
  onMove,
  onDelete,
}: {
  noun: string;
  index: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  return (
    <>
      <IconButton title={`Move ${noun} up`} disabled={index === 0} onClick={() => onMove(-1)}>
        ▲
      </IconButton>
      <IconButton title={`Move ${noun} down`} disabled={index === count - 1} onClick={() => onMove(1)}>
        ▼
      </IconButton>
      <IconButton title={`Delete ${noun}`} danger onClick={onDelete}>
        ✕
      </IconButton>
    </>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      {children}
    </label>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#DA291C] px-3 py-1.5 text-xs font-semibold text-[#DA291C] transition hover:bg-[#DA291C] hover:text-white"
    >
      <span aria-hidden>+</span> {children}
    </button>
  );
}

export function EmptyList({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
      {children}
    </p>
  );
}
