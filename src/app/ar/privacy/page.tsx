// The Arabic twin of the English page: the same view, in Arabic.
import PrivacyPage, { privacyMetadata } from "@/views/PrivacyPage";

export const metadata = privacyMetadata("ar");

export default function Page() {
  return <PrivacyPage lang="ar" />;
}
