"use client";

import Link from "next/link";
import type { User } from "firebase/auth";

type AdminShellProps = {
  title: string;
  subtitle?: string;
  user: User | null;
  onSignOut?: () => void;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
};

export default function AdminShell({
  title,
  subtitle,
  user,
  onSignOut,
  backHref,
  backLabel = "Back",
  children,
}: AdminShellProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f4f4f5]">
      <header className="shrink-0 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {backHref ? (
              <Link
                href={backHref}
                className="shrink-0 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
              >
                ← {backLabel}
              </Link>
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DA291C]">
                <svg width="16" height="16" viewBox="0 0 28 28" fill="none" aria-hidden>
                  <rect x="3" y="3" width="9" height="9" rx="2" fill="white" />
                  <rect x="16" y="3" width="9" height="9" rx="2" fill="white" fillOpacity="0.5" />
                  <rect x="3" y="16" width="9" height="9" rx="2" fill="white" fillOpacity="0.5" />
                  <rect x="16" y="16" width="9" height="9" rx="2" fill="white" />
                </svg>
              </div>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-neutral-900 sm:text-base">{title}</h1>
              {subtitle ? (
                <p className="truncate text-xs text-neutral-500">{subtitle}</p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {user?.email ? (
              <span className="hidden max-w-[220px] truncate text-xs text-neutral-500 sm:inline">
                {user.email}
              </span>
            ) : null}
            {onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
              >
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto flex h-full min-h-0 w-full max-w-[1600px] flex-col">{children}</div>
      </div>
    </div>
  );
}

export function AdminPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}
