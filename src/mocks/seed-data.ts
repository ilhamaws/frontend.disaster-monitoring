/**
 * Seed data generator for BNPB Disaster Reporting mock application.
 * Generates realistic Indonesian disaster data programmatically.
 */

import type {
  MasterReport,
  Ticket,
  TicketProgress,
  AuditLogEntry,
} from "@/types";
import type {
  MasterReportStatus,
  TicketStatus,
  TicketPriority,
  DisasterType,
  AuditAction,
} from "@/types/enums";
import { MOCK_USERS } from "./users";
import { generateMockNotifications } from "./notifications";

// === Helper utilities ===

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function padId(num: number, prefix: string): string {
  return `${prefix}-${String(num).padStart(3, "0")}`;
}

/**
 * Generate a random ISO timestamp within the last 3 months from a base date.
 */
function randomTimestamp(baseDate: Date, daysBack: number = 90): string {
  const offset = randomInt(0, daysBack * 24 * 60) * 60 * 1000;
  return new Date(baseDate.getTime() - offset).toISOString();
}

/**
 * Generate a timestamp after a given reference timestamp.
 */
function timestampAfter(reference: string, maxHoursLater: number = 72): string {
  const ref = new Date(reference).getTime();
  const offset = randomInt(1, maxHoursLater * 60) * 60 * 1000;
  return new Date(ref + offset).toISOString();
}

// === Indonesian location data ===

const PROVINCES = [
  { id: "32", name: "Jawa Barat" },
  { id: "33", name: "Jawa Tengah" },
  { id: "35", name: "Jawa Timur" },
  { id: "12", name: "Sumatera Utara" },
  { id: "73", name: "Sulawesi Selatan" },
  { id: "51", name: "Bali" },
  { id: "36", name: "Banten" },
  { id: "34", name: "DI Yogyakarta" },
  { id: "31", name: "DKI Jakarta" },
  { id: "14", name: "Riau" },
];

const CITIES: Record<string, string[]> = {
  "32": ["Bandung", "Bogor", "Bekasi", "Depok", "Cirebon"],
  "33": ["Semarang", "Solo", "Magelang", "Pekalongan", "Tegal"],
  "35": ["Surabaya", "Malang", "Kediri", "Jember", "Blitar"],
  "12": ["Medan", "Binjai", "Pematang Siantar", "Tebing Tinggi", "Sibolga"],
  "73": ["Makassar", "Parepare", "Palopo", "Maros", "Gowa"],
  "51": ["Denpasar", "Gianyar", "Tabanan", "Badung", "Klungkung"],
  "36": ["Tangerang", "Serang", "Cilegon", "Tangerang Selatan", "Pandeglang"],
  "34": ["Yogyakarta", "Sleman", "Bantul", "Gunung Kidul", "Kulon Progo"],
  "31": [
    "Jakarta Selatan",
    "Jakarta Timur",
    "Jakarta Barat",
    "Jakarta Utara",
    "Jakarta Pusat",
  ],
  "14": ["Pekanbaru", "Dumai", "Bengkalis", "Kampar", "Siak"],
};

const DISTRICTS: Record<string, string[]> = {
  "32": [
    "Kecamatan Coblong",
    "Kecamatan Cicendo",
    "Kecamatan Sukajadi",
    "Kecamatan Andir",
  ],
  "33": [
    "Kecamatan Semarang Barat",
    "Kecamatan Gajahmungkur",
    "Kecamatan Tembalang",
    "Kecamatan Banyumanik",
  ],
  "35": [
    "Kecamatan Gubeng",
    "Kecamatan Sukolilo",
    "Kecamatan Rungkut",
    "Kecamatan Wonokromo",
  ],
  "12": [
    "Kecamatan Medan Kota",
    "Kecamatan Medan Timur",
    "Kecamatan Medan Barat",
    "Kecamatan Medan Utara",
  ],
  "73": [
    "Kecamatan Makassar",
    "Kecamatan Rappocini",
    "Kecamatan Tamalate",
    "Kecamatan Panakkukang",
  ],
  "51": [
    "Kecamatan Denpasar Barat",
    "Kecamatan Denpasar Timur",
    "Kecamatan Denpasar Selatan",
    "Kecamatan Kuta",
  ],
  "36": [
    "Kecamatan Tangerang",
    "Kecamatan Ciledug",
    "Kecamatan Karawaci",
    "Kecamatan Cibodas",
  ],
  "34": [
    "Kecamatan Gondokusuman",
    "Kecamatan Danurejan",
    "Kecamatan Jetis",
    "Kecamatan Tegalrejo",
  ],
  "31": [
    "Kecamatan Kebayoran Baru",
    "Kecamatan Tebet",
    "Kecamatan Menteng",
    "Kecamatan Kemang",
  ],
  "14": [
    "Kecamatan Pekanbaru Kota",
    "Kecamatan Senapelan",
    "Kecamatan Sukajadi",
    "Kecamatan Tampan",
  ],
};

