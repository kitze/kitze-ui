"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ReactFC } from "@/types";
import { cn } from "@/cn";

export const KanbanItem: ReactFC<{ id: string; disabled?: boolean }> = ({
  id,
  disabled = false,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(disabled ? {} : listeners)}
      className={cn(
        !disabled && "!cursor-grab active:!cursor-grabbing touch-none",
        "transition-all duration-200",
        isDragging && "opacity-0"
      )}
    >
      {children}
    </div>
  );
};
