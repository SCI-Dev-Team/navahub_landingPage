import OutcomesView from "@/components/site/views/OutcomesView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function OutcomesPage() {
  return <OutcomesView copy={await readPageCopy("outcomes")} />;
}
