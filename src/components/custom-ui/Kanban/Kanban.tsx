"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanProps, KanbanColumnId } from "./types";

const COLUMN_PREFIX = "col:";
const ITEM_PREFIX = "item:";

export const toColumnDndId = (columnId: string) => `${COLUMN_PREFIX}${columnId}`;
export const toItemDndId = (itemId: string) => `${ITEM_PREFIX}${itemId}`;

const parseDndId = (
  dndId: string
): { kind: "column" | "item" | "raw"; id: string } => {
  if (dndId.startsWith(COLUMN_PREFIX)) {
    return { kind: "column", id: dndId.slice(COLUMN_PREFIX.length) };
  }
  if (dndId.startsWith(ITEM_PREFIX)) {
    return { kind: "item", id: dndId.slice(ITEM_PREFIX.length) };
  }
  return { kind: "raw", id: dndId };
};

export const Kanban = <T extends KanbanColumnId>({
  items,
  config,
  renderItem,
  enableDragging = true,
  boardId = "default",
}: KanbanProps<T>) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<T | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const resetDragState = () => {
    setActiveId(null);
    setOverColumn(null);
  };

  const findColumnFromDndId = (rawId: string): T | null => {
    const parsed = parseDndId(rawId);
    if (parsed.kind === "column") {
      const column = config.columns.find((col) => col.id === parsed.id);
      return column ? (column.id as T) : null;
    }
    if (parsed.kind === "item") {
      const item = items.find((i) => i.id === parsed.id);
      return item ? config.getColumnId(item) : null;
    }

    const column = config.columns.find((col) => col.id === parsed.id);
    if (column) return column.id as T;
    const item = items.find((i) => i.id === parsed.id);
    return item ? config.getColumnId(item) : null;
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    if (!enableDragging) return;
    const parsed = parseDndId(String(active.id));
    setActiveId(parsed.id);
  };

  const handleDragOver = ({ over }: DragOverEvent) => {
    if (!enableDragging || !over) {
      setOverColumn(null);
      return;
    }
    setOverColumn(findColumnFromDndId(String(over.id)));
  };

  const handleDragEnd = (dragEndEvent: DragEndEvent) => {
    const { active, over } = dragEndEvent;
    resetDragState();

    if (!enableDragging || !over) return;

    const itemId = parseDndId(String(active.id)).id;
    const targetColumnId = findColumnFromDndId(String(over.id));
    if (!targetColumnId) return;

    const draggedItem = items.find((item) => item.id === itemId);
    if (!draggedItem) return;

    const currentColumnId = config.getColumnId(draggedItem);
    if (currentColumnId === targetColumnId) return;

    config.updateItem(itemId, targetColumnId);
  };

  const activeItem = items.find((item) => item.id === activeId);

  const sortedItems = [...items].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA;
  });

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={resetDragState}
      collisionDetection={pointerWithin}
    >
      <div className="h-full w-full overflow-x-auto">
        <div className="h-full inline-flex gap-4 min-w-max">
          {config.columns.map((column) => (
            <KanbanColumn
              key={column.id}
              config={column}
              items={sortedItems.filter(
                (item) => config.getColumnId(item) === column.id
              )}
              renderItem={renderItem}
              kanbanId={boardId}
              enableDragging={enableDragging}
              isOver={overColumn === column.id}
              onAddNew={column.onAddNew}
            />
          ))}
        </div>
      </div>

      <DragOverlay className="cursor-grabbing">
        {activeId && activeItem && renderItem(activeItem)}
      </DragOverlay>
    </DndContext>
  );
};
