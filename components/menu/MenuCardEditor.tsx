"use client";

import { useState } from "react";
import { z } from "zod";

import { menuCategoryEnum, type MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";
import { ImageGallery } from "@/components/menu/ImageGallery";
import { ImageUploader } from "@/components/menu/ImageUploader";

const editorSchema = z.object({
  name: z.string().min(2, "Name is required."),
  description: z.string().min(10, "Description should be at least 10 characters."),
  price: z.number().min(0, "Price must be positive."),
  category: menuCategoryEnum,
  story: z.string().optional(),
  images: z.array(z.string().url()).default([]),
});

export type MenuEditorFormValues = z.infer<typeof editorSchema>;

type MenuCardEditorProps = {
  item: MenuItemEntity;
  onCancel: () => void;
  onSave: (values: MenuEditorFormValues) => Promise<void>;
  isSaving: boolean;
};

export function MenuCardEditor({
  item,
  onCancel,
  onSave,
  isSaving,
}: MenuCardEditorProps) {
  const [form, setForm] = useState({
    name: item.name,
    description: item.description,
    price: item.price.toString(),
    category: item.category,
    story: item.story ?? "",
    images: item.images ?? [],
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = editorSchema.safeParse({
      ...form,
      price: Number.parseFloat(form.price),
      story: form.story.trim().length ? form.story : undefined,
      images: form.images,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid fields.");
      return;
    }

    setError(null);
    await onSave(parsed.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[28px] border border-outline/40 bg-surface-container px-5 py-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
            Name
          </label>
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            className="w-full rounded-2xl border border-outline/50 bg-surface-container-high px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
            Price
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            className="w-full rounded-2xl border border-outline/50 bg-surface-container-high px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
          Imagery
        </label>
        <ImageGallery
          images={form.images}
          onRemove={(url) =>
            setForm((prev) => ({
              ...prev,
              images: prev.images.filter((image) => image !== url),
            }))
          }
          onSelectCover={(url) =>
            setForm((prev) => ({
              ...prev,
              images: [url, ...prev.images.filter((image) => image !== url)],
            }))
          }
        />
        <ImageUploader
          dishName={form.name}
          description={form.description}
          onUploaded={(urls) =>
            setForm((prev) => ({
              ...prev,
              images: [...prev.images, ...urls],
            }))
          }
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          rows={4}
          className="w-full rounded-2xl border border-outline/50 bg-surface-container-high px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
            Category
          </label>
          <select
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                category: event.target.value as MenuItemEntity["category"],
              }))
            }
            className="w-full rounded-2xl border border-outline/50 bg-surface-container-high px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          >
            {menuCategoryEnum.options.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
            Story (optional)
          </label>
          <input
            value={form.story}
            onChange={(event) => setForm((prev) => ({ ...prev, story: event.target.value }))}
            className="w-full rounded-2xl border border-outline/50 bg-surface-container-high px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-outline/40 px-5 py-2 text-sm font-semibold text-foreground hover:border-primary/40"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className={cn(
            "rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3",
            isSaving && "opacity-70 cursor-wait"
          )}
        >
          {isSaving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

