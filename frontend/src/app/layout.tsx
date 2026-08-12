import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { auth } from "@/auth";
import { db } from "@/db";
import { userSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import ThemeProvider from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduCLI - Autonomiczny Dziennik",
  description: "Dziennik szkolny nowej generacji z Web Push",
  manifest: "/manifest.json",
  appleWebApp: {
    title: "EduCLI",
    statusBarStyle: "black-translucent",
    capable: true,
  },
};

export function generateViewport() {
  return {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    viewportFit: "cover",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  let theme = "system";
  let accent = "emerald";
  let sounds = 0;

  if (session?.user && (session.user as any).id) {
    const settings = await db.select().from(userSettings).where(eq(userSettings.userId, parseInt((session.user as any).id)));
    if (settings.length > 0) {
      theme = settings[0].theme;
      accent = settings[0].accentColor ?? "emerald";
      sounds = settings[0].soundsEnabled ?? 0;
    }
  }

  return (
    <html lang="pl" className={geistSans.variable} data-theme={theme} data-accent={accent} data-sounds={sounds}>
      <head>
        <meta name="theme-color" content="#050d1a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
      </head>
      <body>
        <ThemeProvider initialTheme={theme} initialAccent={accent} initialSounds={sounds} />
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--glass-bg)",
              backdropFilter: "blur(16px)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-primary)",
              fontFamily: "inherit",
            },
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && '${process.env.NODE_ENV}' === 'production') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('Service Worker registered:', registration.scope);
                    },
                    function(err) {
                      console.log('Service Worker failed:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
