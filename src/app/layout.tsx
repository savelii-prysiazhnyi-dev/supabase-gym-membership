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
          colorPrimaryForeground: "#090a0c",
          colorBackground: "#14171f",
          colorInput: "#0e1015",
          colorInputForeground: "#f3f4f6",
          colorForeground: "#f3f4f6",
          colorMutedForeground: "#9ca3af",
          colorNeutral: "#e5e7eb",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "bg-[#14171f] border border-white/10 shadow-2xl",
          socialButtonsBlockButton:
            "bg-[#1a1e28] border border-white/15 text-zinc-100 hover:bg-[#232836] hover:border-white/25 transition",
          socialButtonsBlockButtonText: "text-zinc-100 font-medium",
          formFieldInput:
            "bg-[#0e1015] border border-white/15 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500",
          formFieldInputShowPasswordButton: "text-zinc-400 hover:text-white",
          formButtonPrimary:
            "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold shadow-none",
          dividerLine: "bg-white/10",
          dividerText: "text-zinc-400",
          footerActionLink: "text-emerald-400 hover:text-emerald-300",
          userButtonPopoverCard: "bg-[#14171f] border border-white/10",
          userButtonPopoverActionButton: "text-zinc-200 hover:bg-white/5",
          userButtonPopoverActionButtonText: "text-zinc-200",
          userButtonPopoverActionButtonIcon: "text-zinc-400",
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
