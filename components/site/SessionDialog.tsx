"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useI18n } from "@/components/I18nProvider";
import type { EventAnnouncement } from "@/lib/events";
import { sessionDateLabel, sessionTimeLabel } from "@/lib/sessions";
import { BtnLink, Buttons, Eyebrow, H3, MaybeLink, Notice, Subtle, btnClass } from "@/components/site/ui";

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className="mb-5 whitespace-pre-line">
            {p}
          </p>
        ))}
    </>
  );
}

/** Session details in a modal dialog (Escape, the × button or a click outside closes it). */
export default function SessionDialog({
  event,
  registerHref,
  onClose,
}: {
  event: EventAnnouncement | null;
  registerHref?: string;
  onClose: () => void;
}) {
  const { locale, tx } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (event && !dialog.open) dialog.showModal();
    if (!event && dialog.open) dialog.close();
  }, [event]);

  const time = event ? sessionTimeLabel(event, locale) : "";
  const place = event ? [event.location, event.country].filter(Boolean).join(", ") : "";
  const questions = (event?.questions ?? []).filter(Boolean);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      aria-labelledby="session-dialog-title"
      className="m-auto max-h-[85vh] w-[calc(100%-32px)] max-w-[780px] rounded-xl border-0 p-0 text-cw-ink"
    >
      {event && (
        <div className="relative px-[23px] py-[38px] md:p-[45px]">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={tx("Close", "បិទ")}
            className="absolute right-4 top-2.5 text-[30px] leading-none text-cw-ink"
          >
            ×
          </button>
          <Eyebrow>
            {[sessionDateLabel(event, locale), event.theme].filter(Boolean).join(" · ")}
          </Eyebrow>
          <h2
            id="session-dialog-title"
            className="mb-5 mt-2.5 text-[clamp(24px,3vw,34px)] font-bold leading-[1.25] tracking-[-1px] km:leading-[1.65]"
          >
            {event.title}
          </h2>
          <Subtle>
            {[time, place, event.access].filter(Boolean).map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </Subtle>
          {event.description && <Paragraphs text={event.description} />}

          {questions.length > 0 && (
            <>
              <H3>{tx("Discussion focus", "ចំណុចពិភាក្សា")}</H3>
              <ul className="mb-5 list-disc pl-6">
                {questions.map((q) => (
                  <li key={q} className="mb-1.5">
                    {q}
                  </li>
                ))}
              </ul>
            </>
          )}

          <H3>{tx("Agenda & contributors", "របៀបវារៈ និងអ្នករួមចំណែក")}</H3>
          {(event.days?.length ?? 0) > 0 || (event.mentors?.length ?? 0) > 0 ? (
            <Subtle>
              {tx(
                "The full agenda, speakers and mentors are on the session page.",
                "របៀបវារៈពេញលេញ វាគ្មិន និងអ្នកណែនាំ មាននៅលើទំព័រវគ្គ។",
              )}
            </Subtle>
          ) : (
            <Subtle>
              {tx(
                "Final agenda, confirmed speakers and language/access arrangements to be added.",
                "នឹងបន្ថែមរបៀបវារៈចុងក្រោយ វាគ្មិនដែលបានបញ្ជាក់ និងការរៀបចំភាសា/ការចូលរួម។",
              )}
            </Subtle>
          )}
          {!event.closed && (
            <Buttons className="mt-0">
              <MaybeLink url={event.agendaUrl} label={tx("Download Agenda", "ទាញយករបៀបវារៈ")} secondary />
            </Buttons>
          )}

          {event.closed ? (
            <Notice>
              {tx(
                "Closed meeting. No public stream or restricted meeting documents are provided.",
                "កិច្ចប្រជុំបិទជិត។ មិនផ្តល់ការផ្សាយសាធារណៈ ឬឯកសារកិច្ចប្រជុំដែលមានការកំណត់សិទ្ធិទេ។",
              )}
            </Notice>
          ) : (
            <Buttons>
              <BtnLink href={`/watch?session=${event.id}`}>{tx("Watch Options", "ជម្រើសទស្សនា")}</BtnLink>
              <BtnLink href="/resources" secondary>
                {tx("Browse Resources", "មើលឯកសារ")}
              </BtnLink>
              {registerHref && (
                <a href={registerHref} className={btnClass(true)}>
                  {tx("Register", "ចុះឈ្មោះ")}
                </a>
              )}
            </Buttons>
          )}

          <H3>{tx("Session summary", "សេចក្តីសង្ខេបវគ្គ")}</H3>
          {event.highlights?.trim() ? (
            <div className="text-cw-ink">
              <Paragraphs text={event.highlights} />
            </div>
          ) : (
            <Subtle>
              {tx(
                "Reviewed messages, recommendations and next steps will be added after the session.",
                "នឹងបន្ថែមសារ អនុសាសន៍ និងជំហានបន្ទាប់ដែលបានពិនិត្យ ក្រោយវគ្គ។",
              )}
            </Subtle>
          )}

          <Link
            href={`/events/${event.id}`}
            className="mt-2 inline-block text-[14px] font-bold text-cw-green underline underline-offset-[5px]"
          >
            {tx("Open the full session page →", "បើកទំព័រវគ្គពេញលេញ →")}
          </Link>
        </div>
      )}
    </dialog>
  );
}
