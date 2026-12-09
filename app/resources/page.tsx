import ResourcesView from "@/components/site/views/ResourcesView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function ResourcesPage() {
  return <ResourcesView copy={await readPageCopy("resources")} />;
}
