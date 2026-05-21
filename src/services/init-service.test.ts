import { describe, it, expect, beforeEach } from "vitest";
import { initializeApp, STORAGE_KEYS } from "./init-service";
import { getItem } from "@/lib/storage";
import type {
  MasterReport,
  Ticket,
  TicketProgress,
  AuditLogEntry,
  User,
} from "@/types";

describe("initializeApp", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should seed localStorage with mock data on first call", () => {
    initializeApp();

    expect(getItem<boolean>(STORAGE_KEYS.INITIALIZED)).toBe(true);
    expect(getItem<User[]>(STORAGE_KEYS.USERS)).not.toBeNull();
    expect(getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)).not.toBeNull();
    expect(getItem<Ticket[]>(STORAGE_KEYS.TICKETS)).not.toBeNull();
    expect(
      getItem<TicketProgress[]>(STORAGE_KEYS.TICKET_PROGRESS),
    ).not.toBeNull();
    expect(getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS)).not.toBeNull();
    expect(getItem<unknown[]>(STORAGE_KEYS.NOTIFICATIONS)).not.toBeNull();
  });

  it("should not re-seed if already initialized", () => {
    initializeApp();
    const firstReports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS);

    // Modify data
    localStorage.setItem(STORAGE_KEYS.MASTER_REPORTS, JSON.stringify([]));

    // Call again — should not overwrite
    initializeApp();
    const afterReports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS);
    expect(afterReports).toEqual([]);
    expect(afterReports).not.toEqual(firstReports);
  });

  it("should generate 5 users", () => {
    initializeApp();
    const users = getItem<User[]>(STORAGE_KEYS.USERS)!;
    expect(users).toHaveLength(5);
  });

  it("should generate 15 master reports", () => {
    initializeApp();
    const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)!;
    expect(reports).toHaveLength(15);
  });

  it("should generate 45 tickets distributed across reports", () => {
    initializeApp();
    const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS)!;
    expect(tickets).toHaveLength(45);

    // All tickets should reference existing reports
    const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)!;
    const reportIds = new Set(reports.map((r) => r.id));
    for (const ticket of tickets) {
      expect(reportIds.has(ticket.masterReportId)).toBe(true);
    }
  });

  it("should generate 90 ticket progress entries", () => {
    initializeApp();
    const progress = getItem<TicketProgress[]>(STORAGE_KEYS.TICKET_PROGRESS)!;
    expect(progress).toHaveLength(90);
  });

  it("should generate 200 audit log entries", () => {
    initializeApp();
    const logs = getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS)!;
    expect(logs).toHaveLength(200);
  });

  it("should initialize notifications as empty array", () => {
    initializeApp();
    const notifications = getItem<unknown[]>(STORAGE_KEYS.NOTIFICATIONS)!;
    expect(notifications).toEqual([]);
  });

  it("should generate reports with varied statuses", () => {
    initializeApp();
    const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)!;
    const statuses = new Set(reports.map((r) => r.status));
    // Should have at least 3 different statuses
    expect(statuses.size).toBeGreaterThanOrEqual(3);
  });

  it("should generate reports with realistic Indonesian coordinates", () => {
    initializeApp();
    const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)!;
    for (const report of reports) {
      // Indonesian latitude range: roughly -8 to 5
      expect(report.coordinates.latitude).toBeGreaterThanOrEqual(-9);
      expect(report.coordinates.latitude).toBeLessThanOrEqual(6);
      // Indonesian longitude range: roughly 95 to 141
      expect(report.coordinates.longitude).toBeGreaterThanOrEqual(95);
      expect(report.coordinates.longitude).toBeLessThanOrEqual(142);
    }
  });

  it("should use consistent ID formats", () => {
    initializeApp();
    const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS)!;
    const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS)!;
    const progress = getItem<TicketProgress[]>(STORAGE_KEYS.TICKET_PROGRESS)!;
    const logs = getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS)!;

    expect(reports[0].id).toMatch(/^report-\d{3}$/);
    expect(tickets[0].id).toMatch(/^ticket-\d{3}$/);
    expect(progress[0].id).toMatch(/^progress-\d{3}$/);
    expect(logs[0].id).toMatch(/^audit-\d{3}$/);
  });
});
