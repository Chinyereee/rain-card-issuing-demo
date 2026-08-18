import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Card issuing — sandbox demo",
  description:
    "A minimal frontend built against Rain's documented card issuing flow.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body text-ink antialiased">{children}</body>
    </html>
  );
}
