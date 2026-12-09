"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { clientAuth } from "@/lib/firebaseClient";
import {
  DATASET_CONFIG,
  DATASETS,
  DATASET_LABELS,
  LOCALES,
  STRUCTURED_FIELD_TYPES,
  type Dataset,
  type FieldConfig,
  type FieldValue,
  type FieldValues,
  type Locale,
} from "@/lib/dataAdmin";
import type { AdminEntry } from "@/lib/contentApi";
import type { EventDay, EventDocument, EventDocumentItem, EventMentor, EventVideo } from "@/lib/events";
import {
  createBilingualContentEntry,
  createContentEntry,
  deleteContentEntry,
  fetchDatasetEntries,
  updateContentEntry,
} from "@/lib/adminContentApi";
import { toIsoDateInput } from "@/lib/datetime";
import { toastError, toastSuccess } from "@/lib/toast";
import AdminShell, { AdminPanel } from "@/components/AdminShell";
import EventAgendaEditor from "@/components/admin/EventAgendaEditor";
import EventMentorsEditor from "@/components/admin/EventMentorsEditor";
import { DocumentItemsEditor, DownloadsEditor } from "@/components/admin/EventDocumentsEditor";
import { VideoLinkInput, VideosEditor } from "@/components/admin/EventVideoFields";
import ImageField from "@/components/admin/ImageField";

const PIN_SESSION_KEY = "navahub_pin_verified";

function defaultValues(fields: FieldConfig[]): FieldValues {
  return fields.reduce<FieldValues>((acc, field) => {
    acc[field.key] = field.type === "boolean" ? false : isStructured(field) ? [] : "";
    return acc;
  }, {});
}

// Agenda, mentors and documents: lists of objects with their own editors.
function isStructured(field: FieldConfig): boolean {
  return STRUCTURED_FIELD_TYPES.includes(field.type);
}

