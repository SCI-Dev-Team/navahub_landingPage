// One-time repair: make language-neutral fields identical between the English
// and Khmer copies of every content entry.
//
// Shared fields (image, date, external link, numbers) are sourced from the
// English document and copied onto the matching Khmer document (same `id`).
//
// Run with:  node scripts/sync-shared-fields.mjs           (apply changes)
//            node scripts/sync-shared-fields.mjs --dry-run  (preview only)

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DRY_RUN = process.argv.includes("--dry-run");

// Datasets and the keys that must stay identical across locales.
const SHARED_KEYS = {
  projects: ["members", "date", "image", "externalLink"],
  events: ["image", "date"],
};

// ── Minimal .env loader (dotenv isn't a dependency) ──────────────────────────
function loadEnv() {
  const raw = readFileSync(join(__dirname, "..", ".env"), "utf8");
  const env = {};
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

function valuesEqual(a, b) {
  // Firestore Timestamps expose isEqual; fall back to primitive comparison.
  if (a && typeof a.isEqual === "function") return a.isEqual(b);
  if (b && typeof b.isEqual === "function") return b.isEqual(a);
  return a === b;
}

async function main() {
  const env = loadEnv();
  if (getApps().length === 0) {
    initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: (env.FIREBASE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
      }),
    });
  }
  const db = getFirestore();

  console.log(DRY_RUN ? "DRY RUN — no writes will be made.\n" : "Applying changes…\n");

  let totalUpdated = 0;

  for (const [dataset, sharedKeys] of Object.entries(SHARED_KEYS)) {
    const snap = await db.collection(dataset).get();

    // Group documents by their numeric id.
    const byId = new Map();
    for (const doc of snap.docs) {
      const data = doc.data();
      if (typeof data.id !== "number") continue;
      if (!byId.has(data.id)) byId.set(data.id, []);
      byId.get(data.id).push({ ref: doc.ref, locale: data.locale, data });
    }

    let datasetUpdated = 0;

    for (const [id, docs] of byId) {
      const en = docs.find((d) => d.locale === "en");
      const kmDocs = docs.filter((d) => d.locale === "km");
      if (!en || kmDocs.length === 0) continue;

      for (const km of kmDocs) {
        const patch = {};
        const changes = [];
        for (const key of sharedKeys) {
          if (!(key in en.data)) continue;
          if (!valuesEqual(en.data[key], km.data[key])) {
            patch[key] = en.data[key];
            changes.push(key);
          }
        }
        if (changes.length === 0) continue;

        const title = en.data.title ?? en.data.event ?? `#${id}`;
        console.log(`  [${dataset} #${id}] "${title}" → sync ${changes.join(", ")}`);
        if (!DRY_RUN) await km.ref.update(patch);
        datasetUpdated += 1;
        totalUpdated += 1;
      }
    }

    console.log(`${dataset}: ${datasetUpdated} Khmer record(s) ${DRY_RUN ? "would be" : ""} updated.\n`);
  }

  console.log(`Done. ${totalUpdated} record(s) ${DRY_RUN ? "would be" : ""} synced.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
