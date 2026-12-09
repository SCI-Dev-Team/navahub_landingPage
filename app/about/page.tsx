import AboutView from "@/components/site/views/AboutView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function AboutPage() {
  return <AboutView copy={await readPageCopy("about")} />;
}
