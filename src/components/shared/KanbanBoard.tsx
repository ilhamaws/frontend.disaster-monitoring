"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Ticket, TicketStatus } from "@/types";
import { TICKET_STATUS_COLORS, PRIORITY_COLORS } from "@/constants/ui";
import { cn } from "@/lib/utils";
import { GripVertical } from "lucide-react";

interface KanbanBoardProps {
  tickets: Ticket[];
  columns: TicketStatus[];
  onMove: (ticketId: string, newStatus: TicketStatus) => void;
  onTicketClick: (ticketId: string) => void;
  readonly?: boolean;
}

export function KanbanBoard({
  tickets,
  columns,
  onMove,
  onTicketClick,
  readonly = false,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const ticketsByColumn = useMemo(() => {
    const map: Record<TicketStatus, Ticket[]> = {} as Record<
      TicketStatus,
      Ticket[]
    >;
    for (const col of columns) {
      map[col] = [];
    }
    for (const ticket of tickets) {
      if (map[ticket.status]) {
        map[ticket.status].push(ticket);
      }
    }
    return map;
  }, [tickets, columns]);

  const activeTicket = useMemo(() => {
    if (!activeId) return null;
    return tickets.find((t) => t.id === activeId) ?? null;
  }, [activeId, tickets]);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id);
  }

  function handleDragOver(event: DragOverEvent) {
    const overId = event.over?.id;
    if (overId && columns.includes(overId as TicketStatus)) {
      setOverColumnId(overId as string);
    } else {
      setOverColumnId(null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverColumnId(null);

    if (!over) return;

    const ticketId = active.id as string;
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return;

    // Determine target column
    let targetStatus: TicketStatus | null = null;
    if (columns.includes(over.id as TicketStatus)) {
      targetStatus = over.id as TicketStatus;
    }

    if (targetStatus && targetStatus !== ticket.status) {
      onMove(ticketId, targetStatus);
    }
  }

  function handleDragCancel() {
    setActiveId(null);
    setOverColumnId(null);
  }

  if (readonly) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tickets={ticketsByColumn[status]}
            onTicketClick={onTicketClick}
            isOver={false}
            readonly
          />
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tickets={ticketsByColumn[status]}
            onTicketClick={onTicketClick}
            isOver={overColumnId === status}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTicket ? (
          <TicketCard ticket={activeTicket} isDragOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// === Column Component ===

interface KanbanColumnProps {
  status: TicketStatus;
  tickets: Ticket[];
  onTicketClick: (ticketId: string) => void;
  isOver: boolean;
  readonly?: boolean;
}

function KanbanColumn({
  status,
  tickets,
  onTicketClick,
  isOver,
  readonly = false,
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
    disabled: readonly,
  });

  const colors = TICKET_STATUS_COLORS[status];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-[280px] min-w-[280px] flex-col rounded-lg border bg-gray-50/50",
        "transition-colors duration-200",
        isOver && "border-blue-300 bg-blue-50/50",
      )}
    >
      {/* Column Header */}
      <div
        className={cn(
          "flex items-center gap-2 rounded-t-lg border-b px-3 py-2.5",
          colors.bg,
        )}
      >
        <span className={cn("text-sm font-semibold", colors.text)}>
          {colors.label}
        </span>
        <span
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium",
            colors.bg,
            colors.text,
          )}
        >
          {tickets.length}
        </span>
      </div>

      {/* Cards Area */}
      <div className="flex min-h-[120px] flex-1 flex-col gap-2 p-2">
        {tickets.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-xs text-muted-foreground">Tidak ada tiket</p>
          </div>
        ) : (
          tickets.map((ticket) =>
            readonly ? (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => onTicketClick(ticket.id)}
              />
            ) : (
              <DraggableTicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => onTicketClick(ticket.id)}
              />
            ),
          )
        )}
      </div>
    </div>
  );
}

// === Draggable Ticket Card ===

interface DraggableTicketCardProps {
  ticket: Ticket;
  onClick: () => void;
}

function DraggableTicketCard({ ticket, onClick }: DraggableTicketCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: ticket.id,
    });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "opacity-40")}
    >
      <TicketCard
        ticket={ticket}
        onClick={onClick}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

// === Ticket Card ===

interface TicketCardProps {
  ticket: Ticket;
  onClick?: () => void;
  isDragOverlay?: boolean;
  dragHandleProps?: Record<string, unknown>;
}

function TicketCard({
  ticket,
  onClick,
  isDragOverlay = false,
  dragHandleProps,
}: TicketCardProps) {
  const priorityColors = PRIORITY_COLORS[ticket.priority];

  return (
    <div
      className={cn(
        "group relative cursor-pointer rounded-md border bg-white p-3 transition-shadow",
        "hover:shadow-sm",
        isDragOverlay && "shadow-lg ring-2 ring-blue-200",
      )}
      onClick={(e) => {
        // Don't trigger click when dragging
        if (!(e.target as HTMLElement).closest("[data-drag-handle]")) {
          onClick?.();
        } else {
          onClick?.();
        }
      }}
    >
      {/* Drag Handle + Title Row */}
      <div className="flex items-start gap-2">
        {dragHandleProps && (
          <button
            type="button"
            className="mt-0.5 shrink-0 cursor-grab touch-none text-gray-400 hover:text-gray-600 active:cursor-grabbing"
            data-drag-handle
            {...dragHandleProps}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
        <h4 className="flex-1 text-sm font-medium leading-tight text-gray-900 line-clamp-2">
          {ticket.title}
        </h4>
      </div>

      {/* Assignee */}
      <div className="flex items-center gap-1.5 mt-1.5">
        <div className="h-5 w-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold">
          {ticket.assigneeId.charAt(ticket.assigneeId.length - 1).toUpperCase()}
        </div>
        <span className="text-xs text-gray-500 truncate">
          {ticket.assigneeId}
        </span>
      </div>

      {/* Priority Badge */}
      <div className="mt-2 flex items-center gap-1.5">
        <span
          className={cn(
            "inline-block h-2 w-2 rounded-full",
            priorityColors.bg.replace("bg-", "bg-").replace("-100", "-500"),
          )}
          style={{
            backgroundColor:
              ticket.priority === "low"
                ? "#3b82f6"
                : ticket.priority === "medium"
                  ? "#eab308"
                  : ticket.priority === "high"
                    ? "#f97316"
                    : "#ef4444",
          }}
        />
        <span className={cn("text-xs font-medium", priorityColors.text)}>
          {priorityColors.label}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5">
        <div className="h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${ticket.progress}%` }}
          />
        </div>
        <p className="mt-0.5 text-right text-[10px] text-gray-400">
          {ticket.progress}%
        </p>
      </div>
    </div>
  );
}
