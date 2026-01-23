import type { Metadata } from "next";
import { Oswald } from "next/font/google";
import "@/app/globals.css";

// Load Oswald font
const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  weight: ["200", "300", "400", "500", "600", "700"],
});

// Metadata for auth pages
export const metadata: Metadata = {
  title: "Login | AI Business Workforce",
  description: "Login to your AI Business Workforce dashboard",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={oswald.variable}>
      <body
        className="
          min-h-screen
          bg-[#07080a]
          text-white
          font-sans
          flex
          items-center
          justify-center
        "
      >

          {children}
      </body>
    </html>
  );
}
