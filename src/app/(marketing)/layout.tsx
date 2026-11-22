import "./marketing.css";
import MarketingNav from "../../components/marketing/MarketingNav";
import Footer from "../../components/marketing/Footer";

export const metadata = { title: "ARGUS: assign, prove, verify", description: "The workforce operating system where every task ends with evidence." };

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mk min-h-dvh">
      <MarketingNav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}