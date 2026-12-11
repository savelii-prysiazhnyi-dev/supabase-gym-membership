import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { ArrowLeft, Dumbbell } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.12),transparent_48%)]" />

      <div className="relative z-10 mb-5 flex w-full max-w-[400px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to club
        </Link>
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Dumbbell className="h-4 w-4" />
          </span>
          IronPulse
        </div>
      </div>

      <div className="relative z-10">
        <SignIn path="/sign-in" routing="path" signUpUrl="/sign-up" forceRedirectUrl="/account" />
      </div>
    </div>
  );
}
