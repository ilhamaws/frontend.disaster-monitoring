/**
 * Mock ticket service.
 * Provides CRUD operations by master report, status updates, and assignee updates.
 */

import type { Ticket, User } from "@/types";
import type { TicketStatus } from "@/types/enums";
import type { CreateTicketInput } from "@/types/forms";
import { getItem, setItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";
import { TICKET_TRANSITIONS } from "@/constants/status-transitions";
import { create as createAuditLog } from "@/services/audit-log-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Get all tickets for a specific master report.
 */
export async function getByMasterReport(
  masterReportId: string,
): Promise<Ticket[]> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  return tickets.filter((t) => t.masterReportId === masterReportId);
}

/**
 * Get a ticket by ID.
 * Throws if not found.
 */
export async function getById(id: string): Promise<Ticket> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  const ticket = tickets.find((t) => t.id === id);

  if (!ticket) {
    throw new Error(`Ticket with ID "${id}" not found`);
  }

  return ticket;
}

/**
 * Create a new ticket for a master report.
 * Saves with status "todo" and creates an audit log entry.
 */
export async function create(
  input: CreateTicketInput,
  masterReportId: string,
  createdBy: string,
): Promise<Ticket> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === createdBy);

  const now = new Date().toISOString();
  const newTicket: Ticket = {
    id: `ticket-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    masterReportId,
    title: input.title,
    description: input.description,
    assigneeId: input.assigneeId,
    status: "todo",
    priority: input.priority,
    progress: 0,
    estimatedCost: input.estimatedCost,
    dueDate: input.dueDate,
    createdBy,
    createdAt: now,
    updatedAt: now,
  };

  tickets.push(newTicket);
  setItem(STORAGE_KEYS.TICKETS, tickets);

  createAuditLog({
    userId: createdBy,
    userName: user?.name ?? "Unknown",
    action: "create",
    entityType: "ticket",
    entityId: newTicket.id,
    entityName: newTicket.title,
    details: {
      masterReportId,
      priority: newTicket.priority,
      assigneeId: newTicket.assigneeId,
    },
  });

  return newTicket;
}

/**
 * Update the status of a ticket.
 * Validates the transition against allowed transitions and creates an audit log entry.
 */
export async function updateStatus(
  id: string,
  status: TicketStatus,
  userId: string,
): Promise<Ticket> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  const index = tickets.findIndex((t) => t.id === id);

  if (index === -1) {
    throw new Error(`Ticket with ID "${id}" not found`);
  }

  const ticket = tickets[index];
  const allowedTransitions = TICKET_TRANSITIONS[ticket.status];

  if (!allowedTransitions.includes(status)) {
    throw new Error(
      `Invalid status transition from "${ticket.status}" to "${status}". Allowed: ${allowedTransitions.join(", ") || "none"}`,
    );
  }

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === userId);

  const previousStatus = ticket.status;
  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();

  // If transitioning to done, set progress to 100
  if (status === "done") {
    ticket.progress = 100;
  }

  tickets[index] = ticket;
  setItem(STORAGE_KEYS.TICKETS, tickets);

  createAuditLog({
    userId,
    userName: user?.name ?? "Unknown",
    action: "status_change",
    entityType: "ticket",
    entityId: ticket.id,
    entityName: ticket.title,
    details: {
      fromStatus: previousStatus,
      toStatus: status,
    },
    previousValue: { status: previousStatus },
    newValue: { status },
  });

  return ticket;
}

/**
 * Update the assignee of a ticket.
 * Creates an audit log entry.
 */
export async function updateAssignee(
  id: string,
  assigneeId: string,
  userId: string,
): Promise<Ticket> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  const index = tickets.findIndex((t) => t.id === id);

  if (index === -1) {
    throw new Error(`Ticket with ID "${id}" not found`);
  }

  const ticket = tickets[index];
  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === userId);

  const previousAssignee = ticket.assigneeId;
  ticket.assigneeId = assigneeId;
  ticket.updatedAt = new Date().toISOString();

  tickets[index] = ticket;
  setItem(STORAGE_KEYS.TICKETS, tickets);

  createAuditLog({
    userId,
    userName: user?.name ?? "Unknown",
    action: "update",
    entityType: "ticket",
    entityId: ticket.id,
    entityName: ticket.title,
    details: {
      field: "assigneeId",
      fromAssignee: previousAssignee,
      toAssignee: assigneeId,
    },
    previousValue: { assigneeId: previousAssignee },
    newValue: { assigneeId },
  });

  return ticket;
}
