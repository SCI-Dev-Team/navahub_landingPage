"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { clientAuth } from "@/lib/firebaseClient";
import AdminShell, { AdminPanel } from "@/components/AdminShell";
import type { EventForm, FormField, FormFieldType, FormSection, FormSubmission } from "@/lib/formBuilder";
import { normalizeSections, getAllFields } from "@/lib/formBuilder";
import { toastError, toastSuccess } from "@/lib/toast";

const PIN_SESSION_KEY = "navahub_pin_verified";

const FIELD_TYPE_LABELS: Record<FormFieldType, string> = {
  text: "Short Text",
  email: "Email",
  phone: "Phone",
  textarea: "Long Text",
  select: "Dropdown",
  checkbox: "Checkbox (Yes/No)",
  "checkbox-group": "Checkboxes (Multi-select)",
  number: "Number",
};

const EMPTY_FIELD = (): FormField => ({
  id: crypto.randomUUID(),
  type: "text",
  label: "",
  placeholder: "",
  required: false,
  options: [],
});

const EMPTY_SECTION = (index: number = 1): FormSection => ({
  id: crypto.randomUUID(),
  title: `Section ${index}`,
  description: "",
  fields: [],
});

const EMPTY_FORM = (): Omit<EventForm, "id"> => ({
  title: "",
  description: "",
  eventRef: "",
  sections: [EMPTY_SECTION(1)],
  isPublished: false,
});

// ─── API helpers (attach auth token) ─────────────────────────────────────────

