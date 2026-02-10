import { Aircraft, Reservation, MaintenanceRecord } from "./types"
import { addDays, setHours, setMinutes, startOfWeek, subDays, subMonths } from "date-fns"

// ── Aircraft ──────────────────────────────────────────────────────────────────
export const aircraft: Aircraft[] = [
  {
    id: "ac1",
    tailNumber: "N6189Q",
    model: "Cessna 172S",
    capacity: 4,
    colorBorder: "border-sky-400",
    colorBg: "bg-sky-50",
    colorAccent: "text-sky-700",
  },
  {
    id: "ac2",
    tailNumber: "N21200",
    model: "Cessna 182T",
    capacity: 4,
    colorBorder: "border-emerald-400",
    colorBg: "bg-emerald-50",
    colorAccent: "text-emerald-700",
  },
  {
    id: "ac3",
    tailNumber: "N8050J",
    model: "Cessna 182T",
    capacity: 4,
    colorBorder: "border-violet-400",
    colorBg: "bg-violet-50",
    colorAccent: "text-violet-700",
  },
  {
    id: "ac4",
    tailNumber: "N949KC",
    model: "Diamond DA40",
    capacity: 4,
    colorBorder: "border-amber-400",
    colorBg: "bg-amber-50",
    colorAccent: "text-amber-700",
  },
]

// ── Mock users ────────────────────────────────────────────────────────────────
// "demo" is the logged-in user; others are fellow club members
export const DEMO_USER_ID = "u1"
export const mockUsers: Record<string, string> = {
  u1: "Alex Johnson",
  u2: "Sarah Mitchell",
  u3: "Michael Torres",
  u4: "Emily Chen",
  u5: "David Kim",
  u6: "Rachel Green",
}

// ── Helper ────────────────────────────────────────────────────────────────────
const today = new Date()
const weekStart = startOfWeek(today, { weekStartsOn: 0 })

function t(dayOffset: number, hour: number, minute = 0): Date {
  return setMinutes(setHours(addDays(weekStart, dayOffset), hour), minute)
}

// ── Reservations ──────────────────────────────────────────────────────────────
export const initialReservations: Reservation[] = [
  // Sunday
  { id: "r1",  aircraftId: "ac1", userId: "u1", pilotName: "Alex Johnson",    purpose: "Morning Practice",       startTime: t(0,  9),  endTime: t(0, 11), status: "confirmed" },
  { id: "r2",  aircraftId: "ac3", userId: "u3", pilotName: "Michael Torres",  purpose: "Cross-Country to Tampa", startTime: t(0, 13),  endTime: t(0, 17), status: "confirmed" },
  // Monday
  { id: "r3",  aircraftId: "ac1", userId: "u2", pilotName: "Sarah Mitchell",  purpose: "IFR Practice",           startTime: t(1,  8),  endTime: t(1, 10), status: "confirmed" },
  { id: "r4",  aircraftId: "ac2", userId: "u1", pilotName: "Alex Johnson",    purpose: "Fly to Lakeland",        startTime: t(1,  9),  endTime: t(1, 13), status: "confirmed" },
  { id: "r5",  aircraftId: "ac4", userId: "u4", pilotName: "Emily Chen",      purpose: "Night Currency Flight",  startTime: t(1, 19),  endTime: t(1, 21), status: "pending"   },
  // Tuesday
  { id: "r6",  aircraftId: "ac2", userId: "u5", pilotName: "David Kim",       purpose: "Annual Checkride Prep",  startTime: t(2,  7),  endTime: t(2, 10), status: "confirmed" },
  { id: "r7",  aircraftId: "ac1", userId: "u3", pilotName: "Michael Torres",  purpose: "Weekend Trip Planning",  startTime: t(2, 11),  endTime: t(2, 14), status: "confirmed" },
  { id: "r8",  aircraftId: "ac3", userId: "u6", pilotName: "Rachel Green",    purpose: "Discovery Flight",       startTime: t(2,  9),  endTime: t(2, 11), status: "confirmed" },
  // Wednesday
  { id: "r9",  aircraftId: "ac4", userId: "u1", pilotName: "Alex Johnson",    purpose: "Gulf Coast Trip",        startTime: t(3,  8),  endTime: t(3, 12), status: "confirmed" },
  { id: "r10", aircraftId: "ac2", userId: "u2", pilotName: "Sarah Mitchell",  purpose: "Sunset Flight",          startTime: t(3, 18),  endTime: t(3, 20), status: "confirmed" },
  { id: "r11", aircraftId: "ac1", userId: "u4", pilotName: "Emily Chen",      purpose: "Mountain Flying",        startTime: t(3, 13),  endTime: t(3, 16), status: "pending"   },
  // Thursday
  { id: "r12", aircraftId: "ac3", userId: "u5", pilotName: "David Kim",       purpose: "Instrument Currency",    startTime: t(4, 10),  endTime: t(4, 12), status: "confirmed" },
  { id: "r13", aircraftId: "ac1", userId: "u1", pilotName: "Alex Johnson",    purpose: "Fly to Orlando",         startTime: t(4, 14),  endTime: t(4, 17), status: "confirmed" },
  { id: "r14", aircraftId: "ac4", userId: "u6", pilotName: "Rachel Green",    purpose: "New Student Intro",      startTime: t(4,  8),  endTime: t(4, 10), status: "cancelled" },
  // Friday
  { id: "r15", aircraftId: "ac2", userId: "u3", pilotName: "Michael Torres",  purpose: "Keys Fly-Out",           startTime: t(5, 15),  endTime: t(5, 18), status: "confirmed" },
  { id: "r16", aircraftId: "ac1", userId: "u2", pilotName: "Sarah Mitchell",  purpose: "Checkride Review",       startTime: t(5,  9),  endTime: t(5, 11), status: "confirmed" },
  { id: "r17", aircraftId: "ac4", userId: "u1", pilotName: "Alex Johnson",    purpose: "Weekend Fly-Out",        startTime: t(5, 12),  endTime: t(5, 16), status: "confirmed" },
  // Saturday
  { id: "r18", aircraftId: "ac3", userId: "u4", pilotName: "Emily Chen",      purpose: "Family Day Trip",        startTime: t(6,  8),  endTime: t(6, 14), status: "confirmed" },
  { id: "r19", aircraftId: "ac2", userId: "u6", pilotName: "Rachel Green",    purpose: "Night Approach Practice",startTime: t(6, 19),  endTime: t(6, 21), status: "pending"   },
  { id: "r20", aircraftId: "ac1", userId: "u5", pilotName: "David Kim",       purpose: "Mountain Route Practice",startTime: t(6, 10),  endTime: t(6, 13), status: "confirmed" },
]

