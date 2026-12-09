"use client";

import { usePageCopy } from "@/components/site/usePageCopy";
import { Card, Grid3, H2, H3, PageTop, Paras, StarList, Subtle, TwoCol, Wrap } from "@/components/site/ui";
import type { PageDoc } from "@/lib/pageContent";

export default function AboutView({ copy }: { copy: PageDoc | null }) {
  const c = usePageCopy("about", copy);
  const themes = c.cards("themes");
  const partners = c.lines("partners");

  return (
    <>
      <PageTop eyebrow={c.text("topEyebrow")} title={c.text("topTitle")} lead={c.text("topLead")} />

      <Wrap>
        <TwoCol>
          <div>
            <H2>{c.text("introTitle")}</H2>
            <Paras text={c.text("introText")} />
          </div>
          <div>
            <H3>{c.text("aimsTitle")}</H3>
            <StarList items={c.lines("aims")} />
          </div>
        </TwoCol>
      </Wrap>

      {(themes.length > 0 || c.text("themesTitle")) && (
        <section className="bg-cw-paper">
          <Wrap>
            <H2>{c.text("themesTitle")}</H2>
            <Grid3>
              {themes.map((theme, i) => (
                <Card key={i}>
                  <H3>{theme.title}</H3>
                  {theme.text && <p className="mb-5">{theme.text}</p>}
                </Card>
              ))}
            </Grid3>
          </Wrap>
        </section>
      )}

      <Wrap>
        <H2>{c.text("partnersTitle")}</H2>
        <Paras text={c.text("partnersText")} />
        {partners.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-3">
            {partners.map((name) => (
              <span key={name} className="border border-cw-line bg-white px-5 py-3 text-[14px]">
                {name}
              </span>
            ))}
          </div>
        )}
        <Subtle>{c.text("partnersNote")}</Subtle>
      </Wrap>
    </>
  );
}
