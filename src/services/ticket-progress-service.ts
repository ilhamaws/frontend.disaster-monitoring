/**
 * Mock ticket progress service.
 * Provides progress creation, retrieval by ticket, and GPS validation.
 */

import type { TicketProgress, Ticket, MasterReport, User } from "@/types";
import type { Coordinates } from "@/types/common";
import { getItem, setItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";
import { validateGPS as geoValidateGPS } from "@/lib/geo";
import { create as createAuditLog } from "@/services/audit-log-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Get all progress entries for a specific ticket.
 * Returns entries sorted by creation date (most recent first).
 */
export async function getByTicket(ticketId: string): Promise<TicketProgress[]> {
  await randomDelay();

  const progress =
    getItem<TicketProgress[]>(STORAGE_KEYS.TICKET_PROGRESS) ?? [];
  return progress
    .filter((p) => p.ticketId === ticketId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

/**
 * Create a new progress entry for a ticket.
 * Validates GPS coordinates against the master report's operation radius.
 * Creates an audit log entry.
 */
export async function create(
  input: {
    progress: number;
    notes: string;
    photos: string[];
    coordinates: Coordinates;
  },
  ticketId: string,
  userId: string,
): Promise<TicketProgress> {
  await randomDelay();

  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
  const ticket = tickets.find((t) => t.id === ticketId);

  if (!ticket) {
    throw new Error(`Ticket with ID "${ticketId}" not found`);
  }

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const report = reports.find((r) => r.id === ticket.masterReportId);

  if (!report) {
    throw new Error(`Master report for ticket "${ticketId}" not found`);
  }

  // Validate GPS
  const gpsValid = validateGPS(
    input.coordinates,
    report.coordinates,
    report.operationRadius,
  );

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === userId);

  const progressEntries =
    getItem<TicketProgress[]>(STORAGE_KEYS.TICKET_PROGRESS) ?? [];

  const now = new Date().toISOString();
  const newProgress: TicketProgress = {
    id: `progress-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ticketId,
    progress: input.progress,
    notes: input.notes,
    photos: input.photos,
    coordinates: input.coordinates,
    gpsValid,
    createdBy: userId,
    createdAt: now,
  };

  progressEntries.push(newProgress);
  setItem(STORAGE_KEYS.TICKET_PROGRESS, progressEntries);

  // Update ticket progress value
  const ticketIndex = tickets.findIndex((t) => t.id === ticketId);
  if (ticketIndex !== -1) {
    tickets[ticketIndex].progress = input.progress;
    tickets[ticketIndex].updatedAt = now;
    setItem(STORAGE_KEYS.TICKETS, tickets);
  }

  createAuditLog({
    userId,
    userName: user?.name ?? "Unknown",
    action: "update",
    entityType: "ticket_progress",
    entityId: newProgress.id,
    entityName: `Progress for ${ticket.title}`,
    details: {
      ticketId,
      progress: input.progress,
      gpsValid,
    },
  });

  return newProgress;
}

/**
 * Validate GPS coordinates against a master report's operation radius.
 * Uses the Haversine formula from lib/geo.ts.
 */
export function validateGPS(
  coords: Coordinates,
  masterReportCoords: Coordinates,
  radius: number,
): boolean {
  return geoValidateGPS(coords, masterReportCoords, radius);
}