// Realistic coordinate ranges per province
const COORDINATE_RANGES: Record<
  string,
  { lat: [number, number]; lon: [number, number] }
> = {
  "32": { lat: [-7.0, -6.6], lon: [106.6, 107.8] },
  "33": { lat: [-7.5, -6.8], lon: [109.5, 110.8] },
  "35": { lat: [-8.2, -7.2], lon: [111.5, 114.0] },
  "12": { lat: [2.0, 3.8], lon: [98.5, 99.5] },
  "73": { lat: [-5.5, -4.8], lon: [119.3, 120.0] },
  "51": { lat: [-8.8, -8.2], lon: [114.8, 115.7] },
  "36": { lat: [-6.8, -6.1], lon: [105.8, 106.7] },
  "34": { lat: [-8.0, -7.6], lon: [110.2, 110.6] },
  "31": { lat: [-6.4, -6.1], lon: [106.7, 107.0] },
  "14": { lat: [0.3, 1.8], lon: [101.0, 102.5] },
};

const DISASTER_TYPES: DisasterType[] = [
  "flood",
  "earthquake",
  "landslide",
  "fire",
  "tsunami",
  "volcanic_eruption",
  "drought",
  "storm",
];

const REPORT_STATUSES: MasterReportStatus[] = [
  "draft",
  "pending_verification",
  "active",
  "completed",
  "closed",
  "reopened",
];

const TICKET_STATUSES: TicketStatus[] = [
  "todo",
  "in_progress",
  "on_review",
  "revision",
  "done",
];

const TICKET_PRIORITIES: TicketPriority[] = [
  "low",
  "medium",
  "high",
  "critical",
];

// Title templates per disaster type (Indonesian)
const TITLE_TEMPLATES: Record<DisasterType, string[]> = {
  flood: [
    "Banjir di {district}",
    "Banjir Bandang {city}",
    "Genangan Air di {district}",
  ],
  earthquake: [
    "Gempa Bumi {city}",
    "Kerusakan Pasca Gempa di {district}",
    "Gempa Tektonik {city}",
  ],
  landslide: [
    "Longsor di {district}",
    "Tanah Longsor {city}",
    "Longsor Tebing di {district}",
  ],
  fire: [
    "Kebakaran di {district}",
    "Kebakaran Hutan {city}",
    "Kebakaran Permukiman {district}",
  ],
  tsunami: ["Tsunami {city}", "Gelombang Tsunami di {district}"],
  volcanic_eruption: [
    "Erupsi Gunung di {city}",
    "Hujan Abu Vulkanik {district}",
  ],
  drought: ["Kekeringan di {district}", "Krisis Air Bersih {city}"],
  storm: ["Angin Puting Beliung {city}", "Badai Tropis di {district}"],
};

const TICKET_TITLES = [
  "Survei Lokasi",
  "Pembersihan Puing",
  "Perbaikan Jalan",
  "Distribusi Bantuan",
  "Evakuasi Warga",
  "Pembangunan Shelter",
  "Perbaikan Jembatan",
  "Pengecekan Struktur",
  "Pemasangan Tenda",
  "Penyaluran Air Bersih",
  "Perbaikan Saluran Air",
  "Penguatan Tanggul",
  "Rehabilitasi Bangunan",
  "Penanaman Kembali",
  "Pemulihan Listrik",
];

const PROGRESS_NOTES = [
  "Pekerjaan berjalan sesuai rencana",
  "Cuaca mendukung, progres lancar",
  "Terkendala hujan deras, progres tertunda",
  "Material sudah tiba di lokasi",
  "Tim sudah di lapangan sejak pagi",
  "Koordinasi dengan warga setempat berjalan baik",
  "Perlu tambahan alat berat",
  "Progres sesuai target harian",
  "Kondisi lapangan cukup berat",
  "Penyelesaian tahap pertama",
];

const AUDIT_ACTIONS: AuditAction[] = [
  "create",
  "update",
  "status_change",
  "login",
  "approval",
];

// === Generator functions ===

