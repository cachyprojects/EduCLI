"use client";

import "./globals.css";
import { useState, useEffect } from "react";
import DesktopWarningBanner from "@/components/DesktopWarningBanner";
import MobileHeaderDrawer from "@/components/MobileHeaderDrawer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AuroraBackground from "@/components/ui/AuroraBackground";
import { Toaster } from "sonner";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("PWA ServiceWorker registered:", reg.scope))
        .catch((err) => console.error("PWA ServiceWorker error:", err));
    }
  }, []);

  return (
    <html lang="pl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="theme-color" content="#090d16" />
        <link rel="manifest" href="/manifest.json" />
        <title>EduCLI PWA · Mobilny Dziennik Szkolny</title>
      </head>
      <body>
        <AuroraBackground />
        <DesktopWarningBanner />

        {/* Top Bar with Hamburger Drawer Menu */}
        <MobileHeaderDrawer
          isOpen={menuOpen}
          onToggle={() => setMenuOpen(!menuOpen)}
          onClose={() => setMenuOpen(false)}
        />

        <div style={{ paddingBottom: 84, position: "relative", zIndex: 1, minHeight: "100dvh" }}>
          {children}
        </div>

        {/* Bottom Navigation */}
        <MobileBottomNav onOpenMenu={() => setMenuOpen(true)} />
        <Toaster position="top-center" richColors theme="dark" />
      </body>
    </html>
  );
}
