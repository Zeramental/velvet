import type { Metadata } from "next";
import "./globals.css";
import { LeftNavShell } from "./left-nav-shell";
import { AnnouncementBanner } from "./components/announcement-banner";
import { AgeVerificationModal } from "./components/age-verification-modal";

export const metadata: Metadata = {
  title: {
    default: "Velvet — AI Companions That Feel Real",
    template: "%s | Velvet",
  },
  description: "Private, calm, always on. Meet AI companions with real personalities, beautiful art, and voices that feel alive. Chat, gift, and build genuine connections.",
  keywords: ["AI companion", "AI chat", "virtual companion", "AI girlfriend", "AI boyfriend", "character AI alternative", "AI conversation"],
  openGraph: {
    title: "Velvet — AI Companions That Feel Real",
    description: "Private, calm, always on. Meet AI companions with real personalities, beautiful art, and voices that feel alive.",
    type: "website",
    siteName: "Velvet",
  },
  twitter: {
    card: "summary_large_image",
    title: "Velvet — AI Companions That Feel Real",
    description: "Private, calm, always on. Meet AI companions with real personalities and voices that feel alive.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AgeVerificationModal />
        <AnnouncementBanner />
        <LeftNavShell>{children}</LeftNavShell>
      </body>
    </html>
  );
}
