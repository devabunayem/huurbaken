import type { Metadata } from "next";
import type { ReactNode } from "react";
import { instrumentSerif, inter } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Admin | Huurbaken",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nl" className={`${instrumentSerif.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-bg text-ink font-body">{children}</body>
    </html>
  );
}
