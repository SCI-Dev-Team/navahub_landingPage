"use client";

import { useId } from "react";
import type { EventDocument, EventDocumentItem } from "@/lib/events";
import { AddButton, EmptyList, Field, RowActions, inputClass, move } from "@/components/admin/editorParts";

const CATEGORY_SUGGESTIONS = [
  "Agenda",
  "Annotations",
  "Report",
  "Decision",
  "Presentation",
  "Background paper",
  "Notification letter",
  "Logistics note",
];

function newDocument(): EventDocument {
  return { id: crypto.randomUUID(), title: "", category: "", reference: "", url: "", format: "", size: "" };
}

/** Next item number after the last one that starts with a whole number ("5.a" → "6"). */
function nextItemNumber(items: EventDocumentItem[]): string {
  for (let i = items.length - 1; i >= 0; i--) {
    const match = /^(\d+)/.exec(items[i].number);
    if (match) return String(Number(match[1]) + 1);
  }
  return String(items.length + 1);
}

/** Editable list of linked files; used inside agenda items and for general downloads. */
function DocumentListEditor({
  documents,
  onChange,
  addLabel,
}: {
  documents: EventDocument[];
  onChange: (documents: EventDocument[]) => void;
  addLabel: string;
}) {
  const listId = useId();

  function update(index: number, patch: Partial<EventDocument>) {
    onChange(documents.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }

  return (
    <div className="space-y-2">
      <datalist id={listId}>
        {CATEGORY_SUGGESTIONS.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      {documents.map((doc, index) => (
        <div key={doc.id} className="rounded-lg border border-neutral-200 bg-white p-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-5 min-w-5 items-center justify-center rounded bg-neutral-100 px-1 text-[10px] font-bold text-neutral-500">
              {index + 1}
            </span>
            <span className={`min-w-0 flex-1 truncate text-xs ${doc.title ? "font-medium text-neutral-700" : "italic text-neutral-400"}`}>
              {doc.title || "Untitled document"}
            </span>
            <RowActions
              noun="document"
              index={index}
              count={documents.length}
              onMove={(dir) => onChange(move(documents, index, dir))}
              onDelete={() => onChange(documents.filter((_, i) => i !== index))}
            />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-6">
            <Field label="Title *" className="sm:col-span-3">
              <input
                type="text"
                value={doc.title}
                placeholder="e.g. Provisional agenda"
                onChange={(e) => update(index, { title: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Type" className="sm:col-span-1">
              <input
                type="text"
                list={listId}
                value={doc.category}
                placeholder="Agenda"
                onChange={(e) => update(index, { category: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Reference" className="sm:col-span-2">
              <input
                type="text"
                value={doc.reference}
                placeholder="e.g. CW/2027/01"
                onChange={(e) => update(index, { reference: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Link to the file *" className="sm:col-span-4">
              <input
                type="url"
                value={doc.url}
                placeholder="https://drive.google.com/… or https://…/file.pdf"
                onChange={(e) => update(index, { url: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Format" className="sm:col-span-1">
              <input
                type="text"
                value={doc.format}
                placeholder="Auto"
                title="Leave empty to use the link's file extension (e.g. .pdf → PDF)"
                onChange={(e) => update(index, { format: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Size" className="sm:col-span-1">
              <input
                type="text"
                value={doc.size}
                placeholder="1.6 MB"
                onChange={(e) => update(index, { size: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...documents, newDocument()])}
        className="w-full rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-600 transition hover:border-[#DA291C] hover:text-[#DA291C]"
      >
        + {addLabel}
      </button>
    </div>
  );
}

export function DocumentItemsEditor({
  items,
  onChange,
}: {
  items: EventDocumentItem[];
  onChange: (items: EventDocumentItem[]) => void;
}) {
  const documentCount = items.reduce((sum, item) => sum + item.documents.length, 0);

  function update(index: number, patch: Partial<EventDocumentItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          {items.length} {items.length === 1 ? "item" : "items"} · {documentCount}{" "}
          {documentCount === 1 ? "document" : "documents"}
        </p>
        <AddButton
          onClick={() =>
            onChange([...items, { id: crypto.randomUUID(), number: nextItemNumber(items), title: "", documents: [] }])
          }
        >
          Add agenda item
        </AddButton>
      </div>

      {items.length === 0 && <EmptyList>No agenda items yet.</EmptyList>}

      {items.map((item, index) => (
        <div key={item.id} className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/60">
          <div className="flex items-end gap-2 border-b border-neutral-200 bg-white px-3 py-2.5">
            <Field label="Item" className="w-20 shrink-0">
              <input
                type="text"
                value={item.number}
                placeholder="5.a"
                onChange={(e) => update(index, { number: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Title *" className="min-w-0 flex-1">
              <input
                type="text"
                value={item.title}
                placeholder="e.g. Adoption of the agenda"
                onChange={(e) => update(index, { title: e.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex shrink-0 pb-1">
              <RowActions
                noun="item"
                index={index}
                count={items.length}
                onMove={(dir) => onChange(move(items, index, dir))}
                onDelete={() => onChange(items.filter((_, i) => i !== index))}
              />
            </div>
          </div>
          <div className="p-3">
            <DocumentListEditor
              documents={item.documents}
              onChange={(documents) => update(index, { documents })}
              addLabel="Add document to this item"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DownloadsEditor({
  documents,
  onChange,
}: {
  documents: EventDocument[];
  onChange: (documents: EventDocument[]) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-neutral-500">
        {documents.length} {documents.length === 1 ? "file" : "files"}
      </p>
      <DocumentListEditor documents={documents} onChange={onChange} addLabel="Add file" />
    </div>
  );
}
