import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft, Dumbbell } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-12">
      <div className="aurora-top pointer-events-none fixed inset-0" />
      <div className="aurora-grid pointer-events-none fixed inset-0" />

      <div className="relative z-10 mb-5 flex w-full max-w-[400px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to club
        </Link>
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/25">
            <Dumbbell className="h-3.5 w-3.5" />
          </span>
          IronPulse
        </div>
      </div>

      <div className="relative z-10">
        <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" forceRedirectUrl="/account" />
      </div>
    </div>
  );
}
