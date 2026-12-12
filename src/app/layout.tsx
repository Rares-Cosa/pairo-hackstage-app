import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Collably",
  description: "Creatori, artiști și videografi potriviți pentru afacerea dumneavoastră, cu ofertă și plată simulată în aplicație.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro">
      <body className="min-h-dvh bg-background text-foreground">{children}</body>
    </html>
  );
}
