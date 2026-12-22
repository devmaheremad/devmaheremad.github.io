import FieldPage, { fieldMetadata } from "@/views/FieldPage";
import { FIELD_SLUGS } from "@/content/fields";

export const dynamicParams = false;

export function generateStaticParams() {
  return FIELD_SLUGS.map((field) => ({ field }));
}

export async function generateMetadata({ params }: PageProps<"/ar/[field]">) {
  return fieldMetadata((await params).field, "ar");
}

export default async function Page({ params }: PageProps<"/ar/[field]">) {
  return <FieldPage slug={(await params).field} lang="ar" />;
}
