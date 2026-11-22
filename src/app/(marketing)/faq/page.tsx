import FaqList from "../../../components/marketing/FaqList";
import { PageHead, Section } from "../../../components/marketing/ui";

export default function Page() {
  return (
    <>
      <PageHead label="FAQ" title="Good to know." />
      <Section><FaqList /></Section>
    </>
  );
}