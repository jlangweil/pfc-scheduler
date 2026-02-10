export interface User {
  id: string
  username: string
  name: string
  email: string
  role: "admin" | "user"
}

export interface Aircraft {
  id: string
  tailNumber: string
  model: string
  capacity: number
  colorBorder: string   // Tailwind border class  — distinguishes planes on calendar
  colorBg: string       // Tailwind bg class for blocks
  colorAccent: string   // Tailwind text/dot class
}

export interface Reservation {
  id: string
  aircraftId: string
  userId: string        // owner of this booking
  pilotName: string     // display name
  purpose: string
  notes?: string
  startTime: Date
  endTime: Date
  status: "confirmed" | "pending" | "cancelled"
}

export interface MaintenanceRecord {
  id: string
  aircraftId: string
  type: "100hr" | "annual" | "oil_change" | "ad_compliance" | "unscheduled" | "other"
  description: string
  scheduledDate: Date
  completedDate?: Date
  status: "scheduled" | "in_progress" | "completed" | "overdue"
  mechanic?: string
  notes?: string
}
