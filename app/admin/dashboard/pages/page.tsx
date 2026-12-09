"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { clientAuth } from "@/lib/firebaseClient";
import AdminShell, { AdminPanel } from "@/components/AdminShell";
import { AddButton, EmptyList, Field, RowActions, inputClass, move } from "@/components/admin/editorParts";
import {
  CARD_FIELD_LABELS,
  PAGE_IDS,
  PAGE_LABELS,
  PAGE_PATHS,
  fieldsFor,
  type CopyCard,
  type CopyField,
  type PageId,
} from "@/lib/pageContent";
import { toastError, toastSuccess } from "@/lib/toast";

const PIN_SESSION_KEY = "navahub_pin_verified";

type Lang = "en" | "km";
/** Form state: text and multiline fields are strings, "lines" are edited as one string (one item per line). */
type FormCopy = Record<string, string | CopyCard[]>;
type Form = { en: FormCopy; km: FormCopy };

function toForm(page: PageId, raw: Record<string, unknown> | undefined): FormCopy {
  const out: FormCopy = {};
  for (const field of fieldsFor(page)) {
    const value = raw?.[field.key];
    if (field.type === "cards") out[field.key] = Array.isArray(value) ? (value as CopyCard[]) : [];
    else if (field.type === "lines") out[field.key] = Array.isArray(value) ? value.join("\n") : "";
    else out[field.key] = typeof value === "string" ? value : "";
  }
  return out;
}

