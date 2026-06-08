import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

/**
 * GET /api/register/forms
 * Public endpoint – lists published forms with the event they are linked to,
 * so the site can offer a "Register" link on the matching event. No auth.
 */
export async function GET() {
  try {
    const db = getAdminDb();
    const snap = await db.collection("eventForms").where("isPublished", "==", true).get();
    const forms = snap.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: (data.title as string | undefined) ?? "",
        eventRef: (data.eventRef as string | undefined) ?? "",
      };
    });
    return NextResponse.json({ forms });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
