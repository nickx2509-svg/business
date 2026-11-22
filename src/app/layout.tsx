import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "../Provider";


import { Hanken_Grotesk, Geist_Mono, Noto_Sans } from "next/font/google";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});
 

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const noto = Noto_Sans({
  subsets: ["latin", "devanagari"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Argus", template: "%s · ARGUS" },
  description: "The operating system for accountable, verifiable work.",
};

const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem("argus-theme") || "system";
    var dark = saved === "dark" ||
      (saved === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
className={`${hanken.variable} ${geistMono.variable} ${noto.variable}`}      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}