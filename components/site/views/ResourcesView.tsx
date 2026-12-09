"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import { useSiteContent } from "@/components/site/useSiteContent";
import { H3, Loading, MaybeLink, PageTop, Subtle, Tag, Wrap } from "@/components/site/ui";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS, isSafeLink, type ResourceType } from "@/lib/siteContent";
import type { PageDoc } from "@/lib/pageContent";

export default function ResourcesView({ copy }: { copy: PageDoc | null }) {
  const { locale, tx } = useI18n();
  const c = usePageCopy("resources", copy);
  const { data, loading } = useSiteContent();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<ResourceType | "all">("all");
  const label = (key: ResourceType | "all") => RESOURCE_TYPE_LABELS[key][locale === "km" ? 1 : 0];

  const query = search.trim().toLowerCase();
  const matches = (data?.resources ?? []).filter(
    (r) =>
      (type === "all" || r.type === type) &&
      (!query || [r.title, r.description, r.source].join(" ").toLowerCase().includes(query)),
  );

  return (
    <>
      <PageTop
        eyebrow={c.text("topEyebrow")}
        title={c.text("topTitle")}
        lead={c.text("topLead")}
      />
      <Wrap>
        <div className="my-[25px] flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tx("Search resources…", "ស្វែងរកឯកសារ…")}
            aria-label={tx("Search resources", "ស្វែងរកឯកសារ")}
            className="min-w-[220px] flex-1 rounded-[5px] border border-cw-line p-[13px]"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ResourceType | "all")}
            aria-label={tx("Resource type", "ប្រភេទឯកសារ")}
            className="rounded-[5px] border border-cw-line bg-white p-[13px]"
          >
            {(["all", ...RESOURCE_TYPES] as const).map((key) => (
              <option key={key} value={key}>
                {label(key)}
              </option>
            ))}
          </select>
        </div>
        <Subtle>
          {c.text("placeholderNote")}
        </Subtle>

        {loading ? (
          <Loading />
        ) : matches.length === 0 ? (
          <div className="rounded-lg bg-cw-paper p-[35px]" aria-live="polite">
            {(data?.resources.length ?? 0) === 0
              ? tx("No resources have been added yet.", "មិនទាន់មានឯកសារត្រូវបានបន្ថែមទេ។")
              : tx(
                  "No resources match your search. Try another keyword or category.",
                  "មិនមានឯកសារត្រូវនឹងការស្វែងរកទេ។ សូមសាកល្បងពាក្យ ឬប្រភេទផ្សេង។",
                )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3" aria-live="polite">
            {matches.map((r) => (
              <article key={r.id} className="flex flex-col rounded-[9px] border border-cw-line bg-white p-[22px] md:p-[26px]">
                <div>
                  {r.type && <Tag>{label(r.type)}</Tag>}
                  <H3>{r.title}</H3>
                  {r.description && <p className="mb-5 text-cw-muted">{r.description}</p>}
                  <div className="my-[18px] text-[13px] text-cw-muted">
                    {r.source && <span className="block">{r.source}</span>}
                    {r.language && <span className="block">{r.language}</span>}
                    <span className="block">
                      {isSafeLink(r.url) ? tx("Available", "អាចទាញយកបាន") : tx("File not yet published", "មិនទាន់ផ្សព្វផ្សាយឯកសារ")}
                    </span>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-3">
                  <MaybeLink url={r.url} label={tx("Download Resource", "ទាញយកឯកសារ")} secondary />
                </div>
              </article>
            ))}
          </div>
        )}

        <Subtle className="mt-[30px]">
          {c.text("usageNote")}
        </Subtle>
      </Wrap>
    </>
  );
}
