"use client";

import { useEffect, useRef, useState } from "react";
import type { EventMentor } from "@/lib/events";
import { clientAuth } from "@/lib/firebaseClient";
import { uploadImage } from "@/lib/adminContentApi";
import { squareJpeg } from "@/lib/imageResize";
import { MEDIA_PATH_RE } from "@/lib/media";
import { toastError } from "@/lib/toast";
import MentorAvatar from "@/components/events/MentorAvatar";
import { AddButton, EmptyList, Field, RowActions, inputClass, move } from "@/components/admin/editorParts";

function newMentor(): EventMentor {
  return { id: crypto.randomUUID(), name: "", role: "", organisation: "", photo: "", bio: "", link: "" };
}

/** The mentor's photo, or the cartoon avatar visitors will see when there is none (or it won't load). */
function MentorPhoto({
  mentor,
  broken,
  onBroken,
  className,
}: {
  mentor: EventMentor;
  broken: boolean;
  onBroken: () => void;
  className: string;
}) {
  if (mentor.photo && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small admin preview of an arbitrary URL
      <img src={mentor.photo} alt="" onError={onBroken} referrerPolicy="no-referrer" className={`${className} object-cover`} />
    );
  }
  return <MentorAvatar seed={mentor.name || mentor.id} className={className} />;
}

export default function EventMentorsEditor({
  mentors,
  onChange,
}: {
  mentors: EventMentor[];
  onChange: (mentors: EventMentor[]) => void;
}) {
  // Mentors being edited; the rest collapse to a one-line summary.
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  // Photo links that failed to load (the avatar is shown instead, with a warning).
  const [brokenPhotos, setBrokenPhotos] = useState<Set<string>>(() => new Set());
  // Latest list, so an upload that finishes later doesn't undo edits made meanwhile.
  const latestMentors = useRef(mentors);
  useEffect(() => {
    latestMentors.current = mentors;
  }, [mentors]);

  function markBroken(url: string) {
    setBrokenPhotos((prev) => (prev.has(url) ? prev : new Set(prev).add(url)));
  }

  async function uploadPhoto(mentorId: string, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // allow choosing the same file again
    if (!file) return;
    const user = clientAuth.currentUser;
    if (!user) {
      toastError("Your session has expired. Please sign in again.");
      return;
    }
    setUploadingId(mentorId);
    try {
      const url = await uploadImage(user, await squareJpeg(file));
      onChange(latestMentors.current.map((m) => (m.id === mentorId ? { ...m, photo: url } : m)));
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploadingId(null);
    }
  }

  function toggle(id: string, open?: boolean) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (open ?? !next.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function update(index: number, patch: Partial<EventMentor>) {
    onChange(mentors.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  function add() {
    const mentor = newMentor();
    onChange([...mentors, mentor]);
    toggle(mentor.id, true);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          {mentors.length} {mentors.length === 1 ? "mentor" : "mentors"}. Shown as cards on the event page.
        </p>
        <AddButton onClick={add}>Add mentor</AddButton>
      </div>

      {mentors.length === 0 && <EmptyList>No mentors yet.</EmptyList>}

      {mentors.map((mentor, index) => {
        const isOpen = expanded.has(mentor.id);
        const subtitle = [mentor.role, mentor.organisation].filter(Boolean).join(" · ");
        return (
          <div key={mentor.id} className="rounded-lg border border-neutral-200 bg-white">
            <div className="flex items-center gap-3 px-3 py-2">
              <button
                type="button"
                onClick={() => toggle(mentor.id)}
                aria-expanded={isOpen}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                  <MentorPhoto
                    mentor={mentor}
                    broken={brokenPhotos.has(mentor.photo)}
                    onBroken={() => markBroken(mentor.photo)}
                    className="h-full w-full"
                  />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block truncate text-sm ${mentor.name ? "font-medium text-neutral-800" : "italic text-neutral-400"}`}
                  >
                    {mentor.name || "Unnamed mentor"}
                  </span>
                  {subtitle && <span className="block truncate text-xs text-neutral-500">{subtitle}</span>}
                </span>
              </button>
              <button
                type="button"
                onClick={() => toggle(mentor.id)}
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
              >
                {isOpen ? "Done" : "Edit"}
              </button>
              <RowActions
                noun="mentor"
                index={index}
                count={mentors.length}
                onMove={(dir) => onChange(move(mentors, index, dir))}
                onDelete={() => onChange(mentors.filter((_, i) => i !== index))}
              />
            </div>

            {isOpen && (
              <div className="grid gap-3 border-t border-neutral-100 p-3 sm:grid-cols-2">
                <Field label="Name *">
                  <input
                    type="text"
                    value={mentor.name}
                    placeholder="e.g. Sokha Chan"
                    onChange={(e) => update(index, { name: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Role">
                  <input
                    type="text"
                    value={mentor.role}
                    placeholder="e.g. Senior Software Engineer"
                    onChange={(e) => update(index, { role: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Organisation">
                  <input
                    type="text"
                    value={mentor.organisation}
                    placeholder="e.g. Save the Children Cambodia"
                    onChange={(e) => update(index, { organisation: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Profile link">
                  <input
                    type="url"
                    value={mentor.link}
                    placeholder="https://linkedin.com/in/…"
                    onChange={(e) => update(index, { link: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <div className="flex items-start gap-4 rounded-lg border border-dashed border-neutral-300 p-3 sm:col-span-2">
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                    <MentorPhoto
                      mentor={mentor}
                      broken={brokenPhotos.has(mentor.photo)}
                      onBroken={() => markBroken(mentor.photo)}
                      className="h-full w-full"
                    />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs font-medium text-neutral-600">Photo</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className={`cursor-pointer rounded-lg border border-[#DA291C] px-3 py-1.5 text-xs font-semibold text-[#DA291C] transition hover:bg-[#DA291C] hover:text-white ${
                          uploadingId === mentor.id ? "pointer-events-none opacity-60" : ""
                        }`}
                      >
                        {uploadingId === mentor.id ? "Uploading…" : mentor.photo ? "Replace photo" : "Upload photo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={uploadingId === mentor.id}
                          onChange={(e) => void uploadPhoto(mentor.id, e.currentTarget)}
                        />
                      </label>
                      {mentor.photo && (
                        <button
                          type="button"
                          onClick={() => update(index, { photo: "" })}
                          className="rounded-lg px-2 py-1.5 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                    {MEDIA_PATH_RE.test(mentor.photo) ? (
                      <p className="text-xs text-neutral-500">Uploaded photo (cropped to a square).</p>
                    ) : (
                      <input
                        type="url"
                        value={mentor.photo}
                        placeholder="…or paste a photo link (https://…)"
                        onChange={(e) => update(index, { photo: e.target.value })}
                        className={inputClass}
                      />
                    )}
                    {mentor.photo && brokenPhotos.has(mentor.photo) ? (
                      <p className="text-xs font-medium text-red-600">
                        This photo doesn&apos;t load, so visitors will see the avatar instead.
                      </p>
                    ) : !mentor.photo ? (
                      <p className="text-xs text-neutral-500">No photo yet: visitors see this cartoon avatar instead.</p>
                    ) : null}
                  </div>
                </div>
                <Field label="Short bio" className="sm:col-span-2">
                  <textarea
                    rows={3}
                    value={mentor.bio}
                    onChange={(e) => update(index, { bio: e.target.value })}
                    className={`${inputClass} resize-y`}
                  />
                </Field>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
