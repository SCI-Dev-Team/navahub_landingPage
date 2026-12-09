import VoicesView from "@/components/site/views/VoicesView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function VoicesPage() {
  return <VoicesView copy={await readPageCopy("voices")} />;
}
