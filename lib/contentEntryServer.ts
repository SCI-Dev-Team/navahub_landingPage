import { Timestamp } from "firebase-admin/firestore";
import { DATASET_CONFIG, type Dataset, type FieldConfig, type Locale } from "@/lib/dataAdmin";

export function timestampFromIso(isoDate: string): Timestamp {
  return Timestamp.fromDate(new Date(`${isoDate}T12:00:00`));
}

export function coerceFieldValue(field: FieldConfig, raw: unknown): string | number | boolean | string[] {
  if (field.type === "date") {
    const source = typeof raw === "string" ? raw.trim() : "";
    if (field.required && !source) {
      throw new Error(`"${field.label}" is required.`);
    }
    return source;
  }

  if (field.type === "boolean") {
    return raw === true || raw === "true";
  }

  if (field.type === "number") {
    const asNumber = Number(raw);
    if (Number.isNaN(asNumber)) {
      throw new Error(`"${field.label}" must be a number.`);
    }
    return asNumber;
  }

  if (field.type === "string-array") {
    if (typeof raw !== "string") {
      throw new Error(`"${field.label}" must be a comma-separated string.`);
    }
    const values = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (field.required && values.length === 0) {
      throw new Error(`"${field.label}" is required.`);
    }
    return values;
  }

  if (typeof raw !== "string") {
    throw new Error(`"${field.label}" must be text.`);
  }

  const value = raw.trim();
  if (field.required && !value) {
    throw new Error(`"${field.label}" is required.`);
  }
  return value;
}

export function buildContentEntry(
  dataset: Dataset,
  locale: Locale,
  values: Record<string, string | boolean>,
  id: number,
): Record<string, unknown> {
  const entry: Record<string, unknown> = { id, locale };
  const fields = DATASET_CONFIG[dataset];

  for (const field of fields) {
    const coerced = coerceFieldValue(field, values[field.key]);
    if (field.type === "date") {
      entry[field.key] = timestampFromIso(String(coerced));
      continue;
    }
    entry[field.key] = coerced;
  }

  return entry;
}
