import type { Metadata } from "next";
import localFont from "next/font/local";
import { content } from "./content";
import "./globals.css";

// Font files live in the project, so building never depends on reaching Google Fonts.
const body = localFont({ src: "./fonts/karla.woff2", variable: "--font-body", weight: "200 800" });
const title = localFont({ src: "./fonts/bangers.woff2", variable: "--font-title", weight: "400" });
const hand = localFont({ src: "./fonts/caveat.woff2", variable: "--font-hand", weight: "400 700" });

export const metadata: Metadata = {
  title: `For ${content.name}`,
  description: "Something I owed you.",
  // A personal page: ask search engines not to list it.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${title.variable} ${body.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
