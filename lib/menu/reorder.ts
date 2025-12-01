import { arrayMove } from "@dnd-kit/sortable";

export const reorderMenuItems = <T extends { id: string }>(
  items: T[],
  activeId: string,
  overId: string
) => {
  const oldIndex = items.findIndex((item) => item.id === activeId);
  const newIndex = items.findIndex((item) => item.id === overId);

  if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
    return { ordered: items, orderIds: items.map((item) => item.id) };
  }

  const ordered = arrayMove(items, oldIndex, newIndex);
  return {
    ordered,
    orderIds: ordered.map((item) => item.id),
  };
};

