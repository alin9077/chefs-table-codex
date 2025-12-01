"use client";

import { useMemo, useState, useTransition } from "react";

import { DraggableMenuList, type DragHandleRenderProps } from "@/components/menu/DraggableMenuList";
import { MenuCard } from "@/components/menu/MenuCard";
import { MenuCardEditor, type MenuEditorFormValues } from "@/components/menu/MenuCardEditor";
import { CategoryManager } from "@/components/menu/CategoryManager";
import { reorderMenuItems } from "@/lib/menu/reorder";
import type { MenuCategory, MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";
import { Toast } from "@/components/ui/Toast";

type MenuEditorProps = {
  restaurantId: string;
  restaurantName: string;
  initialItems: MenuItemEntity[];
};

export function MenuEditor({
  restaurantId,
  restaurantName,
  initialItems,
}: MenuEditorProps) {
  const [items, setItems] = useState(initialItems);
  const [activeCategory, setActiveCategory] = useState<MenuCategory | "all">(
    "all"
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    variant: "info" | "error";
  } | null>(null);
  const [isPendingReorder, startReorderTransition] = useTransition();

  const filteredItems = useMemo(
    () =>
      activeCategory === "all"
        ? items
        : items.filter((item) => item.category === activeCategory),
    [activeCategory, items]
  );

  const handleAddItem = async () => {
    setToast(null);
    const response = await fetch("/api/menu-items", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        restaurantId,
        displayOrder: items.length,
      }),
    });

    if (!response.ok) {
      const message =
        (await response.json().catch(() => null))?.error ??
        "Unable to create dish.";
      setToast({ message, variant: "error" });
      return;
    }

    const newItem: MenuItemEntity = await response.json();
    setItems((prev) => [...prev, newItem]);
    setEditingId(newItem.id);
    setToast({ message: "Draft dish created", variant: "info" });
  };

  const handleSave = async (id: string, payload: MenuEditorFormValues) => {
    setSavingId(id);
    setToast(null);

    const response = await fetch(`/api/menu-items/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data: payload }),
    });

    setSavingId(null);

    if (!response.ok) {
      const message =
        (await response.json().catch(() => null))?.error ??
        "Unable to save dish.";
      setToast({ message, variant: "error" });
      return;
    }

    const updated: MenuItemEntity = await response.json();
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setEditingId(null);
    setToast({ message: "Dish saved", variant: "info" });
  };

  const handleToggleFeatured = async (id: string, next: boolean) => {
    setToast(null);
    const response = await fetch(`/api/menu-items/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data: { isFeatured: next } }),
    });

    if (!response.ok) {
      const message =
        (await response.json().catch(() => null))?.error ??
        "Unable to update featured status.";
      setToast({ message, variant: "error" });
      return;
    }

    const updated: MenuItemEntity = await response.json();
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setToast({
      message: next ? "Marked as featured" : "Removed from featured",
      variant: "info",
    });
  };

  const handleReorder = (activeId: string, overId: string) => {
    setItems((prev) => {
      const { ordered, orderIds } = reorderMenuItems(prev, activeId, overId);
      startReorderTransition(() => persistOrder(orderIds));
      return ordered;
    });
  };

  const persistOrder = async (orderIds: string[]) => {
    setToast(null);
    const response = await fetch("/api/menu-items/reorder", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ restaurantId, order: orderIds }),
    });

    if (!response.ok) {
      const message =
        (await response.json().catch(() => null))?.error ??
        "Unable to reorder dishes.";
      setToast({ message, variant: "error" });
    } else {
      setToast({ message: "Order updated", variant: "info" });
    }
  };

  return (
    <section className="space-y-8 rounded-[40px] bg-surface-container-high px-6 py-8 shadow-elevation-2">
      <header className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-foreground/60">
              Menu editor · {restaurantName}
            </p>
            <h2 className="font-display text-3xl text-foreground">
              Craft each dish card
            </h2>
          </div>
          <button
            type="button"
            onClick={handleAddItem}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3"
          >
            Add dish
          </button>
        </div>
        <CategoryManager
          items={items}
          active={activeCategory}
          onChange={setActiveCategory}
        />
      </header>

      <div className="space-y-6">
        <DraggableMenuList
          items={filteredItems}
          onReorder={handleReorder}
          disabled={activeCategory !== "all"}
          renderItem={(item, dragProps: DragHandleRenderProps) => (
            <div key={item.id} className="space-y-3">
              <MenuCard
                item={item}
                isEditing={editingId === item.id}
                onEdit={setEditingId}
                onToggleFeatured={handleToggleFeatured}
                dragHandle={dragProps}
                draggable={activeCategory === "all"}
              />
              {editingId === item.id && (
                <MenuCardEditor
                  item={item}
                  onCancel={() => setEditingId(null)}
                  onSave={(values) =>
                    handleSave(item.id, {
                      ...values,
                    })
                  }
                  isSaving={savingId === item.id}
                />
              )}
            </div>
          )}
        />
        {isPendingReorder && (
          <p className="text-xs text-foreground/60">
            Syncing order with Supabase…
          </p>
        )}
      </div>
      {toast && (
        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={() => setToast(null)}
        />
      )}
    </section>
  );
}

