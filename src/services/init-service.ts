/**
 * Application initialization service.
 * Seeds localStorage with mock data on first load.
 */

import { getItem, setItem } from "@/lib/storage";
import { generateSeedData } from "@/mocks/seed-data";
import { useNotificationStore } from "@/stores/notification-store";

const STORAGE_KEYS = {
  INITIALIZED: "app-initialized",
  USERS: "mock-users",
  MASTER_REPORTS: "mock-master-reports",
  TICKETS: "mock-tickets",
  TICKET_PROGRESS: "mock-ticket-progress",
  AUDIT_LOGS: "mock-audit-logs",
  NOTIFICATIONS: "mock-notifications",
} as const;

export { STORAGE_KEYS };

/**
 * Initialize the application by seeding localStorage with mock data.
 * Only seeds if the 'app-initialized' key is not already set.
 * Call this from the root layout or a provider on app mount.
 */
export function initializeApp(): void {
  const isInitialized = getItem<boolean>(STORAGE_KEYS.INITIALIZED);

  if (isInitialized) {
    return;
  }

  const seedData = generateSeedData();

  setItem(STORAGE_KEYS.USERS, seedData.users);
  setItem(STORAGE_KEYS.MASTER_REPORTS, seedData.masterReports);
  setItem(STORAGE_KEYS.TICKETS, seedData.tickets);
  setItem(STORAGE_KEYS.TICKET_PROGRESS, seedData.ticketProgress);
  setItem(STORAGE_KEYS.AUDIT_LOGS, seedData.auditLogs);
  setItem(STORAGE_KEYS.NOTIFICATIONS, seedData.notifications);
  setItem(STORAGE_KEYS.INITIALIZED, true);

  // Hydrate the notification store with seeded notifications
  const notificationStore = useNotificationStore.getState();
  for (const notification of seedData.notifications) {
    notificationStore.addNotification({
      userId: notification.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      entityType: notification.entityType,
      entityId: notification.entityId,
    });
  }
}
