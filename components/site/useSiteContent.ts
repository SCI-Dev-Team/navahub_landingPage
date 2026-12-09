"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { fetchContent, type ContentPayload } from "@/lib/contentApi";
import type { Locale } from "@/lib/i18n";

/** Khmer lists, plus any English-only items (so nothing disappears for Khmer visitors). */
function withEnglishFallback(km: ContentPayload, en: ContentPayload): ContentPayload {
  const merge = <T extends { id: number }>(primary: T[], fallback: T[]) => {
    const ids = new Set(primary.map((item) => item.id));
    return [...primary, ...fallback.filter((item) => !ids.has(item.id))].sort((a, b) => a.id - b.id);
  };
  return {
    projects: merge(km.projects, en.projects),
    events: merge(km.events, en.events),
    resources: merge(km.resources, en.resources),
    actions: merge(km.actions, en.actions),
    artworks: merge(km.artworks ?? [], en.artworks ?? []),
    settings: km.settings,
  };
}

type State = { locale: Locale; data: ContentPayload | null; error: boolean };

/** Site content for the current language: { data } once loaded, { loading } meanwhile, { error } on failure. */
export function useSiteContent(): { data: ContentPayload | null; loading: boolean; error: boolean } {
  const { locale } = useI18n();
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchContent(locale), locale === "en" ? null : fetchContent("en")])
      .then(([content, english]) => {
        if (active) setState({ locale, data: english ? withEnglishFallback(content, english) : content, error: false });
      })
      .catch(() => {
        if (active) setState({ locale, data: null, error: true });
      });
    return () => {
      active = false;
    };
  }, [locale]);

  if (!state || state.locale !== locale) return { data: null, loading: true, error: false };
  return { data: state.data, loading: false, error: state.error };
}
