"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import SessionDialog from "@/components/site/SessionDialog";
import { useRegistrationLinks } from "@/components/site/useRegistrationLinks";
import { useSiteContent } from "@/components/site/useSiteContent";
import { Btn, Buttons, H3, Loading, MaybeLink, Notice, PageTop, Subtle, Wrap } from "@/components/site/ui";
import { LiveBadge } from "@/components/events/EventVideos";
import VideoPlayer from "@/components/events/VideoPlayer";
import { useNow } from "@/components/events/useNow";
import type { EventAnnouncement } from "@/lib/events";
import { isEventLiveAt } from "@/lib/eventSchedule";
import { sessionDateLabel, sessionTimeLabel, sortSessions } from "@/lib/sessions";
import { isSafeLink } from "@/lib/siteContent";
import { parseVideoUrl } from "@/lib/videoEmbed";
import type { PageDoc } from "@/lib/pageContent";

/** What a session can show: its livestream, else its first recording. */
function playable(event: EventAnnouncement) {
  const live = parseVideoUrl(event.livestreamUrl);
  if (live) return live;
  for (const video of event.videos ?? []) {
    const parsed = parseVideoUrl(video.url);
    if (parsed) return parsed;
  }
  return null;
}

function viewingLink(event: EventAnnouncement): string | null {
  if (isSafeLink(event.watchUrl)) return event.watchUrl;
  return playable(event)?.watchUrl ?? null;
}

function WatchHub({ copy }: { copy: PageDoc | null }) {
  const { locale, t, tx } = useI18n();
  const c = usePageCopy("watch", copy);
  const router = useRouter();
  const params = useSearchParams();
  const { data, loading } = useSiteContent();
  const registration = useRegistrationLinks();
  const now = useNow();
  const [dialogOpen, setDialogOpen] = useState(false);

  const sessions = sortSessions((data?.events ?? []).filter((e) => !e.closed));
  const isLive = (e: EventAnnouncement) => now !== null && (playable(e) !== null || isSafeLink(e.watchUrl)) && isEventLiveAt(e, now);
  const requested = Number(params.get("session"));
  const selected =
    sessions.find((e) => e.id === requested) ??
    sessions.find(isLive) ??
    sessions.find((e) => playable(e) || isSafeLink(e.watchUrl)) ??
    sessions.find((e) => e.featured) ??
    sessions[0] ??
    null;
  const anyLive = sessions.find(isLive);

  function choose(id: number) {
    router.replace(`/watch?session=${id}`, { scroll: false });
  }

  if (loading) return <Loading />;
  if (!selected) {
    return (
      <Wrap>
        <div className="rounded-lg bg-cw-paper p-[35px]">{tx("No sessions have been added yet.", "មិនទាន់មានវគ្គណាមួយត្រូវបានបន្ថែមទេ។")}</div>
      </Wrap>
    );
  }

  const video = playable(selected);
  const liveNow = isLive(selected);

  return (
    <Wrap>
      <div className="grid gap-7 md:grid-cols-[1.7fr_1fr]">
        <div>
          {video ? (
            <div className="overflow-hidden rounded-[10px] bg-black">
              <VideoPlayer video={video} title={selected.title} eager />
            </div>
          ) : (
            <div className="flex min-h-[270px] flex-col items-center justify-center rounded-[10px] bg-cw-deep p-[35px] text-center text-white md:min-h-[340px]">
              <div aria-hidden className="text-[50px] leading-none text-[#b5cdb9]">
                ▷
              </div>
              <span className="mt-3 inline-block rounded bg-cw-mint px-2.5 py-1 text-[12px] font-bold text-cw-green">
                {tx("Broadcast link pending", "រង់ចាំតំណផ្សាយ")}
              </span>
              <h3 className="my-3 text-[21px] font-bold leading-[1.4]">{selected.title}</h3>
              <p className="m-0 max-w-[580px] text-[#c0d0c6]">
                {c.text("pendingText")}
              </p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <H3 className="m-0">{selected.title}</H3>
            {liveNow && <LiveBadge t={t} />}
          </div>
          <Subtle className="mt-2">
            {[sessionDateLabel(selected, locale), sessionTimeLabel(selected, locale)].filter(Boolean).join(" · ")}
          </Subtle>
          <Buttons>
            <MaybeLink url={viewingLink(selected)} label={tx("Open Viewing Link", "បើកតំណទស្សនា")} />
            <Btn secondary onClick={() => setDialogOpen(true)}>
              {tx("Session Details", "ព័ត៌មានលម្អិតវគ្គ")}
            </Btn>
          </Buttons>
          {(selected.videos?.length ?? 0) > 1 && (
            <Link href={`/events/${selected.id}#videos`} className="text-[14px] font-bold text-cw-green underline underline-offset-[5px]">
              {tx("More recordings from this session →", "វីដេអូបន្ថែមពីវគ្គនេះ →")}
            </Link>
          )}
        </div>

        <div>
          <H3 className="mt-0">{tx("Select a session", "ជ្រើសរើសវគ្គ")}</H3>
          <div className="flex flex-col gap-2.5">
            {sessions.map((s) => {
              const active = s.id === selected.id;
              const status = isLive(s)
                ? tx("● Live now", "● កំពុងផ្សាយផ្ទាល់")
                : playable(s) || isSafeLink(s.watchUrl)
                  ? tx("Viewing link available", "មានតំណទស្សនា")
                  : tx("Broadcast not yet confirmed", "មិនទាន់បញ្ជាក់ការផ្សាយ");
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => choose(s.id)}
                  aria-pressed={active}
                  className={`rounded-[7px] bg-white p-[18px] text-left text-cw-ink ${
                    active ? "border-2 border-cw-green" : "border border-cw-line hover:border-cw-green"
                  }`}
                >
                  <small className="block text-cw-muted">{sessionDateLabel(s, locale)}</small>
                  {s.title}
                  <small className={`block ${isLive(s) ? "font-bold text-cw-red" : "text-cw-muted"}`}>{status}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Notice>
        {anyLive
          ? tx(`Live now: ${anyLive.title}.`, `កំពុងផ្សាយផ្ទាល់៖ ${anyLive.title}។`) + " "
          : tx("No broadcast is currently listed as live. ", "បច្ចុប្បន្នមិនមានការផ្សាយណាមួយត្រូវបានដាក់ថាកំពុងផ្សាយផ្ទាល់ទេ។ ")}
        {c.text("notice")}
      </Notice>
      <Subtle>
        {c.text("privacyNote")}
      </Subtle>

      <SessionDialog
        event={dialogOpen ? selected : null}
        registerHref={registration[selected.id]}
        onClose={() => setDialogOpen(false)}
      />
    </Wrap>
  );
}

export default function WatchView({ copy }: { copy: PageDoc | null }) {
  const c = usePageCopy("watch", copy);
  return (
    <>
      <PageTop
        eyebrow={c.text("topEyebrow")}
        title={c.text("topTitle")}
        lead={c.text("topLead")}
      />
      <Suspense fallback={<Loading />}>
        <WatchHub copy={copy} />
      </Suspense>
    </>
  );
}