// ── Maintenance Records ────────────────────────────────────────────────────────
export const initialMaintenance: MaintenanceRecord[] = [
  {
    id: "m1", aircraftId: "ac1",
    type: "annual",
    description: "Annual Inspection",
    scheduledDate: addDays(today, 14),
    status: "scheduled",
    mechanic: "Tom's Aviation Services",
    notes: "Transponder check required.",
  },
  {
    id: "m2", aircraftId: "ac1",
    type: "oil_change",
    description: "Oil & Filter Change",
    scheduledDate: addDays(today, 3),
    status: "scheduled",
    mechanic: "Tom's Aviation Services",
  },
  {
    id: "m3", aircraftId: "ac2",
    type: "100hr",
    description: "100-Hour Inspection",
    scheduledDate: subDays(today, 5),
    completedDate: subDays(today, 4),
    status: "completed",
    mechanic: "SunCoast MRO",
    notes: "Replaced left tire. All systems nominal.",
  },
  {
    id: "m4", aircraftId: "ac2",
    type: "ad_compliance",
    description: "AD 2023-14-08 Compliance — Fuel Selector",
    scheduledDate: addDays(today, 30),
    status: "scheduled",
    mechanic: "SunCoast MRO",
  },
  {
    id: "m5", aircraftId: "ac3",
    type: "unscheduled",
    description: "Avionics — G1000 Software Update",
    scheduledDate: subDays(today, 10),
    completedDate: subDays(today, 9),
    status: "completed",
    mechanic: "Garmin Authorized Service",
    notes: "Updated to v19.00. Calibration verified.",
  },
  {
    id: "m6", aircraftId: "ac3",
    type: "annual",
    description: "Annual Inspection",
    scheduledDate: addDays(today, 60),
    status: "scheduled",
    mechanic: "SunCoast MRO",
  },
  {
    id: "m7", aircraftId: "ac4",
    type: "100hr",
    description: "100-Hour Inspection",
    scheduledDate: subDays(today, 2),
    status: "overdue",
    mechanic: "Diamond Authorized Service",
    notes: "Parts on order. Do not fly until complete.",
  },
  {
    id: "m8", aircraftId: "ac4",
    type: "oil_change",
    description: "Oil & Filter Change",
    scheduledDate: addDays(today, 7),
    status: "scheduled",
    mechanic: "Diamond Authorized Service",
  },
]
