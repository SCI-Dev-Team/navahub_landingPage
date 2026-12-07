"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { HiArrowLeft } from "react-icons/hi2";
import { useI18n } from "@/components/I18nProvider";
import EventDetail from "@/components/events/EventDetail";
import { fetchContent } from "@/lib/contentApi";
import type { EventAnnouncement } from "@/lib/events";

type LoadState = {
  /** locale:id this result belongs to, so a language switch shows the loader again */
  key: string;
  status: "ready" | "missing" | "error";
  event: EventAnnouncement | null;
  registerHref: string | null;
};

type PublishedForm = { id: string; eventRef: string };

async function fetchPublishedForms(): Promise<PublishedForm[]> {
  try {
    const res = await fetch("/api/register/forms");
    if (!res.ok) return [];
    const data = (await res.json()) as { forms?: PublishedForm[] };
    return data.forms ?? [];
  } catch {
    return [];
  }
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { locale, t } = useI18n();
  const key = `${locale}:${id}`;
  const [state, setState] = useState<LoadState | null>(null);

  useEffect(() => {
    let active = true;
    const eventId = Number(id);

    Promise.all([fetchContent(locale), locale === "en" ? null : fetchContent("en"), fetchPublishedForms()])
      .then(([content, englishContent, forms]) => {
        if (!active) return;
        const english = (englishContent ?? content).events.find((e) => e.id === eventId) ?? null;
        // Show the translation when there is one, otherwise the English original.
        const event = content.events.find((e) => e.id === eventId) ?? english;
        // Registration forms are linked to events by their (English) title.
        const titles = [english?.title, event?.title].filter((title): title is string => Boolean(title)).map((title) => title.trim());
        const form = forms.find((f) => f.eventRef && titles.includes(f.eventRef.trim()));
        setState({
          key,
          status: event ? "ready" : "missing",
          event,
          registerHref: form ? `/register/${form.id}` : null,
        });
      })
      .catch(() => {
        if (active) setState({ key, status: "error", event: null, registerHref: null });
      });

    return () => {
      active = false;
    };
  }, [id, locale, key]);

  useEffect(() => {
    if (state?.event) document.title = `${state.event.title} | Children Week Cambodia`;
  }, [state]);

  if (!state || state.key !== key) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center pt-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DA291C] border-t-transparent" />
      </div>
    );
  }

  if (state.status !== "ready" || !state.event) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 pt-24 text-center">
        <p className="text-lg font-semibold text-[#222221]">
          {state.status === "error" ? t("events.loadError") : t("events.notFound")}
        </p>
        <Link
          href="/#events-announcement"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DA291C] hover:text-[#A51414]"
        >
          <HiArrowLeft className="h-4 w-4" />
          {t("events.backToEvents")}
        </Link>
      </div>
    );
  }

  return <EventDetail event={state.event} registerHref={state.registerHref} t={t} />;
}
