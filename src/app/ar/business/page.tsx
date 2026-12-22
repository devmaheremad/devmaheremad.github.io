import FieldsIndex, { fieldsIndexMetadata } from "@/views/FieldsIndex";

export const metadata = fieldsIndexMetadata("ar");

export default function Page() {
  return <FieldsIndex lang="ar" />;
}
