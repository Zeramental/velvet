import type { Metadata } from "next";
import "./globals.css";
import { LeftNavShell } from "./left-nav-shell";
import { AnnouncementBanner } from "./components/announcement-banner";

export const metadata: Metadata = {
  title: "Velvet App",
  description: "Private, calm, always on. Your AI companion platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AnnouncementBanner />
        <LeftNavShell>{children}</LeftNavShell>
      </body>
    </html>
  );
}
