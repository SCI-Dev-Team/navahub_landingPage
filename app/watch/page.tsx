import WatchView from "@/components/site/views/WatchView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function WatchPage() {
  return <WatchView copy={await readPageCopy("watch")} />;
}
