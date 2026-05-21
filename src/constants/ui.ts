import type {
  DisasterType,
  MasterReportStatus,
  TicketPriority,
  TicketStatus,
} from "@/types";

/**
 * Status colors for Master Report statuses.
 * Uses TailwindCSS color class names.
 */
export const REPORT_STATUS_COLORS: Record<
  MasterReportStatus,
  { bg: string; text: string; label: string }
> = {
  draft: { bg: "bg-gray-100", text: "text-gray-700", label: "Draft" },
  pending_verification: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    label: "Pending Verification",
  },
  active: { bg: "bg-blue-100", text: "text-blue-700", label: "Active" },
  completed: {
    bg: "bg-green-100",
    text: "text-green-700",
    label: "Completed",
  },
  closed: { bg: "bg-slate-100", text: "text-slate-700", label: "Closed" },
  reopened: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    label: "Reopened",
  },
};

/**
 * Status colors for Ticket statuses.
 * Uses TailwindCSS color class names.
 */
export const TICKET_STATUS_COLORS: Record<
  TicketStatus,
  { bg: string; text: string; label: string }
> = {
  todo: { bg: "bg-gray-100", text: "text-gray-700", label: "To Do" },
  in_progress: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    label: "In Progress",
  },
  on_review: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    label: "On Review",
  },
  revision: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    label: "Revision",
  },
  done: { bg: "bg-green-100", text: "text-green-700", label: "Done" },
};

/**
 * Priority colors for ticket priorities.
 * Uses TailwindCSS color class names.
 */
export const PRIORITY_COLORS: Record<
  TicketPriority,
  { bg: string; text: string; label: string }
> = {
  low: { bg: "bg-blue-100", text: "text-blue-700", label: "Low" },
  medium: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Medium" },
  high: { bg: "bg-orange-100", text: "text-orange-700", label: "High" },
  critical: { bg: "bg-red-100", text: "text-red-700", label: "Critical" },
};

/**
 * Disaster type icon names (Lucide React icon component names).
 */
export const DISASTER_TYPE_ICONS: Record<
  DisasterType,
  { icon: string; label: string }
> = {
  flood: { icon: "Waves", label: "Flood" },
  earthquake: { icon: "Activity", label: "Earthquake" },
  landslide: { icon: "Mountain", label: "Landslide" },
  fire: { icon: "Flame", label: "Fire" },
  tsunami: { icon: "Waves", label: "Tsunami" },
  volcanic_eruption: { icon: "Mountain", label: "Volcanic Eruption" },
  drought: { icon: "Sun", label: "Drought" },
  storm: { icon: "CloudLightning", label: "Storm" },
};
