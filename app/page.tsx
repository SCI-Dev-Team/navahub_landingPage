"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import HeroArt from "@/components/site/HeroArt";
import SessionDialog from "@/components/site/SessionDialog";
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

export default function Home() {
  const { locale, tx } = useI18n();
  const { data } = useSiteContent();
  const registration = useRegistrationLinks();
  const now = useNow();
  const [openId, setOpenId] = useState<number | null>(null);

  const events = data?.events ?? [];
  const featured = spotlight(events, now);
  const live = now === null ? [] : events.filter((e) => hasSomethingToWatch(e) && isEventLiveAt(e, now));
  const openEvent = events.find((e) => e.id === openId) ?? null;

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
        <div className="mx-auto grid max-w-[1400px] md:min-h-[610px] md:grid-cols-[1.05fr_1fr]">
          <div className="px-[25px] py-[45px] md:pb-[60px] md:pl-[max(32px,calc((100vw_-_1200px)/2))] md:pr-6 md:pt-[75px]">
            <Eyebrow>{tx("Children Week 2026", "សប្តាហ៍កុមារ ២០២៦")}</Eyebrow>
            <H1>{tx("Safe, Resilient Futures for Every Child", "អនាគតប្រកបដោយសុវត្ថិភាព និងភាពធន់សម្រាប់កុមារគ្រប់រូប")}</H1>
            <Lead>
              {tx(
                "Children’s ideas. Shared evidence. Collective action. A week connecting voices and possibilities for a better future.",
                "គំនិតរបស់កុមារ។ ភស្តុតាងរួម។ សកម្មភាពរួមគ្នា។ សប្តាហ៍ដែលផ្សារភ្ជាប់សំឡេង និងលទ្ធភាព ដើម្បីអនាគតកាន់តែប្រសើរ។",
              )}
            </Lead>
            <p className="text-[14px] font-semibold text-cw-green">
              {tx("5–11 December 2026 · Hotel Cambodiana, Phnom Penh", "៥–១១ ធ្នូ ២០២៦ · សណ្ឋាគារកាំបូឌីយ៉ាណា រាជធានីភ្នំពេញ")}
            </p>
            <div className="my-[26px] flex flex-wrap gap-3">
              <BtnLink href="/programme">{tx("Explore the Programme", "មើលកម្មវិធី")}</BtnLink>
              <BtnLink href="/watch" secondary>
                {tx("Watch Sessions", "ទស្សនាវគ្គ")}
              </BtnLink>
            </div>
          </div>
          <div className="relative flex max-h-[390px] items-center justify-center overflow-hidden bg-cw-sage p-[35px] md:max-h-none">
            <HeroArt />
            <span className="absolute bottom-[23px] left-[30px] text-[12px] tracking-[1px] text-cw-green">
              {tx("CHILDREN · CLIMATE · EDUCATION · RIGHTS", "កុមារ · អាកាសធាតុ · ការអប់រំ · សិទ្ធិ")}
            </span>
          </div>
        </div>
      </section>

      {/* Ribbon */}
      <div className="bg-cw-green text-white">
        <div className="mx-auto max-w-[1200px] px-[23px] py-[18px] text-[14px] md:flex md:justify-between md:gap-5 md:px-8">
          <span className="block">{tx("ONE WEEK. MANY VOICES. A SHARED FUTURE.", "មួយសប្តាហ៍។ សំឡេងជាច្រើន។ អនាគតរួមគ្នា។")}</span>
          <span className="block">{tx("All times: Cambodia · ICT (UTC+7)", "ពេលវេលាទាំងអស់៖ កម្ពុជា · ICT (UTC+7)")}</span>
        </div>
      </div>

      {/* Hub */}
      <Wrap>
        <SectionHead
          eyebrow={tx("Connect. Learn. Take part.", "ភ្ជាប់ទំនាក់ទំនង។ រៀនសូត្រ។ ចូលរួម។")}
          title={tx("Your Children Week hub", "មជ្ឈមណ្ឌលព័ត៌មានសប្តាហ៍កុមារ")}
          aside={
            <p>
              {tx(
                "Find the programme, follow selected broadcasts and explore materials shared throughout the week.",
                "ស្វែងរកកម្មវិធី តាមដានការផ្សាយដែលបានជ្រើសរើស និងមើលឯកសារដែលបានចែករំលែកក្នុងសប្តាហ៍នេះ។",
              )}
            </p>
          }
        />
        <Grid3>
          {[
            ["/programme", "The programme", "កម្មវិធី", "Conversations on climate resilience, education, rights and innovation.", "កិច្ចសន្ទនាស្តីពីភាពធន់នឹងអាកាសធាតុ ការអប់រំ សិទ្ធិ និងនវានុវត្តន៍។", "View Programme", "មើលកម្មវិធី"],
            ["/watch", "Watch & revisit", "ទស្សនា និងទស្សនាឡើងវិញ", "A dedicated space for confirmed livestreams and published recordings.", "ទីតាំងសម្រាប់ការផ្សាយផ្ទាល់ដែលបានបញ្ជាក់ និងវីដេអូដែលបានផ្សព្វផ្សាយ។", "Open Watch Hub", "មើលមជ្ឈមណ្ឌលវីដេអូ"],
            ["/resources", "Evidence & resources", "ភស្តុតាង និងឯកសារ", "Agendas, presentations, research and session summaries in one place.", "របៀបវារៈ បទបង្ហាញ ការស្រាវជ្រាវ និងសេចក្តីសង្ខេបវគ្គនៅកន្លែងតែមួយ។", "Browse Resources", "មើលឯកសារ"],
          ].map(([href, en, km, dEn, dKm, lEn, lKm]) => (
            <Card key={href}>
              <Eyebrow>{tx("Explore", "ស្វែងយល់")}</Eyebrow>
              <H3>{tx(en, km)}</H3>
              <p className="mb-5">{tx(dEn, dKm)}</p>
              <CardLink href={href}>{tx(lEn, lKm)}</CardLink>
            </Card>
          ))}
        </Grid3>
      </Wrap>

      {/* Programme spotlight */}
      <section className="bg-cw-paper">
        <Wrap>
          <SectionHead
            eyebrow={tx("Programme spotlight", "កម្មវិធីពិសេស")}
            title={tx("Ideas meet action", "គំនិតផ្សារភ្ជាប់នឹងសកម្មភាព")}
            aside={<CardLink href="/programme">{tx("See the full programme", "មើលកម្មវិធីទាំងមូល")}</CardLink>}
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
            <p className="text-cw-muted">{data ? tx("Sessions will be announced soon.", "វគ្គនានានឹងប្រកាសឆាប់ៗនេះ។") : "…"}</p>
          )}
        </Wrap>
      </section>

      {/* Children's voices teaser */}
      <Wrap>
        <TwoCol>
          <div>
            <Eyebrow>{tx("Children’s voices & innovation", "សំឡេងកុមារ និងនវានុវត្តន៍")}</Eyebrow>
            <H2>{tx("A future shaped with children", "អនាគតដែលកសាងរួមជាមួយកុមារ")}</H2>
            <Lead>
              {tx(
                "Discover how children and young people express their priorities through artwork, debate and innovation—and how these ideas can inform action.",
                "ស្វែងយល់ពីរបៀបដែលកុមារ និងយុវជនបង្ហាញអាទិភាពតាមរយៈគំនូរ ការជជែកដេញដោល និងនវានុវត្តន៍ ហើយគំនិតទាំងនេះអាចជាមូលដ្ឋានដល់សកម្មភាព។",
              )}
            </Lead>
            <BtnLink href="/voices">{tx("Explore Their Ideas", "ស្វែងយល់ពីគំនិតរបស់ពួកគេ")}</BtnLink>
          </div>
          <StarList
            items={[
              tx("Creative expression through live drawing", "ការបញ្ចេញមតិប្រកបដោយការច្នៃប្រឌិតតាមរយៈគំនូរផ្ទាល់"),
              tx("Respectful discussion through debate", "កិច្ចពិភាក្សាប្រកបដោយការគោរពតាមរយៈការជជែកដេញដោល"),
              tx("Practical possibilities through NAVA-Thon", "លទ្ធភាពអនុវត្តជាក់ស្តែងតាមរយៈ NAVA-Thon"),
              tx("Climate perspectives from children and youth", "ទស្សនៈអាកាសធាតុពីកុមារ និងយុវជន"),
            ]}
          />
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
