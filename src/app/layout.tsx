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
          colorPrimary: "#4fe3c1",
          colorPrimaryForeground: "#050908",
          colorBackground: "#0c1211",
          colorInput: "#080d0c",
          colorInputForeground: "#f3f6f5",
          colorForeground: "#f3f6f5",
          colorMutedForeground: "#94a3a0",
          colorNeutral: "#e5e7eb",
          borderRadius: "0.85rem",
        },
        elements: {
          card: "bg-[#0c1211] border border-white/10 shadow-2xl",
          socialButtonsBlockButton:
            "bg-[#111a18] border border-white/15 text-zinc-100 hover:bg-[#172320] hover:border-white/25 transition rounded-full",
          socialButtonsBlockButtonText: "text-zinc-100 font-medium",
          formFieldInput:
            "bg-[#080d0c] border border-white/12 text-zinc-100 placeholder:text-zinc-500 focus:border-[#4fe3c1]",
          formFieldInputShowPasswordButton: "text-zinc-400 hover:text-white",
          formButtonPrimary:
            "bg-[#4fe3c1] hover:bg-[#35d4b0] text-[#050908] font-semibold rounded-full shadow-none",
          dividerLine: "bg-white/10",
          dividerText: "text-zinc-400",
          footerActionLink: "text-[#4fe3c1] hover:text-[#7ff0d6]",
          userButtonPopoverCard: "bg-[#0c1211] border border-white/10",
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
                background: "#0c1211",
                color: "#f3f6f5",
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
