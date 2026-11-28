import "./marketing.css";
import MarketingNav from "../../components/marketing/MarketingNav";
import Footer from "../../components/marketing/Footer";
import CookieConsent from "../../components/marketing/CookieConsent";

export const metadata = { title: "ARGUS: work that proves itself", description: "The workforce operating system where every task ends with evidence that a person has checked." };

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (<div className="mk min-h-dvh"><MarketingNav /><main>{children}</main><Footer /><CookieConsent /></div>);
}