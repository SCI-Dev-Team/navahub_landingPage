"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { useSiteContent } from "@/components/site/useSiteContent";
import { H3, Loading, MaybeLink, PageTop, Subtle, Tag, Wrap } from "@/components/site/ui";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS, isSafeLink, type ResourceType } from "@/lib/siteContent";

export default function ResourcesPage() {
  const { locale, tx } = useI18n();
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
        eyebrow={tx("Read. Learn. Share.", "អាន។ រៀនសូត្រ។ ចែករំលែក។")}
        title={tx("Resources & learning", "ឯកសារ និងការរៀនសូត្រ")}
        lead={tx(
          "Find agendas, presentations, research, summaries and reports. Materials are added when ready for publication.",
          "ស្វែងរករបៀបវារៈ បទបង្ហាញ ការស្រាវជ្រាវ សេចក្តីសង្ខេប និងរបាយការណ៍។ ឯកសារនឹងត្រូវបន្ថែមនៅពេលរួចរាល់សម្រាប់ផ្សព្វផ្សាយ។",
        )}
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
          {tx(
            "Entries without a file are placeholders until the actual file is published and linked.",
            "ធាតុដែលគ្មានឯកសារ ជាកន្លែងសម្រាប់បំពេញ រហូតដល់ឯកសារពិតត្រូវបានផ្សព្វផ្សាយ និងភ្ជាប់តំណ។",
          )}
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
          {tx(
            "Please acknowledge the original source when using published materials. Additional permissions or conditions will be stated with the resource.",
            "សូមបញ្ជាក់ប្រភពដើមនៅពេលប្រើឯកសារដែលបានផ្សព្វផ្សាយ។ លក្ខខណ្ឌ ឬការអនុញ្ញាតបន្ថែមនឹងបញ្ជាក់ជាមួយឯកសារ។",
          )}
        </Subtle>
      </Wrap>
    </>
  );
}
