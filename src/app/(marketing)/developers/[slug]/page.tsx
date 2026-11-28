import DocArticle from "../../../../components/marketing/DocArticle";
import { section } from "../../../../components/marketing/content";

export const dynamicParams = false;
export const generateStaticParams = () => (section("developers")?.pages ?? []).map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DocArticle k="developers" slug={(await params).slug} />;
}