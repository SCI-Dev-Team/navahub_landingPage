"use client";

import Image from "next/image";
import { useState } from "react";
import { HiArrowTopRightOnSquare } from "react-icons/hi2";
import type { EventMentor } from "@/lib/events";
import MentorAvatar from "@/components/events/MentorAvatar";

type T = (key: string) => string;

/** Round photo, falling back to a cartoon avatar when there is no photo or it fails to load. */
function Avatar({ mentor }: { mentor: EventMentor }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2 ring-white shadow-sm">
      {mentor.photo && !failed ? (
        <Image
          src={mentor.photo}
          alt={mentor.name}
          fill
          unoptimized
          sizes="80px"
          className="object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <MentorAvatar seed={mentor.name || mentor.id} className="h-full w-full" />
      )}
    </div>
  );
}

export default function EventMentors({ mentors, t }: { mentors: EventMentor[]; t: T }) {
  if (mentors.length === 0) return null;

  return (
    <section id="mentors" className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 h-1 w-10 bg-[#DA291C]" />
        <h2 className="text-2xl font-bold uppercase tracking-wide text-[#222221] sm:text-3xl">{t("events.mentors")}</h2>
        <p className="mt-2 max-w-2xl text-[#4A4F53]">{t("events.mentorsSubtitle")}</p>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mentors.map((mentor) => (
            <li
              key={mentor.id}
              className="flex flex-col border border-gray-200 border-t-4 border-t-[#DA291C] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <Avatar mentor={mentor} />
                <div className="min-w-0">
                  <h3 className="text-base font-bold leading-snug text-[#222221]">{mentor.name}</h3>
                  {mentor.role && <p className="mt-0.5 text-sm text-[#4A4F53]">{mentor.role}</p>}
                  {mentor.organisation && (
                    <p className="mt-0.5 text-sm font-semibold text-[#DA291C]">{mentor.organisation}</p>
                  )}
                </div>
              </div>
              {mentor.bio && <p className="mt-4 line-clamp-5 text-sm leading-relaxed text-[#4A4F53]">{mentor.bio}</p>}
              {mentor.link && (
                <a
                  href={mentor.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-sm font-semibold text-[#DA291C] hover:text-[#A51414]"
                >
                  {t("events.viewProfile")}
                  <HiArrowTopRightOnSquare className="h-4 w-4" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
