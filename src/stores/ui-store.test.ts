import { describe, it, expect, beforeEach } from "vitest";
import { useUIStore } from "./ui-store";

describe("useUIStore", () => {
  beforeEach(() => {
    useUIStore.setState({
      sidebarCollapsed: false,
      theme: "system",
      activeModal: null,
    });
  });

  describe("initial state", () => {
    it("should have sidebarCollapsed as false by default", () => {
      expect(useUIStore.getState().sidebarCollapsed).toBe(false);
    });

    it("should have theme as 'system' by default", () => {
      expect(useUIStore.getState().theme).toBe("system");
    });

    it("should have activeModal as null by default", () => {
      expect(useUIStore.getState().activeModal).toBeNull();
    });
  });

  describe("toggleSidebar", () => {
    it("should toggle sidebarCollapsed from false to true", () => {
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarCollapsed).toBe(true);
    });

    it("should toggle sidebarCollapsed from true to false", () => {
      useUIStore.setState({ sidebarCollapsed: true });
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarCollapsed).toBe(false);
    });

    it("should toggle back and forth correctly", () => {
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarCollapsed).toBe(true);
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarCollapsed).toBe(false);
    });
  });

  describe("setSidebarCollapsed", () => {
    it("should set sidebarCollapsed to true", () => {
      useUIStore.getState().setSidebarCollapsed(true);
      expect(useUIStore.getState().sidebarCollapsed).toBe(true);
    });

    it("should set sidebarCollapsed to false", () => {
      useUIStore.setState({ sidebarCollapsed: true });
      useUIStore.getState().setSidebarCollapsed(false);
      expect(useUIStore.getState().sidebarCollapsed).toBe(false);
    });
  });

  describe("setTheme", () => {
    it("should set theme to 'light'", () => {
      useUIStore.getState().setTheme("light");
      expect(useUIStore.getState().theme).toBe("light");
    });

    it("should set theme to 'dark'", () => {
      useUIStore.getState().setTheme("dark");
      expect(useUIStore.getState().theme).toBe("dark");
    });

    it("should set theme to 'system'", () => {
      useUIStore.getState().setTheme("dark");
      useUIStore.getState().setTheme("system");
      expect(useUIStore.getState().theme).toBe("system");
    });
  });

  describe("openModal", () => {
    it("should set activeModal to the given modal ID", () => {
      useUIStore.getState().openModal("confirm-delete");
      expect(useUIStore.getState().activeModal).toBe("confirm-delete");
    });

    it("should replace the current active modal", () => {
      useUIStore.getState().openModal("modal-1");
      useUIStore.getState().openModal("modal-2");
      expect(useUIStore.getState().activeModal).toBe("modal-2");
    });
  });

  describe("closeModal", () => {
    it("should set activeModal to null", () => {
      useUIStore.getState().openModal("some-modal");
      useUIStore.getState().closeModal();
      expect(useUIStore.getState().activeModal).toBeNull();
    });

    it("should be safe to call when no modal is open", () => {
      useUIStore.getState().closeModal();
      expect(useUIStore.getState().activeModal).toBeNull();
    });
  });
});
