"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2, Lock, X } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/billing";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface CheckoutFormProps {
  amount: number;
  planName: string;
  onSuccess: (paymentIntentId: string) => Promise<void>;
  onClose: () => void;
}

function CheckoutForm({ amount, planName, onSuccess, onClose }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (error) {
        toast.error(error.message || "Payment failed. Please check your card details.");
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        await onSuccess(paymentIntent.id);
      } else {
        toast.error("Payment was not completed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-xl border border-border bg-canvas px-4 py-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-zinc-400">Selected Plan</span>
          <span className="font-medium text-white">{planName}</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-zinc-400">Total Due Today</span>
          <span className="text-base font-semibold text-accent tabular-nums">
            {formatCurrency(amount)}
          </span>
        </div>
      </div>

      <PaymentElement />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded-full border border-border-strong px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-surface-hover disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || submitting}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-canvas transition hover:bg-accent-hover disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              Pay {formatCurrency(amount)}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

interface StripeCheckoutModalProps {
  clientSecret: string;
  amount: number;
  planName: string;
  onSuccess: (paymentIntentId: string) => Promise<void>;
  onClose: () => void;
}

export function StripeCheckoutModal({
  clientSecret,
  amount,
  planName,
  onSuccess,
  onClose,
}: StripeCheckoutModalProps) {
  if (!stripePromise) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-surface p-6">
          <h3 className="text-base font-semibold text-white">Stripe Key Missing</h3>
          <p className="mt-2 text-sm text-zinc-400">
            Add <code className="text-zinc-200">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> to{" "}
            <code className="text-zinc-200">.env.local</code> and restart the dev server.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-lg bg-surface-hover px-4 py-2 text-sm font-medium text-white"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="card-obsidian w-full max-w-lg rounded-2xl border border-border-strong p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Complete Checkout</h2>
            <p className="text-xs text-zinc-400">Secured by Stripe Test Mode</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-surface-hover hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "night",
              variables: {
                colorPrimary: "#4fe3c1",
                colorBackground: "#080d0c",
                colorText: "#f3f6f5",
                colorDanger: "#ef4444",
                borderRadius: "10px",
              },
            },
          }}
        >
          <CheckoutForm
            amount={amount}
            planName={planName}
            onSuccess={onSuccess}
            onClose={onClose}
          />
        </Elements>
      </div>
    </div>
  );
}
