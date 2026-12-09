"use client";

import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import { useSiteContent } from "@/components/site/useSiteContent";
import { BtnLink, Buttons, H2, H3, PageTop, Wrap } from "@/components/site/ui";
import { ACTION_STATUS_LABELS } from "@/lib/siteContent";
import type { PageDoc } from "@/lib/pageContent";

export default function OutcomesView({ copy }: { copy: PageDoc | null }) {
  const { locale, tx } = useI18n();
  const c = usePageCopy("outcomes", copy);
  const steps = c.cards("steps");
  const { data } = useSiteContent();
  const actions = data?.actions ?? [];

  return (
    <>
      <PageTop
        eyebrow={c.text("topEyebrow")}
        title={c.text("topTitle")}
        lead={c.text("topLead")}
      />
      <Wrap>
        {steps.length > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <article key={i} className="border-t-2 border-cw-green pt-[17px]">
                <H3>{step.title}</H3>
                {step.text && <p className="mb-5">{step.text}</p>}
              </article>
            ))}
          </div>
        )}

        <H2 className="mt-[50px]">{c.text("actionsTitle")}</H2>
        <div className="overflow-auto">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr>
                {[
                  ["Action", "សកម្មភាព"],
                  ["Responsible organisation", "ស្ថាប័នទទួលខុសត្រូវ"],
                  ["Next milestone", "ដំណាក់កាលបន្ទាប់"],
                  ["Status", "ស្ថានភាព"],
                ].map(([en, km]) => (
                  <th key={en} scope="col" className="border-b border-cw-line bg-cw-paper p-[17px] text-left">
                    {tx(en, km)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.length > 0 ? (
                actions.map((a) => (
                  <tr key={a.id}>
                    <td className="border-b border-cw-line p-[17px]">{a.action}</td>
                    <td className="border-b border-cw-line p-[17px]">{a.organisation}</td>
                    <td className="border-b border-cw-line p-[17px]">{a.milestone}</td>
                    <td className="border-b border-cw-line p-[17px]">
                      {a.status ? ACTION_STATUS_LABELS[a.status][locale === "km" ? 1 : 0] : ""}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="border-b border-cw-line p-[17px]">
                    {c.text("actionsEmpty")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Buttons>
          <BtnLink href="/resources">{c.text("reportsLinkLabel")}</BtnLink>
        </Buttons>
      </Wrap>
    </>
  );
}