function generateCoordinates(provinceId: string): {
  latitude: number;
  longitude: number;
} {
  const range = COORDINATE_RANGES[provinceId] || {
    lat: [-7.0, -6.5],
    lon: [106.5, 107.0],
  };
  const latitude = range.lat[0] + Math.random() * (range.lat[1] - range.lat[0]);
  const longitude =
    range.lon[0] + Math.random() * (range.lon[1] - range.lon[0]);
  return {
    latitude: Math.round(latitude * 10000) / 10000,
    longitude: Math.round(longitude * 10000) / 10000,
  };
}

function generateTitle(
  disasterType: DisasterType,
  city: string,
  district: string,
): string {
  const templates = TITLE_TEMPLATES[disasterType];
  const template = randomItem(templates);
  return template.replace("{city}", city).replace("{district}", district);
}

// === Data generators ===

const BASE_DATE = new Date("2024-06-15T00:00:00.000Z");

export function generateMasterReports(): MasterReport[] {
  const reports: MasterReport[] = [];
  const creators = [
    "user-superadmin-001",
    "user-mandor-001",
    "user-officer-001",
    "user-officer-002",
  ];

  // Distribute statuses: 2 draft, 3 pending, 5 active, 3 completed, 1 closed, 1 reopened
  const statusDistribution: MasterReportStatus[] = [
    "draft",
    "draft",
    "pending_verification",
    "pending_verification",
    "pending_verification",
    "active",
    "active",
    "active",
    "active",
    "active",
    "completed",
    "completed",
    "completed",
    "closed",
    "reopened",
  ];

  for (let i = 1; i <= 15; i++) {
    const province = PROVINCES[(i - 1) % PROVINCES.length];
    const cities = CITIES[province.id];
    const districts = DISTRICTS[province.id];
    const city = cities[(i - 1) % cities.length];
    const district = districts[(i - 1) % districts.length];
    const disasterType = DISASTER_TYPES[(i - 1) % DISASTER_TYPES.length];
    const status = statusDistribution[i - 1];
    const createdAt = randomTimestamp(BASE_DATE, 90);
    const coords = generateCoordinates(province.id);

    reports.push({
      id: padId(i, "report"),
      title: generateTitle(disasterType, city, district),
      disasterType,
      province: province.name,
      provinceId: province.id,
      city,
      district,
      village: i % 3 === 0 ? `Desa ${city} Timur` : undefined,
      address: `Jl. Raya ${district} No. ${randomInt(1, 100)}, ${city}`,
      coordinates: coords,
      operationRadius: randomInt(500, 5000),
      status,
      mainImage: "",
      supportingImages: [],
      description: `Laporan bencana ${disasterType} di wilayah ${district}, ${city}, ${province.name}. Diperlukan penanganan segera untuk membantu warga terdampak.`,
      createdBy: randomItem(creators),
      createdAt,
      updatedAt: timestampAfter(createdAt, 48),
    });
  }

  return reports;
}

export function generateTickets(reports: MasterReport[]): Ticket[] {
  const tickets: Ticket[] = [];
  const assignees = ["user-officer-001", "user-officer-002"];
  let ticketIndex = 1;

  // Pre-calculate ticket counts to ensure exactly 45 total
  // 15 reports × 3 tickets each = 45
  const ticketCounts = reports.map((_, i) => {
    if (i < 15) return 3; // exactly 3 per report
    return 0;
  });

  for (let ri = 0; ri < reports.length; ri++) {
    const report = reports[ri];
    const ticketCount = ticketCounts[ri];

    for (let j = 0; j < ticketCount && ticketIndex <= 45; j++) {
      const status = randomItem(TICKET_STATUSES);
      const progress =
        status === "done"
          ? 100
          : status === "on_review"
            ? randomInt(80, 95)
            : status === "in_progress"
              ? randomInt(20, 70)
              : status === "revision"
                ? randomInt(50, 80)
                : 0;
      const createdAt = timestampAfter(report.createdAt, 24);

      tickets.push({
        id: padId(ticketIndex, "ticket"),
        masterReportId: report.id,
        title: TICKET_TITLES[(ticketIndex - 1) % TICKET_TITLES.length],
        description: `Tugas ${TICKET_TITLES[(ticketIndex - 1) % TICKET_TITLES.length].toLowerCase()} untuk laporan ${report.title}. Harap selesaikan sesuai target waktu.`,
        assigneeId: assignees[(ticketIndex - 1) % assignees.length],
        status,
        priority: randomItem(TICKET_PRIORITIES),
        progress,
        estimatedCost:
          ticketIndex % 3 === 0 ? randomInt(5, 50) * 1000000 : undefined,
        dueDate:
          ticketIndex % 2 === 0 ? timestampAfter(createdAt, 168) : undefined,
        createdBy: "user-mandor-001",
        createdAt,
        updatedAt: timestampAfter(createdAt, 72),
      });

      ticketIndex++;
    }
  }

  return tickets;
}

