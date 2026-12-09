"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import HeroArt from "@/components/site/HeroArt";
import SessionDialog from "@/components/site/SessionDialog";
import { usePageCopy } from "@/components/site/usePageCopy";
import { useRegistrationLinks } from "@/components/site/useRegistrationLinks";
import { useSiteContent } from "@/components/site/useSiteContent";
import {
  BtnLink,
  Card,
  CardLink,
  Eyebrow,
  Grid3,
  H1,
  H2,
  H3,
  Lead,
  SectionHead,
  StarList,
  Tag,
  TwoCol,
  Wrap,
  cardLinkClass,
} from "@/components/site/ui";
import { useNow } from "@/components/events/useNow";
import type { EventAnnouncement } from "@/lib/events";
import { isEventLiveAt } from "@/lib/eventSchedule";
import type { PageDoc } from "@/lib/pageContent";
import { sessionDateLabel, sessionRange, sortSessions } from "@/lib/sessions";
import { parseVideoUrl } from "@/lib/videoEmbed";
import { isSafeLink } from "@/lib/siteContent";

function hasSomethingToWatch(event: EventAnnouncement) {
  return (
    !event.closed &&
    (parseVideoUrl(event.livestreamUrl) !== null ||
      isSafeLink(event.watchUrl) ||
      (event.videos ?? []).some((v) => parseVideoUrl(v.url) !== null))
  );
}

/** Sessions marked for the spotlight, else the next three (or the last three if all are past). */
function spotlight(events: EventAnnouncement[], now: number | null): EventAnnouncement[] {
  const sorted = sortSessions(events);
  const featured = sorted.filter((e) => e.featured);
  if (featured.length) return featured.slice(0, 3);
  if (now === null) return sorted.slice(0, 3);
  const today = new Date(now).toISOString().slice(0, 10);
  const upcoming = sorted.filter((e) => (sessionRange(e)?.end ?? "") >= today);
  return (upcoming.length ? upcoming : sorted.slice(-3)).slice(0, 3);
}

export default function HomeView({ copy }: { copy: PageDoc | null }) {
  const { locale, tx } = useI18n();
  const c = usePageCopy("home", copy);
  const { data } = useSiteContent();
  const registration = useRegistrationLinks();
  const now = useNow();
  const [openId, setOpenId] = useState<number | null>(null);

  const events = data?.events ?? [];
  const featured = spotlight(events, now);
  const live = now === null ? [] : events.filter((e) => hasSomethingToWatch(e) && isEventLiveAt(e, now));
  const openEvent = events.find((e) => e.id === openId) ?? null;
  const hubCards = c.cards("hubCards");
  const heroDetails = c.text("heroDetails");
  const heroPrimary = c.text("heroPrimaryLabel");
  const heroSecondary = c.text("heroSecondaryLabel");
  const hubIntro = c.text("hubIntro");
  const spotlightLink = c.text("spotlightLinkLabel");
  const voicesButton = c.text("voicesButtonLabel");

  return (
    <>
      {live.length > 0 && (
        <div className="bg-cw-red text-white">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-1 px-[23px] py-3 text-[14px] md:px-8">
            <span className="inline-flex items-center gap-2 font-bold uppercase tracking-[1px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              {tx("Live now", "កំពុងផ្សាយផ្ទាល់")}
            </span>
            <span className="font-semibold">{live[0].title}</span>
            <Link href={`/watch?session=${live[0].id}`} className="font-bold underline underline-offset-4">
              {tx("Watch live →", "មើលផ្ទាល់ →")}
            </Link>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="overflow-hidden bg-cw-paper">
        <div className="grid md:min-h-[610px] md:grid-cols-[1.05fr_1fr]">
          <div className="px-[25px] py-[45px] md:pb-[60px] md:pl-[max(32px,calc((100vw_-_1200px)/2_+_20px))] md:pr-6 md:pt-[75px]">
            <Eyebrow>{c.text("heroEyebrow")}</Eyebrow>
            <H1>{c.text("heroTitle")}</H1>
            <Lead>{c.text("heroLead")}</Lead>
            {heroDetails && <p className="text-[14px] font-semibold text-cw-green">{heroDetails}</p>}
            {(heroPrimary || heroSecondary) && (
              <div className="my-[26px] flex flex-wrap gap-3">
                {heroPrimary && <BtnLink href="/programme">{heroPrimary}</BtnLink>}
                {heroSecondary && (
                  <BtnLink href="/watch" secondary>
                    {heroSecondary}
                  </BtnLink>
                )}
              </div>
            )}
          </div>
          <div className="relative flex max-h-[390px] items-center justify-center overflow-hidden bg-cw-sage p-[35px] md:max-h-none">
            <HeroArt />
            <span className="absolute bottom-[23px] left-[30px] text-[12px] tracking-[1px] text-cw-green">{c.text("heroArtCaption")}</span>
          </div>
        </div>
      </section>

      {/* Ribbon */}
      <div className="bg-cw-green text-white">
        <div className="mx-auto max-w-[1200px] px-[23px] py-[18px] text-[14px] md:flex md:justify-between md:gap-5 md:px-8">
          <span className="block">{c.text("ribbonLeft")}</span>
          <span className="block">{c.text("ribbonRight")}</span>
        </div>
      </div>

      {/* Hub */}
      <Wrap>
        <SectionHead eyebrow={c.text("hubEyebrow")} title={c.text("hubTitle")} aside={hubIntro ? <p>{hubIntro}</p> : null} />
        {hubCards.length > 0 && (
          <Grid3>
            {hubCards.map((card, i) => (
              <Card key={i}>
                <Eyebrow>{card.eyebrow}</Eyebrow>
                <H3>{card.title}</H3>
                {card.text && <p className="mb-5">{card.text}</p>}
                {card.href && card.linkLabel && <CardLink href={card.href}>{card.linkLabel}</CardLink>}
              </Card>
            ))}
          </Grid3>
        )}
      </Wrap>

      {/* Programme spotlight */}
      <section className="bg-cw-paper">
        <Wrap>
          <SectionHead
            eyebrow={c.text("spotlightEyebrow")}
            title={c.text("spotlightTitle")}
            aside={spotlightLink ? <CardLink href="/programme">{spotlightLink}</CardLink> : null}
          />
          {featured.length > 0 ? (
            <Grid3>
              {featured.map((event) => (
                <Card key={event.id}>
                  <Tag>{sessionDateLabel(event, locale)}</Tag>
                  <H3>{event.title}</H3>
                  {event.theme && <p className="mb-5">{event.theme}</p>}
                  <button type="button" className={cardLinkClass} onClick={() => setOpenId(event.id)}>
                    {tx("Session details", "ព័ត៌មានលម្អិតវគ្គ")}
                  </button>
                </Card>
              ))}
            </Grid3>
          ) : (
            <p className="text-cw-muted">{data ? c.text("spotlightEmpty") : "…"}</p>
          )}
        </Wrap>
      </section>

      {/* Children's voices teaser */}
      <Wrap>
        <TwoCol>
          <div>
            <Eyebrow>{c.text("voicesEyebrow")}</Eyebrow>
            <H2>{c.text("voicesTitle")}</H2>
            <Lead>{c.text("voicesLead")}</Lead>
            {voicesButton && <BtnLink href="/voices">{voicesButton}</BtnLink>}
          </div>
          <StarList items={c.lines("voicesPoints")} />
        </TwoCol>
      </Wrap>

      <SessionDialog
        event={openEvent}
        registerHref={openEvent ? registration[openEvent.id] : undefined}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}
