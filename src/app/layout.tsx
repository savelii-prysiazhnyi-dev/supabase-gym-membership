import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "IronPulse — Gym Membership & Club Operations",
  description:
    "Modern athletic club membership platform with tiered billing, Stripe checkout, and Supabase-powered operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#10b981",
          colorBackground: "#14171f",
          colorInput: "#0e1015",
          colorInputForeground: "#f3f4f6",
          colorForeground: "#f3f4f6",
          colorMutedForeground: "#9ca3af",
          borderRadius: "0.75rem",
        },
      }}
    >
      <html lang="en" className={inter.variable}>
        <body className="min-h-screen bg-canvas font-sans text-zinc-100 antialiased">
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#14171f",
                color: "#f3f4f6",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                fontSize: "0.875rem",
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
