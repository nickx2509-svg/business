import DocArticle from "../../../../components/marketing/DocArticle";
import { section } from "../../../../components/marketing/content";

export const dynamicParams = false;
export const generateStaticParams = () => (section("resources")?.pages ?? []).map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DocArticle k="resources" slug={(await params).slug} />;
}