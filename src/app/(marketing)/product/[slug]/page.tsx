import DocArticle from "../../../../components/marketing/DocArticle";
import { section } from "../../../../components/marketing/content";

export const dynamicParams = false;
export const generateStaticParams = () => (section("product")?.pages ?? []).map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DocArticle k="product" slug={(await params).slug} />;
}