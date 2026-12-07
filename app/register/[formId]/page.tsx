"use client";

import { use, useEffect, useRef, useState } from "react";
import type { EventForm, FormField } from "@/lib/formBuilder";
import { fetchContent } from "@/lib/contentApi";
import type { EventAnnouncement } from "@/lib/events";
import { defaultLocale } from "@/lib/i18n";
import { normalizeSections, getAllFields } from "@/lib/formBuilder";
import { toastError } from "@/lib/toast";

type FieldAnswer = string | boolean | number | string[];

function formatAnswer(value: FieldAnswer | undefined): string {
  if (Array.isArray(value)) return value.join(", ");
  if (value === true) return "Yes";
  if (value === false) return "";
  return value == null ? "" : String(value);
}

function FormInput({
  field,
  value,
  onChange,
}: {
  field: FormField;
  value: FieldAnswer;
  onChange: (val: FieldAnswer) => void;
}) {
  const base =
    "w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm text-neutral-800 outline-none transition focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/20";

  switch (field.type) {
    case "textarea":
      return (
        <textarea
          rows={4}
          value={String(value)}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base + " resize-y"}
        />
      );
    case "select":
      return (
        <select
          value={String(value)}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        >
          <option value="">-- Select an option --</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    case "checkbox-group":
      return (
        <div className="space-y-2">
          {(field.options ?? []).map((opt) => (
            <div key={opt} className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`${field.id}-${opt}`}
                checked={Array.isArray(value) && (value as string[]).includes(opt)}
                onChange={(e) => {
                  const current = Array.isArray(value) ? (value as string[]) : [];
                  onChange(
                    e.target.checked
                      ? [...current, opt]
                      : current.filter((o) => o !== opt)
                  );
                }}
                className="h-4 w-4 rounded border-neutral-300 accent-[#DA291C]"
              />
              <label htmlFor={`${field.id}-${opt}`} className="text-sm text-neutral-700 cursor-pointer">{opt}</label>
            </div>
          ))}
        </div>
      );
    case "checkbox":
      return (
        <div className="flex items-center gap-2 pt-1">
          <input
            id={`field-${field.id}`}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 accent-[#DA291C]"
          />
          <label htmlFor={`field-${field.id}`} className="text-sm text-neutral-700 cursor-pointer">
            {field.placeholder || "Yes"}
          </label>
        </div>
      );
    case "number":
      return (
        <input
          type="number"
          value={String(value)}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        />
      );
    case "email":
      return (
        <input
          type="email"
          value={String(value)}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        />
      );
    case "phone":
      return (
        <input
          type="tel"
          value={String(value)}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        />
      );
    default:
      return (
        <input
          type="text"
          value={String(value)}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        />
      );
  }
}

function defaultAnswer(field: FormField): FieldAnswer {
  if (field.type === "checkbox") return false;
  if (field.type === "checkbox-group") return [];
  if (field.type === "number") return "";
  return "";
}

