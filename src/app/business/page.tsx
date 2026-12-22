import FieldsIndex, { fieldsIndexMetadata } from "@/views/FieldsIndex";

export const metadata = fieldsIndexMetadata("en");

export default function Page() {
  return <FieldsIndex lang="en" />;
}
