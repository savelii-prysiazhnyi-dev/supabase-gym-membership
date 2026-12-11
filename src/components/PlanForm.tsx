"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { addNewPlan, editPlanById, uploadPlanImage } from "@/actions/plans";
import type { MembershipPlan } from "@/types";

interface PlanFormProps {
  mode: "add" | "edit";
  initialPlan?: MembershipPlan;
}

export function PlanForm({ mode, initialPlan }: PlanFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialPlan?.name ?? "");
  const [description, setDescription] = useState(initialPlan?.description ?? "");
  const [monthlyPrice, setMonthlyPrice] = useState(String(initialPlan?.monthly_price ?? ""));
  const [quarterlyPrice, setQuarterlyPrice] = useState(String(initialPlan?.quarterly_price ?? ""));
  const [halfYearlyPrice, setHalfYearlyPrice] = useState(
    String(initialPlan?.half_yearly_price ?? "")
  );
  const [yearlyPrice, setYearlyPrice] = useState(String(initialPlan?.yearly_price ?? ""));
  const [isActive, setIsActive] = useState(initialPlan?.is_active ?? true);
  const [features, setFeatures] = useState<string[]>(
    initialPlan?.features && initialPlan.features.length > 0 ? initialPlan.features : [""]
  );
  const [images, setImages] = useState<string[]>(initialPlan?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFeatureChange = (index: number, value: string) => {
    setFeatures((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const addFeatureRow = () => setFeatures((prev) => [...prev, ""]);

  const removeFeatureRow = (index: number) => {
    setFeatures((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : [""]));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadPlanImage(formData);
      if (!res.success || !res.data) {
        toast.error(res.message || "Image upload failed.");
        return;
      }
      setImages((prev) => [...prev, res.data!]);
      toast.success("Image uploaded to Supabase Storage.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !description.trim()) {
      toast.error("Name and description are required.");
      return;
    }

    const payload = {
      name,
      description,
      features: features.map((f) => f.trim()).filter(Boolean),
      monthly_price: Number(monthlyPrice) || 0,
      quarterly_price: Number(quarterlyPrice) || 0,
      half_yearly_price: Number(halfYearlyPrice) || 0,
      yearly_price: Number(yearlyPrice) || 0,
      is_active: isActive,
      images,
    };

    setSubmitting(true);
    try {
      const res =
        mode === "edit" && initialPlan
          ? await editPlanById(initialPlan.id, payload)
          : await addNewPlan(payload);

      if (!res.success) {
        toast.error(res.message || "Could not save plan.");
        return;
      }

      toast.success(res.message || "Plan saved.");
      router.push("/account/admin/plans");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-6"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="plan-name" className="mb-1.5 block text-xs font-medium text-zinc-400">
            Plan Name
          </label>
          <input
            id="plan-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Performance Plus"
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white outline-none focus:border-accent"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="plan-desc" className="mb-1.5 block text-xs font-medium text-zinc-400">
            Description
          </label>
          <textarea
            id="plan-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summarize access level, classes, and recovery perks..."
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="price-monthly" className="mb-1.5 block text-xs font-medium text-zinc-400">
            Monthly Price (USD)
          </label>
          <input
            id="price-monthly"
            type="number"
            min="0"
            step="0.01"
            required
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white tabular-nums outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor="price-quarterly"
            className="mb-1.5 block text-xs font-medium text-zinc-400"
          >
            Quarterly Price (USD)
          </label>
          <input
            id="price-quarterly"
            type="number"
            min="0"
            step="0.01"
            required
            value={quarterlyPrice}
            onChange={(e) => setQuarterlyPrice(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white tabular-nums outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="price-half" className="mb-1.5 block text-xs font-medium text-zinc-400">
            6-Month Price (USD)
          </label>
          <input
            id="price-half"
            type="number"
            min="0"
            step="0.01"
            required
            value={halfYearlyPrice}
            onChange={(e) => setHalfYearlyPrice(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white tabular-nums outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="price-yearly" className="mb-1.5 block text-xs font-medium text-zinc-400">
            Annual Price (USD)
          </label>
          <input
            id="price-yearly"
            type="number"
            min="0"
            step="0.01"
            required
            value={yearlyPrice}
            onChange={(e) => setYearlyPrice(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white tabular-nums outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Features */}
      <div className="space-y-3 border-t border-border pt-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-400">Included Features</label>
          <button
            type="button"
            onClick={addFeatureRow}
            className="inline-flex items-center gap-1 rounded-md border border-border-strong px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-surface-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Feature
          </button>
        </div>
        <div className="space-y-2">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={feature}
                onChange={(e) => handleFeatureChange(index, e.target.value)}
                placeholder="e.g. Unlimited group classes"
                className="flex-1 rounded-lg border border-border-strong bg-canvas px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => removeFeatureRow(index)}
                className="rounded-lg border border-border p-2 text-zinc-400 transition hover:border-red-500/40 hover:text-red-400"
                aria-label="Remove feature"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Cover Images (Supabase Storage) */}
      <div className="space-y-3 border-t border-border pt-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-400">Plan Cover Images</p>
            <p className="text-[11px] text-zinc-500">
              Uploaded to Supabase Storage bucket `plan-images`
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-surface-hover">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 text-accent" />
            )}
            {uploading ? "Uploading..." : "Upload Image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((url) => (
              <div
                key={url}
                className="group relative overflow-hidden rounded-xl border border-border bg-canvas"
              >
                <img src={url} alt="Plan cover" className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((item) => item !== url))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-zinc-200 transition hover:bg-red-500"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Switch */}
      <div className="flex items-center justify-between border-t border-border pt-5">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-zinc-200">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-emerald-500"
          />
          Publish plan (visible to members)
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-accent-hover disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "edit" ? "Save Changes" : "Create Plan"}
          </button>
        </div>
      </div>
    </form>
  );
}