async function pagesRequest(user: User, init?: RequestInit, page?: PageId) {
  const token = await user.getIdToken();
  const res = await fetch(`/api/admin/pages${page ? `?page=${page}` : ""}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof json.error === "string" ? json.error : "Request failed.");
  return json as { en: Record<string, unknown>; km: Record<string, unknown>; exists?: boolean };
}

function CardsEditor({
  field,
  cards,
  onChange,
}: {
  field: Extract<CopyField, { type: "cards" }>;
  cards: CopyCard[];
  onChange: (cards: CopyCard[]) => void;
}) {
  const update = (index: number, patch: Partial<CopyCard>) => onChange(cards.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          {cards.length} {cards.length === 1 ? "card" : "cards"}
        </p>
        <AddButton onClick={() => onChange([...cards, { title: "", text: "" }])}>Add card</AddButton>
      </div>
      {cards.length === 0 && <EmptyList>No cards yet.</EmptyList>}
      {cards.map((card, index) => (
        <div key={index} className="rounded-lg border border-neutral-200 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">Card {index + 1}</span>
            <div className="flex items-center">
              <RowActions
                noun="card"
                index={index}
                count={cards.length}
                onMove={(dir) => onChange(move(cards, index, dir))}
                onDelete={() => onChange(cards.filter((_, i) => i !== index))}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {field.cardFields.map((key) => (
              <Field key={key} label={CARD_FIELD_LABELS[key]} className={key === "text" ? "sm:col-span-2" : ""}>
                {key === "text" ? (
                  <textarea rows={3} value={card[key] ?? ""} onChange={(e) => update(index, { [key]: e.target.value })} className={inputClass} />
                ) : (
                  <input type="text" value={card[key] ?? ""} onChange={(e) => update(index, { [key]: e.target.value })} className={inputClass} />
                )}
              </Field>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PageContentAdmin() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<PageId>("home");
  const [lang, setLang] = useState<Lang>("en");
  const [form, setForm] = useState<Form | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(PIN_SESSION_KEY) !== "true") {
      router.replace("/admin");
      return;
    }
    return onAuthStateChanged(clientAuth, (firebaseUser) => {
      if (!firebaseUser) {
        router.replace("/admin/login");
        return;
      }
      setUser(firebaseUser);
    });
  }, [router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    pagesRequest(user, undefined, page)
      .then((json) => {
        if (!active) return;
        const next = { en: toForm(page, json.en), km: toForm(page, json.km) };
        setForm(next);
        setSaved(JSON.stringify(next));
        setMissing(json.exists === false);
      })
      .catch((e: Error) => active && toastError(e.message));
    return () => {
      active = false;
    };
  }, [user, page]);

  const dirty = form !== null && JSON.stringify(form) !== saved;
  const fields = fieldsFor(page);
  const groups = useMemo(() => {
    const out: { name: string; fields: CopyField[] }[] = [];
    for (const field of fields) {
      const last = out[out.length - 1];
      if (last?.name === field.group) last.fields.push(field);
      else out.push({ name: field.group, fields: [field] });
    }
    return out;
  }, [fields]);

  function choosePage(next: PageId) {
    if (next === page) return;
    if (dirty && !window.confirm("You have unsaved changes on this page. Leave without saving?")) return;
    setForm(null);
    setPage(next);
  }

  function setValue(key: string, value: string | CopyCard[]) {
    setForm((prev) => (prev ? { ...prev, [lang]: { ...prev[lang], [key]: value } } : prev));
  }

  async function save() {
    if (!user || !form) return;
    setSaving(true);
    try {
      const json = await pagesRequest(user, { method: "PUT", body: JSON.stringify({ page, en: form.en, km: form.km }) });
      const next = { en: toForm(page, json.en), km: toForm(page, json.km) };
      setForm(next);
      setSaved(JSON.stringify(next));
      setMissing(false);
      toastSuccess(`${PAGE_LABELS[page]} saved. The public site is updated.`);
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut(clientAuth);
    sessionStorage.removeItem(PIN_SESSION_KEY);
    router.push("/admin");
  }

  if (!user) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#f4f4f5]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#164b40] border-t-transparent" />
      </div>
    );
  }

  const values = form?.[lang] ?? {};

  return (
    <AdminShell
      title="Page content"
      subtitle="Words on the public pages, in English and Khmer"
      user={user}
      onSignOut={() => void handleSignOut()}
      backHref="/admin/dashboard"
      backLabel="Dashboard"
    >
      <AdminPanel>
        <div className="grid h-full min-h-0 lg:grid-cols-[220px_1fr]">
          <aside className="border-b border-neutral-200 p-4 lg:border-b-0 lg:border-r">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Pages</p>
            <nav className="flex flex-wrap gap-1.5 lg:flex-col">
              {PAGE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => choosePage(id)}
                  aria-current={id === page ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    id === page ? "bg-[#164b40] text-white" : "text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  {PAGE_LABELS[id]}
                </button>
              ))}
            </nav>
          </aside>

          <section className="flex min-h-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-5 py-3 sm:px-6">
              <div className="flex rounded-lg border border-neutral-200 p-0.5" role="tablist" aria-label="Language">
                {(["en", "km"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="tab"
                    aria-selected={lang === l}
                    onClick={() => setLang(l)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium ${lang === l ? "bg-[#164b40] text-white" : "text-neutral-600"}`}
                  >
                    {l === "en" ? "English" : "ខ្មែរ Khmer"}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <a href={PAGE_PATHS[page]} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#164b40] underline underline-offset-4">
                  View page ↗
                </a>
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={!form || saving || !dirty}
                  className="rounded-xl bg-[#164b40] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#12382f] disabled:opacity-50"
                >
                  {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              {!form ? (
                <div className="flex justify-center py-16">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#164b40] border-t-transparent" />
                </div>
              ) : (
                <div className="max-w-3xl space-y-8">
                  {missing && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      This page has no text in the database yet, so these sections are empty on the site.
                    </p>
                  )}
                  {lang === "km" && (
                    <p className="text-sm text-neutral-600">Leave a Khmer field empty to show the English text there.</p>
                  )}
                  {groups.map((group) => (
                    <fieldset key={group.name} className="space-y-4">
                      <legend className="mb-3 w-full border-b border-neutral-100 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                        {group.name}
                      </legend>
                      {group.fields.map((field) => {
                        const value = values[field.key];
                        const id = `${page}-${lang}-${field.key}`;
                        return (
                          <div key={field.key} className="space-y-1.5">
                            <label htmlFor={field.type === "cards" ? undefined : id} className="block text-sm font-medium text-neutral-700">
                              {field.label}
                            </label>
                            {field.type === "cards" ? (
                              <CardsEditor field={field} cards={Array.isArray(value) ? value : []} onChange={(cards) => setValue(field.key, cards)} />
                            ) : field.type === "text" ? (
                              <input
                                id={id}
                                type="text"
                                lang={lang}
                                value={typeof value === "string" ? value : ""}
                                placeholder={lang === "km" ? (typeof form.en[field.key] === "string" ? (form.en[field.key] as string) : "") : ""}
                                onChange={(e) => setValue(field.key, e.target.value)}
                                className={inputClass}
                              />
                            ) : (
                              <textarea
                                id={id}
                                lang={lang}
                                rows={field.type === "lines" ? 5 : 4}
                                value={typeof value === "string" ? value : ""}
                                placeholder={lang === "km" ? (typeof form.en[field.key] === "string" ? (form.en[field.key] as string) : "") : ""}
                                onChange={(e) => setValue(field.key, e.target.value)}
                                className={inputClass}
                              />
                            )}
                            {(field.help || field.type === "lines" || field.type === "multiline") && (
                              <p className="text-xs text-neutral-500">
                                {[
                                  field.type === "lines" ? "One item per line." : "",
                                  field.type === "multiline" ? "Leave a blank line between paragraphs." : "",
                                  field.help ?? "",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </fieldset>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </AdminPanel>
    </AdminShell>
  );
}
