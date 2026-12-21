import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "BCA TRASH 🗑️ — Dump the confusion. Collect the knowledge.",
  description: "A shared BCA academic library for notes, question papers and study resources."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
