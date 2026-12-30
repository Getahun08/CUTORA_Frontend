import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

/* globals.css names Inter in --font-sans but nothing ever fetched it, so the
   whole app rendered in system-ui. next/font self-hosts it, which also means
   no layout shift and no request to Google at runtime. */
const inter = Inter({
  subsets: ["latin"],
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
