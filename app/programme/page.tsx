import ProgrammeView from "@/components/site/views/ProgrammeView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function ProgrammePage() {
  return <ProgrammeView copy={await readPageCopy("programme")} />;
}
