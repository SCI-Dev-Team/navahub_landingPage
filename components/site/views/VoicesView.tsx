"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import SessionDialog from "@/components/site/SessionDialog";
import { usePageCopy } from "@/components/site/usePageCopy";
import { useRegistrationLinks } from "@/components/site/useRegistrationLinks";
import { useSiteContent } from "@/components/site/useSiteContent";
import { Card, CardLink, Eyebrow, Grid3, H2, H3, Lead, Notice, PageTop, Paras, Tag, Wrap, cardLinkClass } from "@/components/site/ui";
import EventImage from "@/components/events/EventImage";
import type { PageDoc } from "@/lib/pageContent";
import { isSafeLink } from "@/lib/siteContent";

/** Striped placeholder shown where an artwork has no image (as on the reference design). */
function ArtPlaceholder() {
  return (
    <div
      aria-hidden
      className="flex h-40 items-center justify-center rounded-md text-[44px] text-[#53795e] [background:repeating-linear-gradient(45deg,#edf2e9,#edf2e9_12px,#e4ecdf_12px,#e4ecdf_24px)]"
    >
      ✿
    </div>
  );
}

function EmptyBox({ children }: { children: string }) {
  if (!children) return null;
  return <div className="rounded-lg bg-white/70 p-[30px] text-cw-muted">{children}</div>;
}

export default function VoicesView({ copy }: { copy: PageDoc | null }) {
  const { tx } = useI18n();
  const c = usePageCopy("voices", copy);
  const { data } = useSiteContent();
  const registration = useRegistrationLinks();
  const [openId, setOpenId] = useState<number | null>(null);

  const artworks = data?.artworks ?? [];
  const finalists = data?.projects ?? [];
  const events = data?.events ?? [];
  const openEvent = events.find((e) => e.id === openId) ?? null;
  /** "/events/4" → that session, when it exists (its card link then opens the session details). */
  const sessionFor = (href?: string) => {
    const match = href?.match(/^\/events\/(\d+)$/);
    return match ? (events.find((e) => e.id === Number(match[1])) ?? null) : null;
  };

  return (
    <>
      <PageTop eyebrow={c.text("topEyebrow")} title={c.text("topTitle")} lead={c.text("topLead")} />
      <Wrap>
        <div className="mb-6 rounded-[10px] bg-cw-mint p-[30px]">
          <Eyebrow>{c.text("galleryEyebrow")}</Eyebrow>
          <H2>{c.text("galleryTitle")}</H2>
          <Paras text={c.text("galleryIntro")} />
          {artworks.length > 0 ? (
            <Grid3>
              {artworks.map((art) => (
                <Card key={art.id}>
                  {isSafeLink(art.image) ? (
                    <EventImage src={art.image} alt={art.title} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3] rounded-md" />
                  ) : (
                    <ArtPlaceholder />
                  )}
                  <H3>{art.title}</H3>
                  {art.description && <p className="mb-3">{art.description}</p>}
                  {art.artist && <p className="mb-0 text-[14px] font-semibold !text-cw-green">{art.artist}</p>}
                </Card>
              ))}
            </Grid3>
          ) : (
            data && <EmptyBox>{c.text("galleryEmpty")}</EmptyBox>
          )}
        </div>

        <div className="grid gap-[25px] md:grid-cols-2 md:gap-[70px]">
          {c.cards("storyCards").map((card, i) => {
            const session = sessionFor(card.href);
            return (
              <Card key={i}>
                <Eyebrow>{card.eyebrow}</Eyebrow>
                <H3>{card.title}</H3>
                {card.text && <p className="mb-5">{card.text}</p>}
                {card.linkLabel && session ? (
                  <button type="button" className={cardLinkClass} onClick={() => setOpenId(session.id)}>
                    {card.linkLabel}
                  </button>
                ) : card.linkLabel && card.href && !card.href.startsWith("/events/") ? (
                  <CardLink href={card.href}>{card.linkLabel}</CardLink>
                ) : null}
              </Card>
            );
          })}
        </div>

        <div className="mt-[50px]">
          <Eyebrow>{c.text("finalistsEyebrow")}</Eyebrow>
          <H2>{c.text("finalistsTitle")}</H2>
          <Lead>{c.text("finalistsLead")}</Lead>
          {finalists.length > 0 ? (
            <Grid3>
              {finalists.map((p) => (
                <Card key={p.id} className="flex flex-col">
                  {p.image && <EventImage src={p.image} alt={p.title} sizes="(min-width: 768px) 33vw, 100vw" className="mb-4 aspect-[16/9] rounded-md" />}
                  <Tag className="self-start">{p.team || tx("Finalist", "ក្រុមផ្តាច់ព្រ័ត្រ")}</Tag>
                  <H3>{p.title}</H3>
                  {p.description && <p className="mb-5">{p.description}</p>}
                  {p.impact && (
                    <p className="mb-5 text-[14px]">
                      <strong className="text-cw-ink">{tx("Next step: ", "ជំហានបន្ទាប់៖ ")}</strong>
                      {p.impact}
                    </p>
                  )}
                  {isSafeLink(p.externalLink) && (
                    <a href={p.externalLink} target="_blank" rel="noopener noreferrer" className={`${cardLinkClass} mt-auto`}>
                      {tx("View project", "មើលគម្រោង")}
                    </a>
                  )}
                </Card>
              ))}
            </Grid3>
          ) : (
            data && <EmptyBox>{c.text("finalistsEmpty")}</EmptyBox>
          )}
        </div>

        <Notice>{c.text("permissionsNote")}</Notice>
      </Wrap>

      <SessionDialog
        event={openEvent}
        registerHref={openEvent ? registration[openEvent.id] : undefined}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}
