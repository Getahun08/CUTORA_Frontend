import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "CUTORA — Your Style. Your Identity.",
  description: "Find the perfect hairstyle for your face shape. AI-powered recommendations from your local barber shop.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas font-sans text-ivory antialiased">
        {children}
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "#1c1c1c",
              border: "1px solid #353535",
              color: "#f5f1e8",
            },
          }}
        />
      </body>
    </html>
  );
}
