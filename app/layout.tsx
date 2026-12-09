import type { Metadata } from "next";
import "@fontsource-variable/onest";
import "./globals.css";
import { STORE } from "@/lib/store";

export const metadata: Metadata = {
  title: `${STORE.name} — Үнэт эдлэл ба гоёл чимэглэлийн демо дэлгүүр`,
  description: STORE.tagline,
  openGraph: {
    title: STORE.name,
    description: STORE.tagline,
    images: [STORE.logo],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("charm-demo-theme");
    var theme = saved === "day" || saved === "night"
      ? saved
      : (new Date().getHours() >= 6 && new Date().getHours() < 19 ? "day" : "night");
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "day");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="mn" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
