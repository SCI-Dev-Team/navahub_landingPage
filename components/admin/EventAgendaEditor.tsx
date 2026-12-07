"use client";

import { useState } from "react";
import type { EventDay, EventSession, EventSessionKind } from "@/lib/events";
import { Field, IconButton, inputClass, move } from "@/components/admin/editorParts";

const KIND_STYLES: Record<EventSessionKind, { label: string; dot: string; chip: string }> = {
  plenary: { label: "Plenary", dot: "bg-blue-600", chip: "bg-blue-50 text-blue-700" },
  parallel: { label: "Parallel", dot: "bg-orange-500", chip: "bg-orange-50 text-orange-700" },
};

function newSession(startTime = ""): EventSession {
  return {
    id: crypto.randomUUID(),
    startTime,
    endTime: "",
    kind: "plenary",
    label: "",
    title: "",
    description: "",
    image: "",
    speakers: [],
    recordingUrl: "",
    slidesUrl: "",
  };
}

function newDay(date = ""): EventDay {
  return { id: crypto.randomUUID(), date, theme: "", summary: "", sessions: [] };
}

function addDaysIso(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

function dayLabel(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "No date yet";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function SessionEditor({
  session,
  onChange,
}: {
  session: EventSession;
  onChange: (patch: Partial<EventSession>) => void;
}) {
  return (
    <div className="grid gap-3 border-t border-neutral-100 p-3 sm:grid-cols-3">
      <Field label="Start time">
        <input
          type="time"
          value={session.startTime}
          onChange={(e) => onChange({ startTime: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="End time">
        <input
          type="time"
          value={session.endTime}
          onChange={(e) => onChange({ endTime: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="Type">
        <select
          value={session.kind}
          onChange={(e) => onChange({ kind: e.target.value as EventSessionKind })}
          className={inputClass}
        >
          <option value="plenary">Plenary (blue)</option>
          <option value="parallel">Parallel session (orange)</option>
        </select>
      </Field>
      <Field label="Tag" className="sm:col-span-3">
        <input
          type="text"
          value={session.label}
          placeholder="e.g. Opening session · Keynote address, or Session 1"
          onChange={(e) => onChange({ label: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="Title *" className="sm:col-span-3">
        <input
          type="text"
          value={session.title}
          placeholder="e.g. Social Protection as a Platform for Empowerment"
          onChange={(e) => onChange({ title: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="Description" className="sm:col-span-3">
        <textarea
          rows={4}
          value={session.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className={`${inputClass} resize-y`}
        />
      </Field>
      <Field label="Speakers (one per line)" className="sm:col-span-3">
        <textarea
          rows={3}
          value={session.speakers.join("\n")}
          placeholder={"Jane Doe, Director General, ADB\nJohn Smith, Minister of Social Welfare"}
          // Keep empty lines while typing; the server drops them on save.
          onChange={(e) => onChange({ speakers: e.target.value.split("\n") })}
          className={`${inputClass} resize-y`}
        />
      </Field>
      <Field label="Image URL">
        <input
          type="url"
          value={session.image}
          placeholder="https://…"
          onChange={(e) => onChange({ image: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="Recording link">
        <input
          type="url"
          value={session.recordingUrl}
          placeholder="https://youtube.com/…"
          onChange={(e) => onChange({ recordingUrl: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label="Slides link">
        <input
          type="url"
          value={session.slidesUrl}
          placeholder="https://…"
          onChange={(e) => onChange({ slidesUrl: e.target.value })}
          className={inputClass}
        />
      </Field>
    </div>
  );
}

export default function EventAgendaEditor({
  days,
  onChange,
  startDate,
}: {
  days: EventDay[];
  onChange: (days: EventDay[]) => void;
  /** Event start date ("YYYY-MM-DD"), used as the first day's default date. */
  startDate?: string;
}) {
  // Sessions being edited; the rest collapse to a one-line summary.
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const sessionCount = days.reduce((sum, day) => sum + day.sessions.length, 0);

  function toggle(id: string, open?: boolean) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (open ?? !next.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function updateDay(dayIndex: number, patch: Partial<EventDay>) {
    onChange(days.map((day, i) => (i === dayIndex ? { ...day, ...patch } : day)));
  }

  function addDay() {
    const last = days[days.length - 1];
    const date = last?.date ? addDaysIso(last.date, 1) : (startDate ?? "");
    onChange([...days, newDay(date)]);
  }

  function updateSessions(dayIndex: number, sessions: EventSession[]) {
    updateDay(dayIndex, { sessions });
  }

  function addSession(dayIndex: number) {
    const sessions = days[dayIndex].sessions;
    // Most agendas run back to back, so start where the previous session ended.
    const session = newSession(sessions[sessions.length - 1]?.endTime ?? "");
    updateSessions(dayIndex, [...sessions, session]);
    toggle(session.id, true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          {days.length} {days.length === 1 ? "day" : "days"} · {sessionCount}{" "}
          {sessionCount === 1 ? "session" : "sessions"}. Sessions with the same start and end time are shown side by
          side.
        </p>
        <button
          type="button"
          onClick={addDay}
          className="flex items-center gap-1.5 rounded-lg border border-[#DA291C] px-3 py-1.5 text-xs font-semibold text-[#DA291C] transition hover:bg-[#DA291C] hover:text-white"
        >
          <span aria-hidden>+</span> Add day
        </button>
      </div>

      {days.length === 0 && (
        <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
          No agenda yet. Add a day to start building the programme, or leave it empty for a simple event.
        </p>
      )}

      {days.map((day, dayIndex) => (
        <div key={day.id} className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/60">
          {/* Day header */}
          <div className="flex items-center gap-2 border-b border-neutral-200 bg-white px-3 py-2.5">
            <span className="rounded-md bg-[#DA291C] px-2 py-0.5 text-[11px] font-bold text-white">
              Day {dayIndex + 1}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-800">
              {dayLabel(day.date)}
              {day.theme ? ` · ${day.theme}` : ""}
            </span>
            <IconButton title="Move day up" disabled={dayIndex === 0} onClick={() => onChange(move(days, dayIndex, -1))}>
              ▲
            </IconButton>
            <IconButton
              title="Move day down"
              disabled={dayIndex === days.length - 1}
              onClick={() => onChange(move(days, dayIndex, 1))}
            >
              ▼
            </IconButton>
            <IconButton title="Delete day" danger onClick={() => onChange(days.filter((_, i) => i !== dayIndex))}>
              ✕
            </IconButton>
          </div>

          <div className="space-y-3 p-3">
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <Field label="Date *">
                <input
                  type="date"
                  value={day.date}
                  onChange={(e) => updateDay(dayIndex, { date: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Theme (shown on the day tab)">
                <input
                  type="text"
                  value={day.theme}
                  placeholder="e.g. Empowerment"
                  onChange={(e) => updateDay(dayIndex, { theme: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Summary" className="sm:col-span-2">
                <input
                  type="text"
                  value={day.summary}
                  placeholder="e.g. People-centred solutions for a more inclusive, resilient and prosperous region."
                  onChange={(e) => updateDay(dayIndex, { summary: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            {/* Sessions */}
            <div className="space-y-2">
              {day.sessions.map((session, sessionIndex) => {
                const isOpen = expanded.has(session.id);
                const kind = KIND_STYLES[session.kind] ?? KIND_STYLES.plenary;
                const time = [session.startTime, session.endTime].filter(Boolean).join("–");
                return (
                  <div key={session.id} className="rounded-lg border border-neutral-200 bg-white">
                    <div className="flex items-center gap-2 px-3 py-2">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${kind.dot}`} aria-hidden />
                      <button
                        type="button"
                        onClick={() => toggle(session.id)}
                        aria-expanded={isOpen}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span className="w-[86px] shrink-0 text-xs tabular-nums text-neutral-500">
                          {time || "No time"}
                        </span>
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${kind.chip}`}>
                          {kind.label}
                        </span>
                        <span
                          className={`truncate text-sm ${session.title ? "font-medium text-neutral-800" : "italic text-neutral-400"}`}
                        >
                          {session.title || "Untitled session"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggle(session.id)}
                        className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
                      >
                        {isOpen ? "Done" : "Edit"}
                      </button>
                      <IconButton
                        title="Move session up"
                        disabled={sessionIndex === 0}
                        onClick={() => updateSessions(dayIndex, move(day.sessions, sessionIndex, -1))}
                      >
                        ▲
                      </IconButton>
                      <IconButton
                        title="Move session down"
                        disabled={sessionIndex === day.sessions.length - 1}
                        onClick={() => updateSessions(dayIndex, move(day.sessions, sessionIndex, 1))}
                      >
                        ▼
                      </IconButton>
                      <IconButton
                        title="Delete session"
                        danger
                        onClick={() => updateSessions(dayIndex, day.sessions.filter((_, i) => i !== sessionIndex))}
                      >
                        ✕
                      </IconButton>
                    </div>
                    {isOpen && (
                      <SessionEditor
                        session={session}
                        onChange={(patch) =>
                          updateSessions(
                            dayIndex,
                            day.sessions.map((s, i) => (i === sessionIndex ? { ...s, ...patch } : s)),
                          )
                        }
                      />
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => addSession(dayIndex)}
                className="w-full rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-600 transition hover:border-[#DA291C] hover:text-[#DA291C]"
              >
                + Add session
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
