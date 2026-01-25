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
  title: "Dashboard",
  description: "Manage your business with one single page",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={oswald.variable}>
      <body
        className="
          min-h-screen
          bg-[#0f0f0f]
          text-white

        "
      >
        {children}
      </body>
    </html>
  );
}