async function authHeaders(user: User): Promise<HeadersInit> {
  const token = await user.getIdToken();
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function apiFetch(user: User, input: string, init?: RequestInit) {
  const headers = await authHeaders(user);
  const res = await fetch(input, { ...init, headers: { ...headers, ...(init?.headers ?? {}) } });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Request failed.");
  return json;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Dropdown({
  value,
  onChange,
  options,
  placeholder = "Select…",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-sm outline-none transition ${
          open ? "border-[#DA291C] ring-2 ring-[#DA291C]/20" : "border-neutral-300 hover:border-neutral-400"
        }`}
      >
        <span className={`truncate ${selected && selected.value ? "text-neutral-800" : "text-neutral-400"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          className={`h-4 w-4 flex-shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20" fill="none"
        >
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-lg">
          {options.map((o) => {
            const active = o.value === value;
            return (
              <button
                key={o.value || "__none__"}
                type="button"
                onClick={() => { onChange(o.value); setOpen(false); }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                  active ? "bg-[#DA291C]/10 font-medium text-[#DA291C]" : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <span className="truncate">{o.label}</span>
                {active && (
                  <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="none">
                    <path d="M5 10l3.5 3.5L15 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FieldEditor({
  field,
  index,
  total,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  field: FormField;
  index: number;
  total: number;
  onChange: (updated: FormField) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  function set<K extends keyof FormField>(key: K, value: FormField[K]) {
    onChange({ ...field, [key]: value });
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DA291C] text-[11px] font-bold text-white flex-shrink-0">
          {index + 1}
        </span>
        <span className="text-sm font-semibold text-neutral-700 flex-1">{field.label || "Untitled field"}</span>
        <div className="flex items-center gap-1 ml-auto">
          <button
            type="button"
            title="Move up"
            disabled={index === 0}
            onClick={onMoveUp}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30"
          >
            ▲
          </button>
          <button
            type="button"
            title="Move down"
            disabled={index === total - 1}
            onClick={onMoveDown}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30"
          >
            ▼
          </button>
          <button
            type="button"
            title="Delete field"
            onClick={onDelete}
            className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Type */}
        <label className="space-y-1">
          <span className="text-xs font-medium text-neutral-600">Field Type</span>
          <select
            value={field.type}
            onChange={(e) => set("type", e.target.value as FormFieldType)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
          >
            {(Object.keys(FIELD_TYPE_LABELS) as FormFieldType[]).map((t) => (
              <option key={t} value={t}>{FIELD_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </label>

        {/* Label */}
        <label className="space-y-1">
          <span className="text-xs font-medium text-neutral-600">Label <span className="text-red-500">*</span></span>
          <input
            type="text"
            value={field.label}
            onChange={(e) => set("label", e.target.value)}
            placeholder="e.g. Full Name"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
          />
        </label>

        {/* Placeholder (not for checkbox/select/checkbox-group) */}
        {field.type !== "checkbox" && field.type !== "select" && field.type !== "checkbox-group" && (
          <label className="space-y-1">
            <span className="text-xs font-medium text-neutral-600">Placeholder</span>
            <input
              type="text"
              value={field.placeholder ?? ""}
              onChange={(e) => set("placeholder", e.target.value)}
              placeholder="Optional hint text"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
            />
          </label>
        )}

        {/* Checkbox label */}
        {field.type === "checkbox" && (
          <label className="space-y-1">
            <span className="text-xs font-medium text-neutral-600">Checkbox Label</span>
            <input
              type="text"
              value={field.placeholder ?? ""}
              onChange={(e) => set("placeholder", e.target.value)}
              placeholder="e.g. I agree to the terms"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
            />
          </label>
        )}

        {/* Required toggle */}
        <div className="flex items-center gap-2 pt-5">
          <input
            id={`req-${field.id}`}
            type="checkbox"
            checked={field.required}
            onChange={(e) => set("required", e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 accent-[#DA291C]"
          />
          <label htmlFor={`req-${field.id}`} className="text-sm font-medium text-neutral-700 cursor-pointer">
            Required
          </label>
        </div>
      </div>

      {/* Options for select / checkbox-group */}
      {(field.type === "select" || field.type === "checkbox-group") && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-600">Options</span>
            <button
              type="button"
              onClick={() => set("options", [...(field.options ?? []), ""])}
              className="flex items-center gap-1 rounded-lg border border-[#DA291C] px-2.5 py-1 text-xs font-semibold text-[#DA291C] hover:bg-[#DA291C] hover:text-white transition"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              Add Option
            </button>
          </div>
          {(field.options ?? []).length === 0 && (
            <p className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2 text-xs text-neutral-400">
              No options yet. Click <strong>Add Option</strong> to start.
            </p>
          )}
          <div className="space-y-2">
            {(field.options ?? []).map((opt, optIdx) => (
              <div key={optIdx} className="flex items-center gap-2">
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-500">
                  {optIdx + 1}
                </span>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...(field.options ?? [])];
                    next[optIdx] = e.target.value;
                    set("options", next);
                  }}
                  placeholder={`Option ${optIdx + 1}`}
                  className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = (field.options ?? []).filter((_, i) => i !== optIdx);
                    set("options", next);
                  }}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-500 transition"
                  title="Remove option"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Submissions modal ────────────────────────────────────────────────────────

function SubmissionsView({
  form,
  user,
  onBack,
}: {
  form: EventForm;
  user: User;
  onBack: () => void;
}) {
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const PAGE_SIZE = 10;

  useEffect(() => {
    apiFetch(user, `/api/admin/forms/${form.id}/submissions`)
      .then((data: { submissions: FormSubmission[] }) => setSubmissions(data.submissions))
      .catch((e: Error) => toastError(e.message))
      .finally(() => setLoading(false));
  }, [form.id, user]);

  // Reset to first page whenever the search term changes.
  useEffect(() => {
    setPage(1);
  }, [search]);

  const allFields = getAllFields(normalizeSections({ sections: form.sections ?? [], fields: form.fields }));

  function renderValue(val: unknown): string {
    if (Array.isArray(val)) return val.join(", ") || "—";
    if (val === true) return "Yes";
    if (val === false) return "No";
    return String(val ?? "") || "—";
  }

  // Filter by search across all answer values + confirmation code.
  const query = search.trim().toLowerCase();
  const filtered = query
    ? submissions.filter((sub) => {
        const haystack = [
          sub.confirmationCode ?? "",
          ...Object.values(sub.data ?? {}).map((v) => renderValue(v)),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
    : submissions;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-6 py-3.5">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M8.5 3L4.5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Forms
        </button>
        <div className="h-5 w-px bg-neutral-200" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-neutral-900">Responses</h2>
          <p className="truncate text-xs text-neutral-500">{form.title}</p>
        </div>
        {submissions.length > 0 && (
          <div className="relative flex-shrink-0">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              width="14" height="14" viewBox="0 0 14 14" fill="none"
            >
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search responses…"
              className="w-44 rounded-xl border border-neutral-300 py-2 pl-8 pr-3 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20 sm:w-56"
            />
          </div>
        )}
        <span className="flex-shrink-0 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-600">
          {submissions.length} total
        </span>
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {loading && (
          <div className="flex h-full items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#DA291C] border-t-transparent" />
          </div>
        )}
        {!loading && submissions.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-neutral-400">
                <path d="M5 3h9l5 5v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M14 3v5h5M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <p className="mt-4 text-sm font-semibold text-neutral-800">No responses yet</p>
            <p className="mt-1 max-w-xs text-sm text-neutral-500">
              Responses will appear here once people start submitting this form.
            </p>
          </div>
        )}
        {!loading && submissions.length > 0 && filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-neutral-400">
            No responses match “{search}”.
          </p>
        )}
        {!loading && filtered.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    <th className="px-4 py-3 text-center">#</th>
                    <th className="whitespace-nowrap px-4 py-3">Submitted</th>
                    {allFields.map((f) => (
                      <th key={f.id} className="whitespace-nowrap px-4 py-3">{f.label}</th>
                    ))}
                    <th className="whitespace-nowrap px-4 py-3">Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {pageItems.map((sub, i) => (
                    <tr key={sub.id} className="bg-white align-top transition hover:bg-neutral-50">
                      <td className="px-4 py-3 text-center text-sm tabular-nums text-neutral-400">
                        {filtered.length - (pageStart + i)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-neutral-500">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "—"}
                      </td>
                      {allFields.map((f) => (
                        <td key={f.id} className="px-4 py-3 text-sm text-neutral-800">
                          {renderValue(sub.data?.[f.id])}
                        </td>
                      ))}
                      <td className="whitespace-nowrap px-4 py-3">
                        {sub.confirmationCode ? (
                          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-600">
                            🎫 {sub.confirmationCode}
                          </span>
                        ) : (
                          <span className="text-neutral-300">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs text-neutral-500">
                Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of {filtered.length}
                {query && ` (filtered from ${submissions.length})`}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs font-medium text-neutral-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function AdminFormsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  const [forms, setForms] = useState<EventForm[]>([]);
  const [loadingForms, setLoadingForms] = useState(false);

  // events available to link a form to
  const [events, setEvents] = useState<{ id: number; title: string }[]>([]);

  // view mode: list of forms, the form editor, or a form's responses
  const [view, setView] = useState<"list" | "editor" | "submissions">("list");
  const [search, setSearch] = useState("");

  // editor state
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<EventForm, "id">>(EMPTY_FORM());
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<EventForm | null>(null);
  const [viewSubmissionsFor, setViewSubmissionsFor] = useState<EventForm | null>(null);

  /* ── Auth guard ──────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (sessionStorage.getItem(PIN_SESSION_KEY) !== "true") {
      router.replace("/admin");
      return;
    }
    const unsub = onAuthStateChanged(clientAuth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setChecking(false);
      } else {
        router.replace("/admin/login");
      }
    });
    return unsub;
  }, [router]);

  /* ── Load forms ──────────────────────────────────────────────────────────── */
  const loadForms = useCallback(
    async (activeUser: User) => {
      setLoadingForms(true);
      try {
        const data = await apiFetch(activeUser, "/api/admin/forms");
        setForms(data.forms ?? []);
      } catch (e) {
        toastError((e as Error).message);
      } finally {
        setLoadingForms(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (user) void loadForms(user);
  }, [user, loadForms]);

  /* ── Load events (for the Linked Event dropdown) ─────────────────────────── */
  const loadEvents = useCallback(async (activeUser: User) => {
    try {
      const data = await apiFetch(activeUser, "/api/admin/data?dataset=events&locale=en");
      const list = (data.entries ?? []) as { id: number; values?: { title?: string } }[];
      setEvents(list.map((e) => ({ id: e.id, title: e.values?.title ?? `Event #${e.id}` })));
    } catch (e) {
      toastError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (user) void loadEvents(user);
  }, [user, loadEvents]);

  /* ── Editor helpers ──────────────────────────────────────────────────────── */
  function selectForm(form: EventForm) {
    setSelectedFormId(form.id ?? null);
    setDraft({
      title: form.title,
      description: form.description ?? "",
      eventRef: form.eventRef ?? "",
      sections: normalizeSections({ sections: form.sections ?? [], fields: form.fields }),
      isPublished: form.isPublished,
    });
    setStep(1);
    setView("editor");
  }

  function newForm() {
    setSelectedFormId(null);
    setDraft(EMPTY_FORM());
    setStep(1);
    setView("editor");
  }

  function backToList() {
    setSelectedFormId(null);
    setDraft(EMPTY_FORM());
    setStep(1);
    setView("list");
  }

  function openSubmissions(form: EventForm) {
    setViewSubmissionsFor(form);
    setView("submissions");
  }

  // ── Section helpers ─────────────────────────────────────────────────────────
  function addSection() {
    setDraft((p) => ({ ...p, sections: [...p.sections, EMPTY_SECTION(p.sections.length + 1)] }));
  }

  function deleteSection(si: number) {
    setDraft((p) => ({ ...p, sections: p.sections.filter((_, i) => i !== si) }));
  }

  function updateSectionMeta(si: number, updates: Partial<Pick<FormSection, "title" | "description">>) {
    setDraft((p) => {
      const sections = [...p.sections];
      sections[si] = { ...sections[si], ...updates };
      return { ...p, sections };
    });
  }

  function moveSection(si: number, dir: -1 | 1) {
    setDraft((p) => {
      const sections = [...p.sections];
      const target = si + dir;
      if (target < 0 || target >= sections.length) return p;
      [sections[si], sections[target]] = [sections[target], sections[si]];
      return { ...p, sections };
    });
  }

  // ── Field helpers (section-aware) ───────────────────────────────────────────
  function addField(si: number) {
    setDraft((p) => {
      const sections = [...p.sections];
      sections[si] = { ...sections[si], fields: [...sections[si].fields, EMPTY_FIELD()] };
      return { ...p, sections };
    });
  }

  function deleteField(si: number, fi: number) {
    setDraft((p) => {
      const sections = [...p.sections];
      sections[si] = { ...sections[si], fields: sections[si].fields.filter((_, i) => i !== fi) };
      return { ...p, sections };
    });
  }

  function updateField(si: number, fi: number, updated: FormField) {
    setDraft((p) => {
      const sections = [...p.sections];
      const fields = [...sections[si].fields];
      fields[fi] = updated;
      sections[si] = { ...sections[si], fields };
      return { ...p, sections };
    });
  }

  function moveField(si: number, fi: number, dir: -1 | 1) {
    setDraft((p) => {
      const sections = [...p.sections];
      const fields = [...sections[si].fields];
      const target = fi + dir;
      if (target < 0 || target >= fields.length) return p;
      [fields[fi], fields[target]] = [fields[target], fields[fi]];
      sections[si] = { ...sections[si], fields };
      return { ...p, sections };
    });
  }

  const totalFields = draft.sections.reduce((sum, s) => sum + s.fields.length, 0);

  const filteredForms = forms.filter((f) =>
    (f.title ?? "").toLowerCase().includes(search.trim().toLowerCase()),
  );

  const [savingDraft, setSavingDraft] = useState(false);

  async function handleSave(asDraft = false) {
    if (!user) return;
    if (!draft.title.trim()) {
      toastError("Form title is required.");
      return;
    }
    const setBusy = asDraft ? setSavingDraft : setSaving;
    const payload = asDraft ? { ...draft, isPublished: false } : draft;
    setBusy(true);
    try {
      if (selectedFormId) {
        await apiFetch(user, `/api/admin/forms/${selectedFormId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toastSuccess(asDraft ? "Saved as draft." : "Form saved.");
      } else {
        const created = await apiFetch(user, "/api/admin/forms", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSelectedFormId(created.id);
        toastSuccess(asDraft ? "Draft saved — you can finish it later." : "Form created.");
      }
      if (asDraft) setDraft((p) => ({ ...p, isPublished: false }));
      await loadForms(user);
    } catch (e) {
      toastError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function handleTogglePublish(form: EventForm, e: React.MouseEvent) {
    e.stopPropagation();
    if (!user || !form.id) return;
    setTogglingId(form.id);
    try {
      const updated = { ...form, isPublished: !form.isPublished };
      await apiFetch(user, `/api/admin/forms/${form.id}`, {
        method: "PUT",
        body: JSON.stringify(updated),
      });
      // Sync draft if this form is currently open
      if (selectedFormId === form.id) {
        setDraft((p) => ({ ...p, isPublished: !form.isPublished }));
      }
      await loadForms(user);
    } catch (e) {
      toastError((e as Error).message);
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!user || !pendingDelete?.id) return;
    try {
      await apiFetch(user, `/api/admin/forms/${pendingDelete.id}`, { method: "DELETE" });
      setPendingDelete(null);
      backToList();
      await loadForms(user);
      toastSuccess("Form deleted.");
    } catch (e) {
      toastError((e as Error).message);
      setPendingDelete(null);
    }
  }

  const shareUrl =
    selectedFormId && draft.isPublished
      ? `${typeof window !== "undefined" ? window.location.origin : ""}/register/${selectedFormId}`
      : null;

  async function handleSignOut() {
    await signOut(clientAuth);
    sessionStorage.removeItem(PIN_SESSION_KEY);
    router.push("/admin");
  }

  /* ── Render ──────────────────────────────────────────────────────────────── */
  if (checking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#f4f4f5]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DA291C] border-t-transparent" />
      </div>
    );
  }

  return (
    <AdminShell
      title="Registration Form Builder"
      subtitle="Create and manage event registration forms"
      user={user}
      onSignOut={() => void handleSignOut()}
      backHref="/admin/dashboard"
      backLabel="Dashboard"
    >
      <AdminPanel>
        {view === "list" ? (
          /* ── Forms list view ── */
          <div className="flex h-full min-h-0 flex-col">
            {/* Toolbar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-semibold text-neutral-900">Your Forms</h2>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
                  {forms.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {forms.length > 0 && (
                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      width="14" height="14" viewBox="0 0 14 14" fill="none"
                    >
                      <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search forms…"
                      className="w-44 rounded-xl border border-neutral-300 py-2 pl-8 pr-3 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20 sm:w-56"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={newForm}
                  className="flex items-center gap-1.5 rounded-xl bg-[#DA291C] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b8211a]"
                >
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  New Form
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              {loadingForms && (
                <div className="flex h-full items-center justify-center">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#DA291C] border-t-transparent" />
                </div>
              )}

              {!loadingForms && forms.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DA291C]/10">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-[#DA291C]">
                      <path d="M5 3h9l5 5v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                      <path d="M14 3v5h5M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-neutral-800">No forms yet</p>
                  <p className="mt-1 max-w-xs text-sm text-neutral-500">
                    Create your first registration form to start collecting sign-ups.
                  </p>
                  <button
                    type="button"
                    onClick={newForm}
                    className="mt-5 flex items-center gap-1.5 rounded-xl bg-[#DA291C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b8211a]"
                  >
                    <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                      <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    Create your first form
                  </button>
                </div>
              )}

              {!loadingForms && forms.length > 0 && filteredForms.length === 0 && (
                <p className="py-10 text-center text-sm text-neutral-400">
                  No forms match “{search}”.
                </p>
              )}

              {!loadingForms && filteredForms.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full min-w-[680px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        <th className="px-4 py-3">Form</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-center">Sections</th>
                        <th className="px-4 py-3 text-center">Fields</th>
                        <th className="px-4 py-3 text-center">Responses</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredForms.map((form) => {
                        const fieldCount =
                          form.sections?.reduce((n, s) => n + s.fields.length, 0) ?? (form.fields?.length ?? 0);
                        const sectionCount = form.sections?.length ?? 0;
                        return (
                          <tr
                            key={form.id}
                            onClick={() => selectForm(form)}
                            className="group cursor-pointer bg-white transition hover:bg-[#DA291C]/[0.03]"
                          >
                            {/* Form title + description */}
                            <td className="px-4 py-3">
                              <p className="text-sm font-semibold text-neutral-900 transition group-hover:text-[#DA291C]">
                                {form.title || "Untitled form"}
                              </p>
                              <p className={`mt-0.5 line-clamp-1 text-xs ${form.description ? "text-neutral-500" : "italic text-neutral-300"}`}>
                                {form.description || "No description"}
                              </p>
                            </td>

                            {/* Status */}
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  form.isPublished ? "bg-green-100 text-green-700" : "bg-neutral-100 text-neutral-500"
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${form.isPublished ? "bg-green-500" : "bg-neutral-400"}`} />
                                {form.isPublished ? "Published" : "Draft"}
                              </span>
                            </td>

                            {/* Counts */}
                            <td className="px-4 py-3 text-center text-sm tabular-nums text-neutral-600">{sectionCount}</td>
                            <td className="px-4 py-3 text-center text-sm tabular-nums text-neutral-600">{fieldCount}</td>

                            {/* Responses */}
                            <td className="px-4 py-3 text-center">
                              {form.submissionCount && form.submissionCount > 0 ? (
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); openSubmissions(form); }}
                                  className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 tabular-nums transition hover:bg-blue-100"
                                >
                                  {form.submissionCount}
                                </button>
                              ) : (
                                <span className="text-sm tabular-nums text-neutral-300">0</span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); selectForm(form); }}
                                  className="rounded-lg bg-[#DA291C] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#b8211a]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); openSubmissions(form); }}
                                  className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                >
                                  View Responses
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleTogglePublish(form, e)}
                                  disabled={togglingId === form.id}
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                                    form.isPublished
                                      ? "bg-orange-50 text-orange-700 hover:bg-orange-100"
                                      : "bg-green-50 text-green-700 hover:bg-green-100"
                                  }`}
                                >
                                  {togglingId === form.id ? "…" : form.isPublished ? "Unpublish" : "Publish"}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); setPendingDelete(form); }}
                                  title="Delete form"
                                  className="rounded-lg bg-red-50 p-1.5 text-red-500 transition hover:bg-red-100 hover:text-red-600"
                                >
                                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                    <path d="M2 3.5h10M5 3.5V2.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1M3 3.5l.5 8a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1l.5-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : view === "submissions" && viewSubmissionsFor && user ? (
          /* ── Responses view ── */
          <SubmissionsView form={viewSubmissionsFor} user={user} onBack={backToList} />
        ) : (
          /* ── Form editor view ── */
          <div className="flex h-full min-h-0 flex-col">
            {/* Editor header */}
            <div className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-6 py-3.5">
              <button
                type="button"
                onClick={backToList}
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M8.5 3L4.5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Forms
              </button>
              <div className="h-5 w-px bg-neutral-200" />
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-900">
                {selectedFormId ? (draft.title || "Untitled form") : "New form"}
              </p>
              {selectedFormId && (
                <span
                  className={`flex flex-shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    draft.isPublished ? "bg-green-100 text-green-700" : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${draft.isPublished ? "bg-green-500" : "bg-neutral-400"}`} />
                  {draft.isPublished ? "Published" : "Draft"}
                </span>
              )}
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={savingDraft || saving}
                title="Save now as a draft and finish later"
                className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <path d="M3 2h6l3 3v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                  <path d="M4.5 2v3h4M5 9.5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {savingDraft ? "Saving…" : "Save as Draft"}
              </button>
            </div>

            {/* ── Main: form editor ── */}
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* ── Step tabs ── */}
              <div className="flex border-b border-neutral-200 bg-neutral-50">
                {([
                  { n: 1, label: "Settings" },
                  { n: 2, label: "Sections & Fields" },
                  { n: 3, label: "Review & Save" },
                ] as { n: 1 | 2 | 3; label: string }[]).map(({ n, label }) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setStep(n); }}
                    className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition border-b-2 -mb-px ${
                      step === n
                        ? "border-[#DA291C] text-[#DA291C] bg-white"
                        : "border-transparent text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        step === n ? "bg-[#DA291C] text-white" : "bg-neutral-200 text-neutral-500"
                      }`}
                    >
                      {n}
                    </span>
                    {label}
                    {n === 2 && totalFields > 0 && (
                      <span className="ml-1 rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-600">
                        {totalFields}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* ── Step 1: Settings ── */}
              {step === 1 && (
                <div className="flex-1 overflow-auto px-6 sm:px-8 py-6">
                  <h2 className="text-sm font-semibold text-neutral-800 mb-4">Form Settings</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="sm:col-span-2 space-y-1">
                      <span className="text-sm font-medium text-neutral-700">
                        Form Title <span className="text-red-500">*</span>
                      </span>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                        placeholder="e.g. Children Week 2027 Registration"
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
                      />
                    </label>

                    <label className="sm:col-span-2 space-y-1">
                      <span className="text-sm font-medium text-neutral-700">Description</span>
                      <textarea
                        rows={3}
                        value={draft.description}
                        onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                        placeholder="Short description shown to registrants…"
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20 resize-none"
                      />
                    </label>

                    <div className="space-y-1">
                      <span className="text-sm font-medium text-neutral-700">Linked Event</span>
                      <Dropdown
                        value={draft.eventRef ?? ""}
                        onChange={(value) => setDraft((p) => ({ ...p, eventRef: value }))}
                        placeholder="— No linked event —"
                        options={[
                          { value: "", label: "— No linked event —" },
                          ...(draft.eventRef && !events.some((ev) => ev.title === draft.eventRef)
                            ? [{ value: draft.eventRef, label: draft.eventRef }]
                            : []),
                          ...events.map((ev) => ({ value: ev.title, label: ev.title })),
                        ]}
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-5">
                      <input
                        id="isPublished"
                        type="checkbox"
                        checked={draft.isPublished}
                        onChange={(e) => setDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                        className="h-4 w-4 rounded border-neutral-300 accent-[#DA291C]"
                      />
                      <label htmlFor="isPublished" className="text-sm font-medium text-neutral-700 cursor-pointer">
                        Published (visible to the public)
                      </label>
                    </div>
                  </div>

                  {/* Step nav */}
                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!draft.title.trim()) {
                          toastError("Form title is required before continuing.");
                          return;
                        }
                        setStep(2);
                      }}
                      className="rounded-xl bg-[#DA291C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#b8211a] transition"
                    >
                      Next: Sections &amp; Fields →
                    </button>
                  </div>
                </div>
              )}

              {/* ── Step 2: Sections & Fields ── */}
              {step === 2 && (
                <div className="flex-1 overflow-auto px-6 sm:px-8 py-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-sm font-semibold text-neutral-800">
                      Sections
                      <span className="ml-2 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500">
                        {draft.sections.length}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={addSection}
                      className="flex items-center gap-1.5 rounded-xl border border-[#DA291C] px-3 py-1.5 text-xs font-semibold text-[#DA291C] hover:bg-[#DA291C] hover:text-white transition"
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                      Add Section
                    </button>
                  </div>

                  <div className="space-y-6">
                    {draft.sections.map((section, si) => (
                      <div key={section.id} className="rounded-2xl border border-neutral-200 bg-neutral-50 overflow-hidden">
                        {/* Section header bar */}
                        <div className="flex items-center gap-3 bg-white px-4 py-3 border-b border-neutral-200">
                          <div className="flex items-center gap-0.5">
                            <button type="button" disabled={si === 0} onClick={() => moveSection(si, -1)}
                              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 disabled:opacity-30" title="Move section up">▲</button>
                            <button type="button" disabled={si === draft.sections.length - 1} onClick={() => moveSection(si, 1)}
                              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 disabled:opacity-30" title="Move section down">▼</button>
                          </div>
                          <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#DA291C] text-[11px] font-bold text-white">
                            {si + 1}
                          </span>
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) => updateSectionMeta(si, { title: e.target.value })}
                            placeholder="Section title"
                            className="flex-1 bg-transparent text-sm font-semibold text-neutral-800 outline-none border-b border-transparent focus:border-[#DA291C] pb-0.5 transition"
                          />
                          {draft.sections.length > 1 && (
                            <button type="button" onClick={() => deleteSection(si)}
                              className="rounded-lg px-2.5 py-1 text-xs font-medium text-red-500 hover:bg-red-50 transition">
                              Remove
                            </button>
                          )}
                        </div>

                        {/* Section description */}
                        <div className="px-4 pt-3 pb-1">
                          <input
                            type="text"
                            value={section.description ?? ""}
                            onChange={(e) => updateSectionMeta(si, { description: e.target.value })}
                            placeholder="Section description (optional)"
                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600 outline-none focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20"
                          />
                        </div>

                        {/* Fields inside section */}
                        <div className="px-4 py-3 space-y-3">
                          {section.fields.length === 0 && (
                            <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-6 text-center">
                              <p className="text-xs text-neutral-400">No fields yet. Click <strong>+ Add Field</strong> below.</p>
                            </div>
                          )}
                          {section.fields.map((field, fi) => (
                            <FieldEditor
                              key={field.id}
                              field={field}
                              index={fi}
                              total={section.fields.length}
                              onChange={(updated) => updateField(si, fi, updated)}
                              onDelete={() => deleteField(si, fi)}
                              onMoveUp={() => moveField(si, fi, -1)}
                              onMoveDown={() => moveField(si, fi, 1)}
                            />
                          ))}
                        </div>

                        {/* Add field button */}
                        <div className="px-4 pb-4">
                          <button
                            type="button"
                            onClick={() => addField(si)}
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 bg-white py-2.5 text-xs font-semibold text-neutral-500 hover:border-[#DA291C] hover:text-[#DA291C] transition"
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                            </svg>
                            Add Field to &quot;{section.title || `Section ${si + 1}`}&quot;
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Step nav */}
                  <div className="mt-8 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => { setStep(1); }}
                      className="rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => { setStep(3); }}
                      className="rounded-xl bg-[#DA291C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#b8211a] transition"
                    >
                      Next: Review &amp; Save →
                    </button>
                  </div>
                </div>
              )}

              {/* ── Step 3: Review & Save ── */}
              {step === 3 && (
                <div className="flex-1 overflow-auto px-6 sm:px-8 py-6">
                  <h2 className="text-sm font-semibold text-neutral-800 mb-4">Review & Save</h2>

                  {/* Summary card */}
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 space-y-3 mb-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-base font-bold text-neutral-900">{draft.title || <span className="text-neutral-400 font-normal italic">No title</span>}</p>
                        {draft.description && (
                          <p className="mt-0.5 text-sm text-neutral-500">{draft.description}</p>
                        )}
                        {draft.eventRef && (
                          <p className="mt-0.5 text-xs text-neutral-400">Event: {draft.eventRef}</p>
                        )}
                      </div>
                      <span
                        className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          draft.isPublished
                            ? "bg-green-100 text-green-700"
                            : "bg-neutral-200 text-neutral-500"
                        }`}
                      >
                        {draft.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div className="border-t border-neutral-200 pt-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                        Sections &amp; Fields
                      </p>
                      {draft.sections.length === 0 ? (
                        <p className="text-sm text-neutral-400 italic">No sections added.</p>
                      ) : (
                        <div className="space-y-4">
                          {draft.sections.map((section, si) => (
                            <div key={section.id}>
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#DA291C] text-[10px] font-bold text-white">{si + 1}</span>
                                <p className="text-xs font-semibold text-neutral-700">{section.title || `Section ${si + 1}`}</p>
                                {section.description && <p className="text-[11px] text-neutral-400">— {section.description}</p>}
                              </div>
                              {section.fields.length === 0 ? (
                                <p className="ml-7 text-xs text-neutral-400 italic">No fields.</p>
                              ) : (
                                <ul className="ml-7 space-y-1">
                                  {section.fields.map((f, fi) => (
                                    <li key={f.id} className="flex items-center gap-2 text-sm text-neutral-700">
                                      <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[9px] font-bold text-neutral-500">{fi + 1}</span>
                                      <span className="font-medium">{f.label || <span className="italic text-neutral-400">Untitled</span>}</span>
                                      <span className="text-[11px] text-neutral-400">({FIELD_TYPE_LABELS[f.type]})</span>
                                      {f.required && <span className="text-[10px] font-semibold text-red-500">required</span>}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Share link (if published + already saved) */}
                  {shareUrl && (
                    <div className="mb-6 flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-4 py-3">
                      <span className="text-xs font-semibold text-green-700">Share link:</span>
                      <a
                        href={shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-green-700 underline truncate"
                      >
                        {shareUrl}
                      </a>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(shareUrl)}
                        className="ml-auto rounded-lg border border-green-300 bg-white px-2.5 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                      >
                        Copy
                      </button>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => { setStep(2); }}
                      className="rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      disabled={saving}
                      className="rounded-xl bg-[#DA291C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#b8211a] disabled:opacity-60 transition"
                    >
                      {saving ? "Saving…" : selectedFormId ? "Save Changes" : "Create Form"}
                    </button>
                    {selectedFormId && (() => {
                      const currentForm = forms.find((f) => f.id === selectedFormId);
                      return currentForm ? (
                        <button
                          type="button"
                          onClick={(e) => handleTogglePublish(currentForm, e)}
                          disabled={togglingId === selectedFormId}
                          className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                            currentForm.isPublished
                              ? "border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
                              : "border border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >
                          {togglingId === selectedFormId ? "…" : currentForm.isPublished ? "Unpublish" : "Publish"}
                        </button>
                      ) : null;
                    })()}
                    {selectedFormId && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const form = forms.find((f) => f.id === selectedFormId);
                            if (form) openSubmissions(form);
                          }}
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
                        >
                          View Responses
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(forms.find((f) => f.id === selectedFormId) ?? null)}
                          className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition ml-auto"
                        >
                          Delete Form
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </AdminPanel>

      {/* ── Delete confirm dialog ── */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-neutral-900">Delete form?</h3>
            <p className="mt-2 text-sm text-neutral-600">
              <strong>{pendingDelete.title}</strong> and all its submissions will be permanently removed.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="flex-1 rounded-xl border border-neutral-300 bg-white py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
