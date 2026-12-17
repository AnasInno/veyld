import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Veyld Observatory",
  description: "Real-time monitoring of computational life simulation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
