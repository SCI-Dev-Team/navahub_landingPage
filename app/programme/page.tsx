"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import SessionDialog from "@/components/site/SessionDialog";
import { useRegistrationLinks } from "@/components/site/useRegistrationLinks";
import { useSiteContent } from "@/components/site/useSiteContent";
import { Buttons, Loading, MaybeLink, Notice, PageTop, Subtle, Tag, Wrap, btnClass } from "@/components/site/ui";
import { dateBlock, dayChipLabel, programmeDays, sessionDays, sessionTimeLabel, sortSessions } from "@/lib/sessions";

export default function ProgrammePage() {
  const { locale, tx } = useI18n();
  const { data, loading, error } = useSiteContent();
  const registration = useRegistrationLinks();
  const [day, setDay] = useState<string>("all");
  const [openId, setOpenId] = useState<number | null>(null);

  const sessions = sortSessions(data?.events ?? []);
  const days = programmeDays(sessions);
  const activeDay = day === "all" || days.includes(day) ? day : "all";
  const shown = activeDay === "all" ? sessions : sessions.filter((s) => sessionDays(s).includes(activeDay));
  const openEvent = sessions.find((s) => s.id === openId) ?? null;

  const chip = (value: string, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setDay(value)}
      aria-pressed={activeDay === value}
      className={`rounded-[30px] border px-[18px] py-[9px] text-[14px] ${
        activeDay === value ? "border-cw-green bg-cw-green text-white" : "border-cw-line bg-white text-cw-ink hover:border-cw-green"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <PageTop
        eyebrow={tx("5–11 December 2026", "៥–១១ ធ្នូ ២០២៦")}
        title={tx("The programme", "កម្មវិធី")}
        lead={tx(
          "Explore sessions by date. Open a session for its purpose, participation arrangements, watch options and resources.",
          "មើលវគ្គតាមកាលបរិច្ឆេទ។ បើកវគ្គដើម្បីមើលគោលបំណង ការចូលរួម ជម្រើសទស្សនា និងឯកសារ។",
        )}
      />
      <Wrap>
        <div className="mb-[26px] flex flex-wrap gap-2.5" role="group" aria-label={tx("Filter by date", "តម្រងតាមកាលបរិច្ឆេទ")}>
          {chip("all", tx("All days", "គ្រប់ថ្ងៃ"))}
          {days.map((d) => chip(d, dayChipLabel(d, locale)))}
        </div>
        <Subtle>
          {tx(
            "All times are Cambodia time (ICT, UTC+7). The 11 December timings will be confirmed.",
            "ពេលវេលាទាំងអស់ជាម៉ោងកម្ពុជា (ICT, UTC+7)។ ពេលវេលាថ្ងៃទី១១ ធ្នូ នឹងត្រូវបញ្ជាក់។",
          )}
        </Subtle>

        {loading && <Loading />}
        {error && <Notice>{tx("The programme couldn't be loaded. Please refresh the page.", "មិនអាចផ្ទុកកម្មវិធីបានទេ។ សូមផ្ទុកទំព័រឡើងវិញ។")}</Notice>}
        {data && shown.length === 0 && (
          <div className="rounded-lg bg-cw-paper p-[35px]">{tx("No sessions have been added yet.", "មិនទាន់មានវគ្គណាមួយត្រូវបានបន្ថែមទេ។")}</div>
        )}

        <div className="grid gap-[15px]">
          {shown.map((s) => {
            const block = dateBlock(s, locale);
            const time = sessionTimeLabel(s, locale);
            return (
              <article
                key={s.id}
                className="grid grid-cols-[70px_1fr] items-center gap-4 rounded-lg border border-cw-line p-[18px] md:grid-cols-[105px_1fr_auto] md:gap-6 md:p-6"
              >
                <div className="border-r border-cw-line text-[14px] text-cw-green">
                  <strong className="block text-[29px] leading-tight">{block.day}</strong>
                  {block.month}
                </div>
                <div>
                  {s.theme && <Tag>{s.theme}</Tag>}
                  <h3 className="my-2 text-[21px] font-bold leading-[1.4]">{s.title}</h3>
                  <p className="m-0 text-[14px] text-cw-muted">
                    {time}
                    {time && s.access ? <br /> : null}
                    {s.access}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenId(s.id)}
                  className={`${btnClass(true)} col-start-2 justify-self-start md:col-start-auto md:justify-self-auto`}
                >
                  {tx("View Details", "មើលព័ត៌មានលម្អិត")}
                </button>
              </article>
            );
          })}
        </div>

        <Notice>
          {tx(
            "Participation differs by session. Registration is an application; attendance requires organiser confirmation. Closed meetings are not publicly streamed.",
            "ការចូលរួមខុសគ្នាតាមវគ្គ។ ការចុះឈ្មោះគឺជាការដាក់ពាក្យ ហើយការចូលរួមត្រូវមានការបញ្ជាក់ពីក្រុមរៀបចំ។ កិច្ចប្រជុំបិទជិតមិនផ្សាយផ្ទាល់ជាសាធារណៈទេ។",
          )}
        </Notice>
        <Buttons>
          <MaybeLink url={data?.settings.fullAgendaUrl} label={tx("Download Full Programme", "ទាញយកកម្មវិធីទាំងមូល")} />
          <MaybeLink url={data?.settings.registrationUrl} label={tx("Registration", "ការចុះឈ្មោះ")} secondary />
        </Buttons>
      </Wrap>

      <SessionDialog
        event={openEvent}
        registerHref={openEvent ? registration[openEvent.id] : undefined}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}
