"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";

export type DragHandleRenderProps = {
  attributes: Record<string, unknown>;
  listeners: SyntheticListenerMap | undefined;
  isDragging: boolean;
};

type DraggableMenuListProps<TItem extends { id: string }> = {
  items: TItem[];
  renderItem: (item: TItem, props: DragHandleRenderProps) => ReactNode;
  onReorder: (activeId: string, overId: string) => void;
  disabled?: boolean;
};

export function DraggableMenuList<TItem extends { id: string }>({
  items,
  renderItem,
  onReorder,
  disabled = false,
}: DraggableMenuListProps<TItem>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    onReorder(String(active.id), String(over.id));
  };

  if (disabled) {
    return (
      <>
        {items.map((item) => (
          <div key={item.id}>{renderItem(item, blankRenderProps)}</div>
        ))}
      </>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        {items.map((item) => (
          <SortableItem key={item.id} item={item}>
            {(props) => renderItem(item, props)}
          </SortableItem>
        ))}
      </SortableContext>
    </DndContext>
  );
}

const blankRenderProps: DragHandleRenderProps = {
  attributes: {},
  listeners: undefined,
  isDragging: false,
};

const SortableItem = <TItem extends { id: string }>({
  item,
  children,
}: {
  item: TItem;
  children: (props: DragHandleRenderProps) => ReactNode;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children({ attributes, listeners, isDragging })}
    </div>
  );
};

