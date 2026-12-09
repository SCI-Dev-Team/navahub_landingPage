"use client";

import { useI18n } from "@/components/I18nProvider";
import {
  pickCopy,
  type CardsKey,
  type CopyCard,
  type LinesKey,
  type PageDoc,
  type PageId,
  type TextKey,
} from "@/lib/pageContent";

/**
 * A page's editable text (from Firestore) in the visitor's language. Keys are checked
 * against the page's schema in lib/pageContent.ts. Empty Khmer values fall back to English.
 */
export function usePageCopy<P extends PageId>(_page: P, doc: PageDoc | null) {
  const { locale } = useI18n();
  return {
    text(key: TextKey<P>): string {
      const value = pickCopy(doc, locale, key);
      return typeof value === "string" ? value : "";
    },
    lines(key: LinesKey<P>): string[] {
      const value = pickCopy(doc, locale, key);
      return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
    },
    cards(key: CardsKey<P>): CopyCard[] {
      const value = pickCopy(doc, locale, key);
      return Array.isArray(value) ? value.filter((v): v is CopyCard => typeof v === "object" && v !== null) : [];
    },
  };
}
