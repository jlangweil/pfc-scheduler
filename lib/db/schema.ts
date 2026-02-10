import { pgTable, text, timestamp } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id:           text("id").primaryKey(),
  username:     text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name:         text("name").notNull(),
  email:        text("email").notNull(),
  role:         text("role").notNull().default("user"), // "admin" | "user"
})

export const reservations = pgTable("reservations", {
  id:          text("id").primaryKey(),
  aircraftId:  text("aircraft_id").notNull(),
  userId:      text("user_id").notNull(),
  pilotName:   text("pilot_name").notNull(),
  purpose:     text("purpose").notNull(),
  notes:       text("notes"),
  startTime:   timestamp("start_time", { withTimezone: true }).notNull(),
  endTime:     timestamp("end_time",   { withTimezone: true }).notNull(),
  status:      text("status").notNull(), // "confirmed" | "pending" | "cancelled"
})

export const maintenanceRecords = pgTable("maintenance_records", {
  id:            text("id").primaryKey(),
  aircraftId:    text("aircraft_id").notNull(),
  type:          text("type").notNull(),
  description:   text("description").notNull(),
  scheduledDate: timestamp("scheduled_date", { withTimezone: true }).notNull(),
  completedDate: timestamp("completed_date", { withTimezone: true }),
  status:        text("status").notNull(),
  mechanic:      text("mechanic"),
  notes:         text("notes"),
})