// Fields whose value is the same across languages (image, dates, times, choices,
// numbers, links, agenda, mentors, documents). These are entered once in English
// and copied to the Khmer version automatically.
function isSharedField(field: FieldConfig): boolean {
  return (
    field.type === "date" ||
    field.type === "time" ||
    field.type === "select" ||
    field.type === "url" ||
    field.type === "boolean" ||
    field.type === "video" ||
    isStructured(field) ||
    field.type === "number" ||
    field.key === "image" ||
    field.key === "externalLink"
  );
}

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none ring-[#DA291C]/20 transition focus:border-[#DA291C] focus:ring-2";

// Format a raw Firestore value for display inside a table cell.
function formatCellValue(field: FieldConfig, raw: unknown): string {
  if (raw == null) return "";
  if (field.type === "date") return toIsoDateInput(raw);
  if (field.type === "boolean") return raw === true ? "Yes" : "No";
  if (field.type === "string-array") return Array.isArray(raw) ? raw.join(", ") : "";
  if (field.type === "lines") return Array.isArray(raw) ? raw.join("; ") : "";
  if (field.type === "select") return field.options?.find((o) => o.value === raw)?.label ?? String(raw);
  if (typeof raw === "number") return String(raw);
  return typeof raw === "string" ? raw : String(raw);
}

function FieldInput({
  field,
  value,
  values,
  onChange,
  required,
}: {
  field: FieldConfig;
  value: FieldValue | undefined;
  values: FieldValues;
  onChange: (key: string, value: FieldValue) => void;
  required: boolean;
}) {
  const text = typeof value === "string" ? value : "";

  const list = Array.isArray(value) ? value : [];

  if (field.type === "agenda") {
    return (
      <EventAgendaEditor
        days={list as EventDay[]}
        onChange={(days) => onChange(field.key, days)}
        startDate={typeof values.date === "string" ? values.date : undefined}
      />
    );
  }

  if (field.type === "mentors") {
    return <EventMentorsEditor mentors={list as EventMentor[]} onChange={(mentors) => onChange(field.key, mentors)} />;
  }

  if (field.type === "document-items") {
    return (
      <DocumentItemsEditor items={list as EventDocumentItem[]} onChange={(items) => onChange(field.key, items)} />
    );
  }

  if (field.type === "downloads") {
    return (
      <DownloadsEditor documents={list as EventDocument[]} onChange={(documents) => onChange(field.key, documents)} />
    );
  }

  if (field.type === "videos") {
    return <VideosEditor videos={list as EventVideo[]} onChange={(videos) => onChange(field.key, videos)} />;
  }

  if (field.type === "image") {
    return <ImageField value={text} required={required} placeholder={field.placeholder} onChange={(v) => onChange(field.key, v)} />;
  }

  if (field.type === "video") {
    return <VideoLinkInput value={text} placeholder={field.placeholder} onChange={(v) => onChange(field.key, v)} />;
  }

  if (field.type === "boolean") {
    return (
      <div className="flex h-[42px] items-center rounded-xl border border-neutral-300 bg-white px-3">
        <input
          type="checkbox"
          className="h-5 w-5 rounded border border-neutral-300 accent-[#DA291C]"
          checked={Boolean(value)}
          onChange={(event) => onChange(field.key, event.target.checked)}
        />
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <select
        required={required}
        value={text}
        onChange={(event) => onChange(field.key, event.target.value)}
        className={inputClass}
      >
        <option value="">{field.placeholder ?? "Select…"}</option>
        {(field.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.multiline || field.type === "lines") {
    return (
      <textarea
        required={required}
        value={text}
        placeholder={field.placeholder}
        onChange={(event) => onChange(field.key, event.target.value)}
        rows={field.type === "lines" ? 3 : 5}
        className={`${inputClass} resize-y`}
      />
    );
  }

  const inputType =
    field.type === "number"
      ? "number"
      : field.type === "date"
        ? "date"
        : field.type === "time"
          ? "time"
          : field.type === "url"
            ? "url"
            : "text";
  return (
    <input
      type={inputType}
      required={required}
      value={text}
      placeholder={field.placeholder}
      onChange={(event) => onChange(field.key, event.target.value)}
      className={inputClass}
    />
  );
}

function FieldInputs({
  fields,
  values,
  onChange,
  required = true,
}: {
  fields: FieldConfig[];
  values: FieldValues;
  onChange: (key: string, value: FieldValue) => void;
  required?: boolean;
}) {
  return (
    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
      {fields.map((field, index) => {
        const showGroupHeading = field.group && field.group !== fields[index - 1]?.group;
        const structured = isStructured(field);
        const isWide = field.wide || field.multiline || structured;
        // List editors have their own inputs, so they can't sit inside a <label>.
        const Wrapper = structured || field.type === "video" || field.type === "image" ? "div" : "label";
        // "Agenda" and "Mentors" are already named by their group heading.
        const showLabel = field.label !== field.group;
        return (
          <div key={field.key} className="contents">
            {showGroupHeading && (
              <h4
                className={`sm:col-span-2 border-b border-neutral-100 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 ${
                  index === 0 ? "" : "mt-3"
                }`}
              >
                {field.group}
              </h4>
            )}
            <Wrapper className={`block space-y-1.5 ${isWide ? "sm:col-span-2" : ""}`}>
              {showLabel && (
                <span className="text-sm font-medium text-neutral-700">
                  {field.label}
                  {required && field.required ? <span className="text-red-500"> *</span> : null}
                </span>
              )}
              <FieldInput
                field={field}
                value={values[field.key]}
                values={values}
                onChange={onChange}
                required={required && field.required}
              />
              {field.hint ? <span className="block text-xs text-neutral-500">{field.hint}</span> : null}
            </Wrapper>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  const [dataset, setDataset] = useState<Dataset>("events");
  const [locale, setLocale] = useState<Locale>("en");
  const [entries, setEntries] = useState<AdminEntry[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AdminEntry | null>(null);
  const [values, setValues] = useState<FieldValues>(() =>
    defaultValues(DATASET_CONFIG.events),
  );
  // Optional Khmer version when creating/editing an entry in English.
  const [addKhmer, setAddKhmer] = useState(false);
  const [kmValues, setKmValues] = useState<FieldValues>(() =>
    defaultValues(DATASET_CONFIG.events),
  );
  // Doc id of the existing Khmer translation when editing (null = none yet → will create).
  const [kmDocId, setKmDocId] = useState<string | null>(null);

  const fields = useMemo(() => DATASET_CONFIG[dataset], [dataset]);
  const selectedEntry = useMemo(
    () => entries.find((entry) => entry.docId === selectedDocId) ?? null,
    [entries, selectedDocId],
  );
  // True when the Khmer field set is being managed alongside the English one.
  const khmerActive = locale === "en" && addKhmer;
  // Khmer only needs the translatable fields — shared ones reuse the English value.
  const khmerFields = useMemo(() => fields.filter((field) => !isSharedField(field)), [fields]);
  // Columns shown in the records table, per dataset (only those that exist).
  const tableColumns = useMemo(() => {
    const columnKeys: Record<string, string[]> = {
      projects: ["title", "event", "team", "externalLink"],
      events: ["title", "date", "location"],
      resources: ["title", "type", "url"],
      actions: ["action", "organisation", "status"],
      artworks: ["title", "artist"],
    };
    const keys = columnKeys[dataset] ?? ["title"];
    return fields.filter((field) => keys.includes(field.key));
  }, [fields, dataset]);

  /* ── Auth guard ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (sessionStorage.getItem(PIN_SESSION_KEY) !== "true") {
      router.replace("/admin");
      return;
    }

    const unsubscribe = onAuthStateChanged(clientAuth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setChecking(false);
      } else {
        router.replace("/admin/login");
      }
    });
    return unsubscribe;
  }, [router]);

  /* ── Data helpers ───────────────────────────────────────────────────────── */
  function handleDatasetChange(next: Dataset) {
    setDataset(next);
    setSelectedDocId(null);
    setViewMode("list");
  }

  function updateValue(key: string, value: FieldValue) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function updateKmValue(key: string, value: FieldValue) {
    setKmValues((prev) => ({ ...prev, [key]: value }));
  }

  function resetForm(activeFields: FieldConfig[]) {
    setValues(defaultValues(activeFields));
    setKmValues(defaultValues(activeFields));
    setAddKhmer(false);
    setKmDocId(null);
  }

  // Toggle the Khmer field set. When editing, load the existing Khmer
  // translation for this entry (or prepare a fresh one to add).
  async function handleToggleKhmer(checked: boolean) {
    setAddKhmer(checked);
    if (!checked || !user || !selectedEntry) {
      setKmDocId(null);
      setKmValues(defaultValues(fields));
      return;
    }
    try {
      const kmEntries = await fetchDatasetEntries(user, dataset, "km");
      const counterpart = kmEntries.find((e) => e.id === selectedEntry.id);
      if (counterpart) {
        setKmDocId(counterpart.docId);
        setKmValues(valuesFromEntry(counterpart, fields));
      } else {
        setKmDocId(null);
        setKmValues(defaultValues(fields));
      }
    } catch {
      toastError("Failed to load the Khmer version.");
    }
  }

  function valuesFromEntry(entry: AdminEntry, activeFields: FieldConfig[]) {
    return activeFields.reduce<FieldValues>((acc, field) => {
      const raw = entry.values[field.key];
      if (field.type === "date") {
        acc[field.key] = toIsoDateInput(raw);
      } else if (isStructured(field)) {
        acc[field.key] = Array.isArray(raw) ? (raw as FieldValue) : [];
      } else if (field.type === "boolean") {
        acc[field.key] = raw === true;
      } else if (field.type === "string-array") {
        acc[field.key] = Array.isArray(raw) ? raw.join(", ") : "";
      } else if (field.type === "lines") {
        acc[field.key] = Array.isArray(raw) ? raw.join("\n") : "";
      } else if (typeof raw === "number") {
        acc[field.key] = String(raw);
      } else {
        acc[field.key] = typeof raw === "string" ? raw : "";
      }
      return acc;
    }, {});
  }

  async function loadEntries(activeDataset: Dataset, activeLocale: Locale, activeUser = user) {
    if (!activeUser) return;
    setLoading(true);
    try {
      const rows = await fetchDatasetEntries(activeUser, activeDataset, activeLocale);
      setEntries(rows);
    } catch {
      setEntries([]);
      toastError("Failed to load data from Firestore.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    void loadEntries(dataset, locale, user);
    resetForm(fields);
    setViewMode("list");
  }, [dataset, locale, fields, user]);

  useEffect(() => {
    if (!selectedEntry) return;
    setValues(valuesFromEntry(selectedEntry, fields));
    // Opening an entry starts with Khmer off until explicitly toggled.
    setAddKhmer(false);
    setKmDocId(null);
    setKmValues(defaultValues(fields));
  }, [selectedEntry, fields]);

  // Keep language-neutral fields (image, date, external link, numbers) identical
  // across locales by pushing the English values onto the Khmer counterpart doc.
  // Returns true if a Khmer counterpart existed and was updated.
  async function syncSharedFieldsToKhmer(activeUser: User, entryId: number, enValues: FieldValues) {
    const kmEntries = await fetchDatasetEntries(activeUser, dataset, "km");
    const counterpart = kmEntries.find((e) => e.id === entryId);
    if (!counterpart) return false;
    const kmFull = valuesFromEntry(counterpart, fields);
    for (const field of fields) {
      if (isSharedField(field)) kmFull[field.key] = enValues[field.key];
    }
    await updateContentEntry(activeUser, { dataset, docId: counterpart.docId, values: kmFull });
    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      // Shared fields (image, date, …) are entered once in English; copy them to Khmer.
      const mergedKmValues = { ...kmValues };
      for (const field of fields) {
        if (isSharedField(field)) mergedKmValues[field.key] = values[field.key];
      }

      if (selectedDocId) {
        await updateContentEntry(user, { dataset, docId: selectedDocId, values });
        if (khmerActive) {
          if (kmDocId) {
            // Existing Khmer translation → update it.
            await updateContentEntry(user, { dataset, docId: kmDocId, values: mergedKmValues });
          } else if (selectedEntry) {
            // No Khmer translation yet → create one sharing this entry's id.
            await createContentEntry(user, { dataset, locale: "km", values: mergedKmValues, id: selectedEntry.id });
          }
          toastSuccess(`Updated ${dataset} item (EN + KH).`);
        } else {
          // Even without editing Khmer, keep the shared fields in sync with the English record.
          const synced = locale === "en" && selectedEntry
            ? await syncSharedFieldsToKhmer(user, selectedEntry.id, values)
            : false;
          toastSuccess(synced ? `Updated ${dataset} item (Khmer kept in sync).` : `Updated ${dataset} item.`);
        }
      } else if (khmerActive) {
        await createBilingualContentEntry(user, { dataset, enValues: values, kmValues: mergedKmValues });
        toastSuccess(`Created ${dataset} item (EN + KH).`);
      } else {
        await createContentEntry(user, { dataset, locale, values });
        toastSuccess(`Created ${dataset} item (${locale.toUpperCase()}).`);
      }
      await loadEntries(dataset, locale, user);
      setSelectedDocId(null);
      resetForm(fields);
      setViewMode("list");
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Request failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(docId: string) {
    if (!user) return;
    try {
      await deleteContentEntry(user, dataset, docId);
      await loadEntries(dataset, locale, user);
      if (selectedDocId === docId) {
        setSelectedDocId(null);
        resetForm(fields);
      }
      toastSuccess("Record deleted.");
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Delete failed.");
    }
  }

  async function handleSignOut() {
    await signOut(clientAuth);
    sessionStorage.removeItem(PIN_SESSION_KEY);
    router.push("/admin");
  }

  /* ── Loading state ──────────────────────────────────────────────────────── */
  if (checking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#f4f4f5]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DA291C] border-t-transparent" />
      </div>
    );
  }

  /* ── Dashboard UI ───────────────────────────────────────────────────────── */
  return (
    <AdminShell
      title="Content Manager"
      subtitle="Manage projects and events"
      user={user}
      onSignOut={() => void handleSignOut()}
    >
      <AdminPanel>
        <div className="grid h-full min-h-0 lg:grid-cols-[240px_1fr]">
          {/* Sidebar */}
          <aside className="flex min-h-0 flex-col border-b border-neutral-200 lg:border-b-0 lg:border-r">
            <div className="shrink-0 border-b border-neutral-100 px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Datasets</p>
              <h2 className="mt-0.5 text-sm font-semibold text-neutral-900">Choose Section</h2>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {DATASETS.map((item) => {
                  const isActive = item === dataset;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleDatasetChange(item)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition ${
                        isActive
                          ? "border-[#DA291C] bg-[#DA291C] text-white shadow-sm"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50"
                      }`}
                    >
                      {DATASET_LABELS[item]}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-neutral-200 pt-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Tools</p>
                <button
                  type="button"
                  onClick={() => router.push("/admin/dashboard/forms")}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
                >
                  Form Builder
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/admin/dashboard/pages")}
                  className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
                >
                  Page content
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/admin/dashboard/settings")}
                  className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
                >
                  Site settings
                </button>
              </div>
            </div>
          </aside>

          {/* Main */}
          <section className="flex min-h-0 flex-col">
            <div className="shrink-0 border-b border-neutral-100 px-5 py-4 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Current Dataset</p>
                  <p className="mt-0.5 text-base font-semibold capitalize text-neutral-900">{dataset}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">
                    View, create, edit, and delete records for <code className="text-neutral-700">{dataset}</code>.
                  </p>
                </div>

                <div className="inline-flex shrink-0 items-stretch overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/80 shadow-sm">
                  <label className="flex items-center gap-2.5 border-r border-neutral-200 px-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                      Locale
                    </span>
                    <div className="relative">
                      <select
                        className="h-10 min-w-[4.5rem] cursor-pointer appearance-none border-0 bg-transparent py-0 pl-0 pr-6 text-sm font-semibold text-neutral-900 outline-none focus:ring-0"
                        value={locale}
                        onChange={(event) => {
                          setLocale(event.target.value as Locale);
                          setSelectedDocId(null);
                          setViewMode("list");
                        }}
                      >
                        {LOCALES.map((item) => (
                          <option key={item} value={item}>{item.toUpperCase()}</option>
                        ))}
                      </select>
                      <svg
                        className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </label>

                  <div className="flex items-center gap-1 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode("form");
                        setSelectedDocId(null);
                        resetForm(fields);
                      }}
                      className={`h-8 rounded-lg px-4 text-sm font-medium transition ${
                        viewMode === "form"
                          ? "bg-[#DA291C] text-white shadow-sm"
                          : "text-neutral-600 hover:bg-white hover:text-neutral-900"
                      }`}
                    >
                      Add New
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode("list");
                        setSelectedDocId(null);
                        resetForm(fields);
                      }}
                      className={`h-8 rounded-lg px-4 text-sm font-medium transition ${
                        viewMode === "list"
                          ? "bg-[#DA291C] text-white shadow-sm"
                          : "text-neutral-600 hover:bg-white hover:text-neutral-900"
                      }`}
                    >
                      Data List
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {viewMode === "list" ? (
                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
                  <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                    <h3 className="text-sm font-semibold text-neutral-800">Records</h3>
                    <span className="text-xs text-neutral-500">{entries.length} total</span>
                  </div>
                  {loading ? (
                    <p className="p-6 text-sm text-neutral-500">Loading...</p>
                  ) : entries.length === 0 ? (
                    <p className="m-4 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
                      No records found for this dataset and locale.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            {tableColumns.map((f) => (
                              <th key={f.key} className="whitespace-nowrap px-4 py-3">{f.label}</th>
                            ))}
                            <th className="whitespace-nowrap px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {entries.map((entry) => (
                            <tr
                              key={entry.docId}
                              onClick={() => { setSelectedDocId(entry.docId); setViewMode("form"); }}
                              className={`cursor-pointer align-top transition hover:bg-neutral-50 ${
                                selectedDocId === entry.docId ? "bg-[#DA291C]/[0.03]" : "bg-white"
                              }`}
                            >
                              {tableColumns.map((f) => (
                                <td key={f.key} className="px-4 py-3 text-sm text-neutral-700">
                                  {f.key === "externalLink" && entry.values.externalLink ? (
                                    <a
                                      href={String(entry.values.externalLink)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="line-clamp-1 block max-w-[220px] text-[#DA291C] underline hover:text-[#A51414]"
                                    >
                                      {String(entry.values.externalLink)}
                                    </a>
                                  ) : (
                                    <span className="line-clamp-2 block max-w-[220px] break-words">
                                      {formatCellValue(f, entry.values[f.key]) || "—"}
                                    </span>
                                  )}
                                </td>
                              ))}
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); setSelectedDocId(entry.docId); setViewMode("form"); }}
                                    className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); setPendingDelete(entry); }}
                                    className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <form className="rounded-2xl border border-neutral-200 bg-white" onSubmit={handleSubmit}>
                  <div className="border-b border-neutral-200 px-4 py-4 sm:px-5">
                    <h3 className="text-sm font-semibold text-neutral-800">{selectedDocId ? "Edit Entry" : "Create Entry"}</h3>
                    <p className="mt-1 text-xs text-neutral-500">
                      {khmerActive
                        ? "Fill in both the English and Khmer versions below."
                        : selectedDocId
                          ? `Editing ${locale.toUpperCase()} record.`
                          : `New content will be saved in ${locale.toUpperCase()} only. Switch locale above to post in another language.`}
                    </p>
                  </div>

                  {/* English / current-locale fields */}
                  {khmerActive && (
                    <div className="px-4 pt-4 sm:px-5">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">
                        🇬🇧 English
                      </span>
                    </div>
                  )}
                  <FieldInputs fields={fields} values={values} onChange={updateValue} />

                  {/* Optional Khmer version (when creating or editing an English entry) */}
                  {locale === "en" && (
                    <div className="border-t border-neutral-200 px-4 py-4 sm:px-5">
                      <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-neutral-300 accent-[#DA291C]"
                          checked={addKhmer}
                          onChange={(event) => void handleToggleKhmer(event.target.checked)}
                        />
                        <span className="text-sm font-medium text-neutral-700">
                          {selectedDocId ? "Also add / edit the Khmer (ខ្មែរ) version" : "Also add Khmer (ខ្មែរ) version"}
                        </span>
                      </label>
                      <p className="mt-1 pl-6 text-xs text-neutral-500">
                        {selectedDocId
                          ? "Edits the existing Khmer translation, or creates one if it doesn't exist yet."
                          : "Leave unchecked to publish in English only."}
                      </p>
                    </div>
                  )}

                  {khmerActive && (
                    <>
                      <div className="border-t border-neutral-200 px-4 pt-4 sm:px-5">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">
                          🇰🇭 ខ្មែរ (Khmer)
                          {selectedDocId && (
                            <span className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-500">
                              {kmDocId ? "Editing" : "New"}
                            </span>
                          )}
                        </span>
                        <p className="mt-1.5 text-xs text-neutral-500">
                          Shared with the English version:{" "}
                          {fields.filter(isSharedField).map((field) => field.label).join(", ")}.
                        </p>
                      </div>
                      <FieldInputs fields={khmerFields} values={kmValues} onChange={updateKmValue} />
                    </>
                  )}

                  <div className="border-t border-neutral-200 px-4 py-4 sm:px-5">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-[#DA291C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A51414] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting
                        ? "Saving..."
                        : selectedDocId
                          ? khmerActive ? "Update (EN + Khmer)" : "Update Entry"
                          : khmerActive ? "Create (EN + Khmer)" : "Create Entry"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        </div>
      </AdminPanel>

      {/* Delete confirm modal */}
      {pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-neutral-900">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-neutral-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-neutral-900">
                {String(pendingDelete.values.title ?? pendingDelete.values.action ?? pendingDelete.values.event ?? "this record")}
              </span>
              ? Both the English and Khmer versions will be removed. This action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const docId = pendingDelete.docId;
                  setPendingDelete(null);
                  void handleDelete(docId);
                }}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
