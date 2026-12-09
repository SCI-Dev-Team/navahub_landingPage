"use client";

import { HiArrowDownTray, HiDocumentText } from "react-icons/hi2";
import type { EventDocument, EventDocumentItem } from "@/lib/events";
import { documentFormat } from "@/lib/eventSchedule";

type T = (key: string) => string;

/** One linked file: the whole row opens it in a new tab. */
function DocumentRow({ doc, t }: { doc: EventDocument; t: T }) {
  const format = documentFormat(doc);
  const details = [format, doc.size].filter(Boolean).join(" · ");
  return (
    <li>
      <a
        href={doc.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 rounded-lg border border-cw-line bg-white px-3.5 py-3 transition hover:border-cw-green/50 hover:shadow-sm"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cw-mint text-cw-green">
          <HiDocumentText className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-snug text-cw-ink group-hover:text-cw-green">
            {doc.title}
          </span>
          {(doc.category || doc.reference || details) && (
            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-cw-muted">
              {doc.category && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-cw-muted">{doc.category}</span>
              )}
              {doc.reference && <span className="font-mono text-[11px]">{doc.reference}</span>}
              {details && <span className="font-semibold uppercase text-cw-muted">{details}</span>}
            </span>
          )}
        </span>
        <span className="hidden shrink-0 items-center gap-1.5 text-xs font-bold text-cw-green sm:inline-flex">
          {t("events.download")}
          <HiArrowDownTray className="h-4 w-4" />
        </span>
        <HiArrowDownTray className="h-5 w-5 shrink-0 text-cw-green sm:hidden" aria-label={t("events.download")} />
      </a>
    </li>
  );
}

export default function EventDocuments({
  items,
  downloads,
  t,
}: {
  items: EventDocumentItem[];
  downloads: EventDocument[];
  t: T;
}) {
  if (items.length === 0 && downloads.length === 0) return null;

  const fileCount =
    downloads.length === 1
      ? t("events.fileCount.one")
      : t("events.fileCount.many").replace("{n}", String(downloads.length));

  return (
    <section id="documents" className="scroll-mt-40 bg-cw-paper px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 h-1 w-10 bg-cw-red" />
        <h2 className="text-2xl font-bold uppercase tracking-wide text-cw-ink sm:text-3xl">{t("events.documents")}</h2>

        {items.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-cw-ink">{t("events.documentsByItem")}</h3>
            <div className="mt-4 overflow-hidden border border-cw-line bg-white">
              <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-4 border-b border-cw-line bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-cw-muted sm:grid-cols-[80px_minmax(0,1fr)] sm:px-6">
                <span>{t("events.item")}</span>
                <span>{t("events.itemTitle")}</span>
              </div>
              <ol className="divide-y divide-gray-100">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="grid grid-cols-[56px_minmax(0,1fr)] gap-4 px-4 py-4 sm:grid-cols-[80px_minmax(0,1fr)] sm:px-6"
                  >
                    <span className="pt-0.5 text-sm font-bold tabular-nums text-cw-green">{item.number}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug text-cw-ink sm:text-base">{item.title}</p>
                      {item.documents.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {item.documents.map((doc) => (
                            <DocumentRow key={doc.id} doc={doc} t={t} />
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {downloads.length > 0 && (
          <div className="mt-10">
            <h3 className="text-lg font-bold text-cw-ink">
              {t("events.downloads")} <span className="text-sm font-semibold text-cw-muted">· {fileCount}</span>
            </h3>
            <ul className="mt-4 grid gap-3 lg:grid-cols-2">
              {downloads.map((doc) => (
                <DocumentRow key={doc.id} doc={doc} t={t} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
