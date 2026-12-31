import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

/* globals.css names Inter in --font-sans but nothing ever fetched it, so the
   whole app rendered in system-ui.

   The file ships with the repo rather than coming from next/font/google,
   which downloads it from fonts.googleapis.com at BUILD time: that made every
   build depend on reaching Google, and it failed builds twice here. Loading
   it locally means builds need no network, and page loads make no
   third-party request either.

   This is the same latin subset of Inter v21 that Inter({subsets:["latin"]})
   resolved to, as a variable font covering weights 100-900 in one file. Its
   range includes U+2000-206F, so the em dashes and curly apostrophes used
   throughout the UI are covered. */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "CUTORA — Your Style. Your Identity.",
    template: "%s · CUTORA",
  },
  description:
    "Find the perfect hairstyle for your face shape. AI-powered recommendations from your local barber shop.",
};

export const viewport: Viewport = {
  themeColor: "#090909",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-canvas font-sans text-bright antialiased">
        {children}
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "var(--color-elevated)",
              border: "1px solid var(--color-line-strong)",
              color: "var(--color-bright)",
              borderRadius: "var(--radius-card)",
            },
          }}
        />
      </body>
    </html>
  );
}
