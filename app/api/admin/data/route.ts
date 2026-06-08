import { NextResponse } from "next/server";
import { DATASET_CONFIG, type Dataset, type Locale } from "@/lib/dataAdmin";
import { buildContentEntry, coerceFieldValue, timestampFromIso } from "@/lib/contentEntryServer";
import { getAdminDb, requireAdminToken } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

function isDataset(value: string): value is Dataset {
  return value in DATASET_CONFIG;
}

function isLocale(value: string): value is Locale {
  return value === "en" || value === "km";
}

function apiError(error: unknown) {
  const err = error as Error & { status?: number };
  return NextResponse.json({ error: err.message }, { status: err.status ?? 500 });
}

async function getNextContentId(dataset: Dataset): Promise<number> {
  const db = getAdminDb();
  const snapshot = await db.collection(dataset).get();
  return snapshot.docs.reduce((max, doc) => {
    const id = doc.data().id;
    return typeof id === "number" ? Math.max(max, id) : max;
  }, 0) + 1;
}

export async function GET(request: Request) {
  try {
    await requireAdminToken(request);
    const { searchParams } = new URL(request.url);
    const dataset = searchParams.get("dataset") ?? "";
    const locale = searchParams.get("locale") ?? "";

    if (!isDataset(dataset)) {
      return NextResponse.json({ error: "Invalid dataset." }, { status: 400 });
    }
    if (!isLocale(locale)) {
      return NextResponse.json({ error: "Invalid locale." }, { status: 400 });
    }

    const db = getAdminDb();
    const snapshot = await db.collection(dataset).where("locale", "==", locale).get();

    const entries = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        docId: docSnap.id,
        id: typeof data.id === "number" ? data.id : 0,
        locale,
        values: data,
      };
    });

    entries.sort((a, b) => a.id - b.id);

    return NextResponse.json({ entries });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminToken(request);
    const body = (await request.json()) as {
      dataset?: Dataset;
      locale?: Locale;
      id?: number;
      values?: Record<string, string | boolean>;
      enValues?: Record<string, string | boolean>;
      kmValues?: Record<string, string | boolean>;
    };

    if (!body.dataset || !isDataset(body.dataset)) {
      return NextResponse.json({ error: "Invalid dataset." }, { status: 400 });
    }

    const db = getAdminDb();
    const collectionRef = db.collection(body.dataset);

    if (body.enValues && body.kmValues) {
      const nextId = await getNextContentId(body.dataset);
      const enEntry = buildContentEntry(body.dataset, "en", body.enValues, nextId);
      const kmEntry = buildContentEntry(body.dataset, "km", body.kmValues, nextId);
      await Promise.all([collectionRef.add(enEntry), collectionRef.add(kmEntry)]);
      return NextResponse.json({ id: nextId });
    }

    if (!body.locale || !isLocale(body.locale)) {
      return NextResponse.json({ error: "Invalid locale." }, { status: 400 });
    }

    // An explicit id lets us attach a translation to an existing entry (shared id).
    const targetId = typeof body.id === "number" ? body.id : await getNextContentId(body.dataset);
    const entry = buildContentEntry(body.dataset, body.locale, body.values ?? {}, targetId);
    await collectionRef.add(entry);

    return NextResponse.json({
      success: true,
      id: targetId,
      message: `Created ${body.dataset} item #${targetId} in Firebase (${body.locale}).`,
      item: entry,
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdminToken(request);
    const body = (await request.json()) as {
      dataset?: Dataset;
      docId?: string;
      values?: Record<string, string | boolean>;
    };

    if (!body.dataset || !isDataset(body.dataset)) {
      return NextResponse.json({ error: "Invalid dataset." }, { status: 400 });
    }
    if (!body.docId) {
      return NextResponse.json({ error: "Missing document id." }, { status: 400 });
    }

    const fields = DATASET_CONFIG[body.dataset];
    const nextValues: Record<string, unknown> = {};

    for (const field of fields) {
      const coerced = coerceFieldValue(field, body.values?.[field.key]);
      if (field.type === "date") {
        nextValues[field.key] = timestampFromIso(String(coerced));
        continue;
      }
      nextValues[field.key] = coerced;
    }

    const db = getAdminDb();
    await db.collection(body.dataset).doc(body.docId).update(nextValues);

    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdminToken(request);
    const { searchParams } = new URL(request.url);
    const dataset = searchParams.get("dataset") ?? "";
    const docId = searchParams.get("docId") ?? "";

    if (!isDataset(dataset)) {
      return NextResponse.json({ error: "Invalid dataset." }, { status: 400 });
    }
    if (!docId) {
      return NextResponse.json({ error: "Missing document id." }, { status: 400 });
    }

    const db = getAdminDb();
    await db.collection(dataset).doc(docId).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
