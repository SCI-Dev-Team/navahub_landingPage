import type { User } from "firebase/auth";
import type { Dataset, Locale } from "@/lib/dataAdmin";
import type { AdminEntry } from "@/lib/contentApi";

async function authHeaders(user: User): Promise<HeadersInit> {
  const token = await user.getIdToken();
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function apiFetch<T>(user: User, input: string, init?: RequestInit): Promise<T> {
  const headers = await authHeaders(user);
  const res = await fetch(input, { ...init, headers: { ...headers, ...(init?.headers ?? {}) } });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(typeof json.error === "string" ? json.error : "Request failed.");
  }
  return json as T;
}

export async function fetchDatasetEntries(
  user: User,
  dataset: Dataset,
  locale: Locale,
): Promise<AdminEntry[]> {
  const params = new URLSearchParams({ dataset, locale });
  const data = await apiFetch<{ entries: AdminEntry[] }>(user, `/api/admin/data?${params}`);
  return data.entries;
}

export async function createContentEntry(
  user: User,
  payload: {
    dataset: Dataset;
    locale: Locale;
    values: Record<string, string | boolean>;
    /** Reuse an existing entry's id to attach a translation instead of a new record. */
    id?: number;
  },
): Promise<{ id: number }> {
  return apiFetch(user, "/api/admin/data", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createBilingualContentEntry(
  user: User,
  payload: {
    dataset: Dataset;
    enValues: Record<string, string | boolean>;
    kmValues: Record<string, string | boolean>;
  },
): Promise<{ id: number }> {
  return apiFetch(user, "/api/admin/data", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateContentEntry(
  user: User,
  payload: {
    dataset: Dataset;
    docId: string;
    values: Record<string, string | boolean>;
  },
): Promise<void> {
  await apiFetch(user, "/api/admin/data", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteContentEntry(user: User, dataset: Dataset, docId: string): Promise<void> {
  const params = new URLSearchParams({ dataset, docId });
  await apiFetch(user, `/api/admin/data?${params}`, { method: "DELETE" });
}
