"use client";

import { useEffect, useState } from "react";
import { fetchContent } from "@/lib/contentApi";

type PublishedForm = { id: string; eventRef: string };

/**
 * Event id → "/register/<formId>" for every event linked to a published registration form.
 * Forms point at events by title (as typed in the Form Builder), in English or Khmer.
 */
export function useRegistrationLinks(): Record<number, string> {
  const [links, setLinks] = useState<Record<number, string>>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/register/forms")
        .then((res) => (res.ok ? res.json() : { forms: [] }))
        .then((data: { forms?: PublishedForm[] }) => data.forms ?? [])
        .catch(() => [] as PublishedForm[]),
      fetchContent("en").catch(() => null),
      fetchContent("km").catch(() => null),
    ]).then(([forms, en, km]) => {
      if (!active || forms.length === 0) return;
      const byRef = new Map(forms.filter((f) => f.eventRef).map((f) => [f.eventRef.trim(), `/register/${f.id}`]));
      const result: Record<number, string> = {};
      for (const event of [...(en?.events ?? []), ...(km?.events ?? [])]) {
        const href = byRef.get(event.title.trim());
        if (href && !result[event.id]) result[event.id] = href;
      }
      setLinks(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return links;
}
