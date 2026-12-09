import ContactView from "@/components/site/views/ContactView";
import { readPageCopy } from "@/lib/pageContentServer";

// Page text comes from Firestore (Admin → Page content); saving there refreshes this page.
export const revalidate = 300;

export default async function ContactPage() {
  return <ContactView copy={await readPageCopy("contact")} />;
}
