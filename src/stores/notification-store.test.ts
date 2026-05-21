import { describe, it, expect, beforeEach, vi } from "vitest";
import { useNotificationStore } from "./notification-store";

const createMockNotificationInput = (
  overrides: Partial<
    Omit<
      Parameters<
        typeof useNotificationStore.getState.prototype
      >["addNotification"],
      "id" | "createdAt" | "read"
    >
  > = {},
) => ({
  userId: "user-1",
  title: "Test Notification",
  message: "This is a test notification",
  type: "assignment" as const,
  entityType: "ticket",
  entityId: "ticket-1",
  ...overrides,
});

describe("useNotificationStore", () => {
  beforeEach(() => {
    useNotificationStore.setState({
      notifications: [],
      unreadCount: 0,
    });
    vi.restoreAllMocks();
  });

  describe("initial state", () => {
    it("should have empty notifications array", () => {
      expect(useNotificationStore.getState().notifications).toEqual([]);
    });

    it("should have unreadCount as 0", () => {
      expect(useNotificationStore.getState().unreadCount).toBe(0);
    });
  });

  describe("addNotification", () => {
    it("should add a notification with generated id, createdAt, and read=false", () => {
      const input = createMockNotificationInput();
      useNotificationStore.getState().addNotification(input);

      const { notifications } = useNotificationStore.getState();
      expect(notifications).toHaveLength(1);
      expect(notifications[0].id).toBeDefined();
      expect(notifications[0].createdAt).toBeDefined();
      expect(notifications[0].read).toBe(false);
      expect(notifications[0].title).toBe("Test Notification");
      expect(notifications[0].message).toBe("This is a test notification");
      expect(notifications[0].type).toBe("assignment");
    });

    it("should increment unreadCount when adding a notification", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput());
      expect(useNotificationStore.getState().unreadCount).toBe(1);

      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));
      expect(useNotificationStore.getState().unreadCount).toBe(2);
    });

    it("should prepend new notifications (newest first)", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));

      const { notifications } = useNotificationStore.getState();
      expect(notifications[0].title).toBe("Second");
      expect(notifications[1].title).toBe("First");
    });
  });

  describe("markAsRead", () => {
    it("should mark a specific notification as read", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput());
      const { notifications } = useNotificationStore.getState();
      const notifId = notifications[0].id;

      useNotificationStore.getState().markAsRead(notifId);

      const state = useNotificationStore.getState();
      expect(state.notifications[0].read).toBe(true);
    });

    it("should decrement unreadCount when marking as read", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));
      expect(useNotificationStore.getState().unreadCount).toBe(2);

      const notifId = useNotificationStore.getState().notifications[0].id;
      useNotificationStore.getState().markAsRead(notifId);
      expect(useNotificationStore.getState().unreadCount).toBe(1);
    });

    it("should not affect other notifications", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));

      const notifId = useNotificationStore.getState().notifications[0].id;
      useNotificationStore.getState().markAsRead(notifId);

      const { notifications } = useNotificationStore.getState();
      expect(notifications[0].read).toBe(true);
      expect(notifications[1].read).toBe(false);
    });

    it("should not change unreadCount if notification is already read", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput());
      const notifId = useNotificationStore.getState().notifications[0].id;

      useNotificationStore.getState().markAsRead(notifId);
      expect(useNotificationStore.getState().unreadCount).toBe(0);

      // Mark again — should stay 0
      useNotificationStore.getState().markAsRead(notifId);
      expect(useNotificationStore.getState().unreadCount).toBe(0);
    });

    it("should handle non-existent notification ID gracefully", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput());
      useNotificationStore.getState().markAsRead("non-existent-id");

      expect(useNotificationStore.getState().unreadCount).toBe(1);
    });
  });

  describe("markAllAsRead", () => {
    it("should mark all notifications as read", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Third" }));

      useNotificationStore.getState().markAllAsRead();

      const { notifications, unreadCount } = useNotificationStore.getState();
      expect(notifications.every((n) => n.read)).toBe(true);
      expect(unreadCount).toBe(0);
    });

    it("should be safe to call with no notifications", () => {
      useNotificationStore.getState().markAllAsRead();
      expect(useNotificationStore.getState().unreadCount).toBe(0);
    });
  });

  describe("clearNotifications", () => {
    it("should remove all notifications", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));

      useNotificationStore.getState().clearNotifications();

      const state = useNotificationStore.getState();
      expect(state.notifications).toEqual([]);
      expect(state.unreadCount).toBe(0);
    });

    it("should be safe to call with no notifications", () => {
      useNotificationStore.getState().clearNotifications();
      expect(useNotificationStore.getState().notifications).toEqual([]);
    });
  });

  describe("getUnreadCount", () => {
    it("should return 0 when no notifications exist", () => {
      expect(useNotificationStore.getState().getUnreadCount()).toBe(0);
    });

    it("should return the count of unread notifications", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));

      expect(useNotificationStore.getState().getUnreadCount()).toBe(2);
    });

    it("should reflect changes after markAsRead", () => {
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "First" }));
      useNotificationStore
        .getState()
        .addNotification(createMockNotificationInput({ title: "Second" }));

      const notifId = useNotificationStore.getState().notifications[0].id;
      useNotificationStore.getState().markAsRead(notifId);

      expect(useNotificationStore.getState().getUnreadCount()).toBe(1);
    });
  });
});
