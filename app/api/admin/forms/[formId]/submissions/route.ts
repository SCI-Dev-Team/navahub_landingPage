import { NextResponse } from "next/server";
import { getAdminDb, requireAdminToken } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ formId: string }> };

// ─── GET /api/admin/forms/[formId]/submissions ────────────────────────────────

export async function GET(request: Request, ctx: RouteContext) {
  try {
    await requireAdminToken(request);
    const { formId } = await ctx.params;

    const db = getAdminDb();
    // Filter by formId only — sorting is done in memory to avoid requiring a
    // composite Firestore index (formId + submittedAt).
    const snap = await db
      .collection("eventRegistrations")
      .where("formId", "==", formId)
      .get();

    const submissions = snap.docs
      .map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          formId: d.formId as string,
          data: d.data as Record<string, unknown>,
          confirmationCode: (d.confirmationCode as string) ?? null,
          submittedAt: d.submittedAt?.toMillis?.() ?? null,
        };
      })
      .sort((a, b) => (b.submittedAt ?? 0) - (a.submittedAt ?? 0));

    return NextResponse.json({ submissions });
  } catch (error) {
    const err = error as Error & { status?: number };
    return NextResponse.json({ error: err.message }, { status: err.status ?? 500 });
  }
}