export default function RegisterPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = use(params);

  const [form, setForm] = useState<EventForm | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "not-found" | "closed" | "ready">("loading");
  const [sections, setSections] = useState<ReturnType<typeof normalizeSections>>([]);
  const [currentSection, setCurrentSection] = useState(0);

  const [answers, setAnswers] = useState<Record<string, FieldAnswer>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">("idle");
  const [confirmation, setConfirmation] = useState<{ code: string; qrDataUrl: string } | null>(null);
  const [linkedEvent, setLinkedEvent] = useState<EventAnnouncement | null>(null);

  const ticketRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState<"image" | "pdf" | null>(null);

  async function downloadTicket(kind: "image" | "pdf") {
    if (!ticketRef.current) return;
    setSaving(kind);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(ticketRef.current, { pixelRatio: 2, cacheBust: true });
      const fileBase = `registration-${confirmation?.code ?? "ticket"}`;

      if (kind === "image") {
        const link = document.createElement("a");
        link.download = `${fileBase}.png`;
        link.href = dataUrl;
        link.click();
      } else {
        const { jsPDF } = await import("jspdf");
        const img = new window.Image();
        img.src = dataUrl;
        await new Promise((resolve) => { img.onload = resolve; });
        const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [img.width, img.height] });
        pdf.addImage(dataUrl, "PNG", 0, 0, img.width, img.height);
        pdf.save(`${fileBase}.pdf`);
      }
    } catch {
      toastError("Could not generate the file. Please try again.");
    } finally {
      setSaving(null);
    }
  }

  /* ── Fetch form schema from public API ─────────────────────────────────── */
  useEffect(() => {
    fetch(`/api/register/${formId}/schema`)
      .then(async (res) => {
        if (res.status === 404) { setLoadState("not-found"); return; }
        if (res.status === 403) { setLoadState("closed"); return; }
        if (!res.ok) { setLoadState("not-found"); return; }
        const data = (await res.json()) as EventForm;
        setForm(data);
        // If this form references an event, try to load that event's data (image, title, etc.)
        if (data.eventRef) {
          try {
            const content = await fetchContent(defaultLocale);
            const found = content.events.find(
              (ev) => ev.title === data.eventRef || String(ev.id) === String(data.eventRef)
            );
            if (found) setLinkedEvent(found);
          } catch {
            // ignore content fetch failures — not critical
          }
        }
        const normalized = normalizeSections({ sections: data.sections ?? [], fields: data.fields });
        setSections(normalized);
        const initial: Record<string, FieldAnswer> = {};
        for (const f of getAllFields(normalized)) {
          initial[f.id] = defaultAnswer(f);
        }
        setAnswers(initial);
        setLoadState("ready");
      })
      .catch(() => setLoadState("not-found"));
  }, [formId]);

  /* ── Render states ──────────────────────────────────────────────────────── */
  if (loadState === "loading") {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#DA291C] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (loadState === "not-found") {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
            <span className="text-2xl">🔍</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-900">Form Not Found</h1>
          <p className="mt-2 text-sm text-neutral-500">This registration form does not exist.</p>
        </div>
      </div>
    );
  }

  if (loadState === "closed") {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100">
            <span className="text-2xl">🔒</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-900">Registration Closed</h1>
          <p className="mt-2 text-sm text-neutral-500">
            This registration form is not currently open.
          </p>
        </div>
      </div>
    );
  }

  if (submitState === "success") {
    const details = getAllFields(sections)
      .map((f) => ({ id: f.id, label: f.label, value: formatAnswer(answers[f.id]) }))
      .filter((d) => d.value);

    return (
      <div className="flex min-h-screen flex-col items-center bg-[#f3f4f6] px-4 py-10">
        {/* Success note */}
        <div className="mb-5 flex items-center gap-2 text-[#15803d]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dcfce7]">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <p className="text-sm font-semibold">You&apos;re registered!</p>
        </div>

        {/* ── Ticket (captured for image/PDF) ── */}
        <div ref={ticketRef} className="w-full max-w-sm" style={{ background: "#f3f4f6" }}>
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_rgba(15,23,42,0.12)]">
            {/* Top accent */}
            <div className="h-1.5 bg-[#DA291C]" />

            {/* Header + details */}
            <div className="px-6 pb-5 pt-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#DA291C]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth={1.8}>
                    <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z" strokeLinejoin="round" />
                    <path d="M14 7v10" strokeLinecap="round" strokeDasharray="2 2" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg font-bold leading-snug text-[#1f2937]">{form?.title}</h1>
                  {form?.eventRef && <p className="mt-0.5 text-xs text-[#9ca3af]">{form.eventRef}</p>}
                </div>
              </div>

              {linkedEvent && linkedEvent.image && (
                <div className="mt-4 flex justify-center">
                  <div className="overflow-hidden rounded-2xl border border-neutral-100 shadow-sm w-full max-w-[360px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={linkedEvent.image} alt={linkedEvent.title} className="block w-full h-44 sm:h-52 object-cover" />
                  </div>
                </div>
              )}

              {details.length > 0 && (
                <dl className="mt-5 space-y-2.5">
                  {details.map((d) => (
                    <div key={d.id} className="flex gap-3 text-sm">
                      <dt className="w-28 flex-shrink-0 text-[#9ca3af]">{d.label}</dt>
                      <dd className="flex-1 break-words font-medium text-[#374151]">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {linkedEvent?.location && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-neutral-600">
                  <svg className="h-4 w-4 text-[#9ca3af]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5s-3 1.343-3 3 1.343 3 3 3z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4.5 8-10a8 8 0 10-16 0c0 5.5 8 10 8 10z" />
                  </svg>
                  <span className="font-medium">{linkedEvent.location}</span>
                </div>
              )}
              {linkedEvent?.mapLink && (
                <div className="mt-2 flex justify-center">
                  <a
                    href={linkedEvent.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[#DA291C] hover:underline break-words"
                  >
                    {linkedEvent.mapLink}
                  </a>
                </div>
              )}
            </div>

            {/* Perforated divider */}
            <div className="relative">
              <div className="absolute left-0 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3f4f6]" />
              <div className="absolute right-0 top-1/2 h-6 w-6 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3f4f6]" />
              <div className="border-t-2 border-dashed border-[#e5e7eb]" />
            </div>

            {/* QR + confirmation code */}
            <div className="px-6 pb-6 pt-6 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9ca3af]">Scan at check-in</p>
              {confirmation && (
                <>
                  <div className="mt-3 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={confirmation.qrDataUrl} alt="Registration QR Code" width={180} height={180} className="rounded-lg" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-bold tracking-[0.3em] text-[#111827]">
                    {confirmation.code}
                  </p>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-center border-t border-[#f3f4f6] bg-[#fafafa] px-6 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                Children Week · Save the Children
              </span>
            </div>
          </div>
        </div>

        {/* ── Actions (not part of the captured ticket) ── */}
        <div className="mt-6 flex w-full max-w-sm items-center gap-2">
          <button
            type="button"
            onClick={() => void downloadTicket("image")}
            disabled={saving !== null}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#DA291C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b8211a] disabled:opacity-60"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {saving === "image" ? "Saving…" : "Save as Image"}
          </button>
          <button
            type="button"
            onClick={() => void downloadTicket("pdf")}
            disabled={saving !== null}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-60"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {saving === "pdf" ? "Saving…" : "Save as PDF"}
          </button>
          <button
            type="button"
            onClick={() => confirmation && navigator.clipboard.writeText(confirmation.code)}
            title="Copy confirmation code"
            className="flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:bg-neutral-50"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        {/* Brand header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-neutral-900">{form?.title}</h1>
          {form?.description && (
            <p className="mt-2 text-sm text-neutral-500">{form.description}</p>
          )}
          {form?.eventRef && (
            <p className="mt-1 text-xs text-neutral-400">Event: {form.eventRef}</p>
          )}
        </div>

        {/* Section progress indicator */}
        {sections.length > 1 && (
          <div className="mb-6">
            {/* Step dots */}
            <div className="flex items-center justify-center gap-0">
              {sections.map((sec, i) => (
                <div key={sec.id} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      // Only allow navigating to already-visited sections
                      if (i < currentSection) {
                        setCurrentSection(i);
                      }
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                      i === currentSection
                        ? "bg-[#DA291C] text-white shadow-sm"
                        : i < currentSection
                        ? "bg-[#DA291C]/20 text-[#DA291C] cursor-pointer hover:bg-[#DA291C]/30"
                        : "bg-neutral-200 text-neutral-400 cursor-default"
                    }`}
                  >
                    {i < currentSection ? (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </button>
                  {i < sections.length - 1 && (
                    <div className={`h-0.5 w-8 transition-colors ${i < currentSection ? "bg-[#DA291C]/40" : "bg-neutral-200"}`} />
                  )}
                </div>
              ))}
            </div>
            {/* Section label */}
            <p className="mt-3 text-center text-xs text-neutral-500">
              Section <span className="font-semibold text-neutral-700">{currentSection + 1}</span> of{" "}
              <span className="font-semibold text-neutral-700">{sections.length}</span>
              {sections[currentSection]?.title && (
                <> — <span className="font-medium text-neutral-700">{sections[currentSection].title}</span></>
              )}
            </p>
          </div>
        )}

        {/* Section card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // Validate current section required fields
            const sec = sections[currentSection];
            for (const field of sec?.fields ?? []) {
              if (!field.required) continue;
              const val = answers[field.id];
              if (field.type === "checkbox-group") {
                if (!Array.isArray(val) || val.length === 0) {
                  toastError(`"${field.label}" requires at least one selection.`);
                  return;
                }
              } else if (field.type !== "checkbox" && (val === "" || val === undefined || val === null)) {
                toastError(`"${field.label}" is required.`);
                return;
              }
            }
            if (currentSection < sections.length - 1) {
              setCurrentSection((p) => p + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
              // Last section — submit
              void (async () => {
                setSubmitting(true);
                try {
                  const res = await fetch(`/api/register/${formId}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(answers),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    toastError(data.error ?? "Submission failed. Please try again.");
                    setSubmitState("error");
                  } else {
                    setConfirmation({ code: data.confirmationCode, qrDataUrl: data.qrDataUrl });
                    setSubmitState("success");
                  }
                } catch {
                  toastError("Network error. Please check your connection and try again.");
                  setSubmitState("error");
                } finally {
                  setSubmitting(false);
                }
              })();
            }
          }}
          className="rounded-2xl border border-neutral-200 bg-white px-6 py-7 shadow-sm"
        >
          {/* Section heading (single-section forms don't need it) */}
          {sections.length > 1 && sections[currentSection] && (
            <div className="mb-6 pb-4 border-b border-neutral-100">
              <h2 className="text-base font-semibold text-neutral-900">{sections[currentSection].title}</h2>
              {sections[currentSection].description && (
                <p className="mt-1 text-sm text-neutral-500">{sections[currentSection].description}</p>
              )}
            </div>
          )}

          {/* Fields for current section */}
          <div className="space-y-5">
            {(sections[currentSection]?.fields ?? []).map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label className="block text-sm font-medium text-neutral-700">
                  {field.label}
                  {field.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <FormInput
                  field={field}
                  value={answers[field.id] ?? defaultAnswer(field)}
                  onChange={(val) => {
                    setAnswers((prev) => ({ ...prev, [field.id]: val }));
                  }}
                />
              </div>
            ))}
          </div>

          {/* Navigation buttons */}
          <div className={`mt-7 flex ${currentSection > 0 ? "justify-between" : "justify-end"}`}>
            {currentSection > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCurrentSection((p) => p - 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
              >
                ← Back
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#DA291C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#b8211a] disabled:opacity-60 transition"
            >
              {submitting
                ? "Submitting…"
                : currentSection < sections.length - 1
                ? "Next →"
                : "Submit Registration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
