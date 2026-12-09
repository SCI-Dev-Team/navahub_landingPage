"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { clientAuth } from "@/lib/firebaseClient";
import AdminShell, { AdminPanel } from "@/components/AdminShell";
import { EMPTY_SITE_SETTINGS, SITE_SETTINGS_FIELDS, type SiteSettings } from "@/lib/siteContent";
import { toastError, toastSuccess } from "@/lib/toast";

const PIN_SESSION_KEY = "navahub_pin_verified";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none ring-[#164b40]/20 transition focus:border-[#164b40] focus:ring-2";

async function settingsRequest(user: User, init?: RequestInit): Promise<SiteSettings> {
  const token = await user.getIdToken();
  const res = await fetch("/api/admin/settings", {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof json.error === "string" ? json.error : "Request failed.");
  return json.settings as SiteSettings;
}

export default function SiteSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(EMPTY_SITE_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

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
      settingsRequest(firebaseUser)
        .then((s) => setSettings(s))
        .catch((e: Error) => toastError(e.message))
        .finally(() => setLoaded(true));
    });
  }, [router]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      setSettings(await settingsRequest(user, { method: "PUT", body: JSON.stringify({ settings }) }));
      toastSuccess("Site settings saved.");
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

  if (!user || !loaded) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#f4f4f5]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#164b40] border-t-transparent" />
      </div>
    );
  }

  return (
    <AdminShell
      title="Site settings"
      subtitle="Contacts and links used across the site"
      user={user}
      onSignOut={() => void handleSignOut()}
      backHref="/admin/dashboard"
      backLabel="Dashboard"
    >
      <AdminPanel>
        <form onSubmit={handleSave} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          <p className="max-w-2xl text-sm text-neutral-600">
            Leave a field empty while it isn&apos;t confirmed: the site then shows &ldquo;to be confirmed&rdquo;, or a
            disabled &ldquo;Link to be added&rdquo; button, instead of a broken link.
          </p>
          <div className="mt-6 grid max-w-3xl gap-5 sm:grid-cols-2">
            {SITE_SETTINGS_FIELDS.map((field) => (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-sm font-medium text-neutral-700">{field.label}</span>
                <input
                  type={field.kind === "email" ? "email" : field.kind === "phone" ? "tel" : "text"}
                  value={settings[field.key]}
                  placeholder={field.kind === "link" ? "https://… or /register/…" : ""}
                  onChange={(e) => setSettings((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className={inputClass}
                />
                <span className="block text-xs text-neutral-500">{field.hint}</span>
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-8 rounded-xl bg-[#164b40] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12382f] disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </form>
      </AdminPanel>
    </AdminShell>
  );
}
