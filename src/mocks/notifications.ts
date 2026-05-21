/**
 * Mock notification generator.
 * Generates realistic notifications for ticket assignments, status changes, etc.
 */

import type { Notification } from "@/types";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomTimestamp(daysBack: number = 7): string {
  const now = Date.now();
  const offset = randomInt(0, daysBack * 24 * 60) * 60 * 1000;
  return new Date(now - offset).toISOString();
}

const NOTIFICATION_TEMPLATES: Array<{
  type: Notification["type"];
  titleTemplate: string;
  messageTemplate: string;
  entityType: string;
}> = [
  {
    type: "assignment",
    titleTemplate: "Tugas baru ditugaskan",
    messageTemplate:
      "Anda ditugaskan untuk menangani tiket '{ticketTitle}' pada laporan bencana di {location}.",
    entityType: "ticket",
  },
  {
    type: "status_change",
    titleTemplate: "Status laporan berubah",
    messageTemplate:
      "Laporan '{reportTitle}' telah diubah statusnya menjadi {status}.",
    entityType: "master_report",
  },
  {
    type: "revision",
    titleTemplate: "Revisi diperlukan",
    messageTemplate:
      "Tiket '{ticketTitle}' memerlukan revisi. Silakan periksa catatan dari mandor.",
    entityType: "ticket",
  },
  {
    type: "verification",
    titleTemplate: "Laporan diverifikasi",
    messageTemplate:
      "Laporan '{reportTitle}' telah berhasil diverifikasi dan statusnya aktif.",
    entityType: "master_report",
  },
  {
    type: "assignment",
    titleTemplate: "Penugasan ulang tiket",
    messageTemplate:
      "Tiket '{ticketTitle}' telah ditugaskan ulang kepada Anda. Harap segera ditindaklanjuti.",
    entityType: "ticket",
  },
  {
    type: "status_change",
    titleTemplate: "Tiket selesai",
    messageTemplate:
      "Tiket '{ticketTitle}' telah diselesaikan oleh petugas lapangan.",
    entityType: "ticket",
  },
  {
    type: "revision",
    titleTemplate: "Progres ditolak",
    messageTemplate:
      "Progres yang Anda upload untuk tiket '{ticketTitle}' ditolak. Silakan upload ulang.",
    entityType: "ticket",
  },
  {
    type: "verification",
    titleTemplate: "Tiket disetujui",
    messageTemplate:
      "Tiket '{ticketTitle}' telah disetujui oleh mandor. Pekerjaan dinyatakan selesai.",
    entityType: "ticket",
  },
];

const TICKET_TITLES = [
  "Survei Lokasi",
  "Pembersihan Puing",
  "Perbaikan Jalan",
  "Distribusi Bantuan",
  "Evakuasi Warga",
  "Pembangunan Shelter",
  "Perbaikan Jembatan",
];

const REPORT_TITLES = [
  "Banjir di Kecamatan Coblong",
  "Gempa Bumi Semarang",
  "Longsor di Kecamatan Gubeng",
  "Kebakaran di Kecamatan Medan Kota",
  "Angin Puting Beliung Makassar",
];

const LOCATIONS = [
  "Bandung, Jawa Barat",
  "Semarang, Jawa Tengah",
  "Surabaya, Jawa Timur",
  "Medan, Sumatera Utara",
  "Makassar, Sulawesi Selatan",
];

const STATUSES = [
  "Aktif",
  "Selesai",
  "Menunggu Verifikasi",
  "Ditutup",
  "Dibuka Kembali",
];

const USER_IDS = [
  "user-officer-001",
  "user-officer-002",
  "user-mandor-001",
  "user-admin-001",
];

/**
 * Generate mock notifications for app initialization.
 * Returns 8 notifications with a mix of types and read states.
 */
export function generateMockNotifications(): Notification[] {
  const notifications: Notification[] = [];

  for (let i = 0; i < 8; i++) {
    const template = NOTIFICATION_TEMPLATES[i % NOTIFICATION_TEMPLATES.length];
    const ticketTitle = TICKET_TITLES[i % TICKET_TITLES.length];
    const reportTitle = REPORT_TITLES[i % REPORT_TITLES.length];
    const location = LOCATIONS[i % LOCATIONS.length];
    const status = STATUSES[i % STATUSES.length];

    const message = template.messageTemplate
      .replace("{ticketTitle}", ticketTitle)
      .replace("{reportTitle}", reportTitle)
      .replace("{location}", location)
      .replace("{status}", status);

    notifications.push({
      id: `notif-${String(i + 1).padStart(3, "0")}`,
      userId: USER_IDS[i % USER_IDS.length],
      title: template.titleTemplate,
      message,
      type: template.type,
      entityType: template.entityType,
      entityId: `${template.entityType === "ticket" ? "ticket" : "report"}-${String(i + 1).padStart(3, "0")}`,
      read: i >= 5, // first 5 unread, rest read
      createdAt: randomTimestamp(5),
    });
  }

  // Sort by createdAt descending
  notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return notifications;
}