export function generateTicketProgress(tickets: Ticket[]): TicketProgress[] {
  const progressEntries: TicketProgress[] = [];
  let progressIndex = 1;

  for (const ticket of tickets) {
    // Exactly 2 progress entries per ticket = 45 × 2 = 90
    const entryCount = 2;

    for (let j = 0; j < entryCount && progressIndex <= 90; j++) {
      const createdAt = timestampAfter(ticket.createdAt, 48 * (j + 1));
      // Find the report for this ticket to get coordinates
      const progressValue = Math.min(100, randomInt(10, 40) * (j + 1));

      progressEntries.push({
        id: padId(progressIndex, "progress"),
        ticketId: ticket.id,
        progress: Math.min(progressValue, 100),
        notes: randomItem(PROGRESS_NOTES),
        photos: [],
        coordinates: {
          latitude: -6.9 + Math.random() * 0.1,
          longitude: 107.6 + Math.random() * 0.1,
        },
        gpsValid: progressIndex % 5 !== 0, // 80% valid GPS
        createdBy: ticket.assigneeId,
        createdAt,
      });

      progressIndex++;
    }
  }

  return progressEntries;
}

export function generateAuditLogs(
  reports: MasterReport[],
  tickets: Ticket[],
): AuditLogEntry[] {
  const logs: AuditLogEntry[] = [];
  const users = MOCK_USERS;

  for (let i = 1; i <= 200; i++) {
    const action = randomItem(AUDIT_ACTIONS);
    const user = randomItem(users);
    const createdAt = randomTimestamp(BASE_DATE, 90);

    let entityType: AuditLogEntry["entityType"];
    let entityId: string;
    let entityName: string;
    let details: Record<string, unknown> = {};

    switch (action) {
      case "login":
        entityType = "user";
        entityId = user.id;
        entityName = user.name;
        details = {
          ip: `192.168.1.${randomInt(1, 254)}`,
          userAgent: "Mozilla/5.0",
        };
        break;
      case "create": {
        const isReport = i % 3 === 0;
        if (isReport) {
          const report = randomItem(reports);
          entityType = "master_report";
          entityId = report.id;
          entityName = report.title;
          details = {
            disasterType: report.disasterType,
            province: report.province,
          };
        } else {
          const ticket = randomItem(tickets);
          entityType = "ticket";
          entityId = ticket.id;
          entityName = ticket.title;
          details = {
            masterReportId: ticket.masterReportId,
            priority: ticket.priority,
          };
        }
        break;
      }
      case "update": {
        const ticket = randomItem(tickets);
        entityType = "ticket";
        entityId = ticket.id;
        entityName = ticket.title;
        details = {
          field: "progress",
          oldValue: randomInt(0, 50),
          newValue: randomInt(51, 100),
        };
        break;
      }
      case "status_change": {
        const report = randomItem(reports);
        entityType = "master_report";
        entityId = report.id;
        entityName = report.title;
        const fromStatus = randomItem(REPORT_STATUSES);
        details = { fromStatus, toStatus: randomItem(REPORT_STATUSES) };
        break;
      }
      case "approval": {
        const ticket = randomItem(tickets);
        entityType = "ticket";
        entityId = ticket.id;
        entityName = ticket.title;
        details = { decision: i % 2 === 0 ? "approved" : "revision_requested" };
        break;
      }
      default: {
        entityType = "user";
        entityId = user.id;
        entityName = user.name;
        details = {};
      }
    }

    logs.push({
      id: padId(i, "audit"),
      userId: user.id,
      userName: user.name,
      action,
      entityType,
      entityId,
      entityName,
      details,
      timestamp: createdAt,
    });
  }

  // Sort by timestamp descending (most recent first)
  logs.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  return logs;
}

// === Main seed data export ===

/**
 * Generate all seed data. Call this once to create consistent mock data.
 */
export function generateSeedData() {
  const reports = generateMasterReports();
  const tickets = generateTickets(reports);
  const progress = generateTicketProgress(tickets);
  const auditLogs = generateAuditLogs(reports, tickets);

  return {
    users: MOCK_USERS,
    masterReports: reports,
    tickets,
    ticketProgress: progress,
    auditLogs,
    notifications: generateMockNotifications(),
  };
}
