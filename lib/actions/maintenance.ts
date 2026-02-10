"use server"

import { db } from "@/lib/db"
import { maintenanceRecords } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { MaintenanceRecord } from "@/lib/types"
import { nanoid } from "@/lib/utils"

export async function getMaintenance(): Promise<MaintenanceRecord[]> {
  const rows = await db.select().from(maintenanceRecords).orderBy(maintenanceRecords.scheduledDate)
  return rows.map(r => ({
    id:            r.id,
    aircraftId:    r.aircraftId,
    type:          r.type as MaintenanceRecord["type"],
    description:   r.description,
    scheduledDate: new Date(r.scheduledDate),
    completedDate: r.completedDate ? new Date(r.completedDate) : undefined,
    status:        r.status as MaintenanceRecord["status"],
    mechanic:      r.mechanic ?? undefined,
    notes:         r.notes ?? undefined,
  }))
}

export async function createMaintenance(data: Omit<MaintenanceRecord, "id">): Promise<MaintenanceRecord> {
  const id = nanoid()
  await db.insert(maintenanceRecords).values({
    id,
    aircraftId:    data.aircraftId,
    type:          data.type,
    description:   data.description,
    scheduledDate: data.scheduledDate,
    completedDate: data.completedDate ?? null,
    status:        data.status,
    mechanic:      data.mechanic ?? null,
    notes:         data.notes ?? null,
  })
  return { ...data, id }
}

export async function updateMaintenance(id: string, updates: Partial<MaintenanceRecord>): Promise<void> {
  const values: Record<string, unknown> = {}
  if (updates.aircraftId    !== undefined) values.aircraftId    = updates.aircraftId
  if (updates.type          !== undefined) values.type          = updates.type
  if (updates.description   !== undefined) values.description   = updates.description
  if (updates.scheduledDate !== undefined) values.scheduledDate = updates.scheduledDate
  if (updates.completedDate !== undefined) values.completedDate = updates.completedDate ?? null
  if (updates.status        !== undefined) values.status        = updates.status
  if (updates.mechanic      !== undefined) values.mechanic      = updates.mechanic ?? null
  if (updates.notes         !== undefined) values.notes         = updates.notes ?? null
  await db.update(maintenanceRecords).set(values).where(eq(maintenanceRecords.id, id))
}

export async function deleteMaintenance(id: string): Promise<void> {
  await db.delete(maintenanceRecords).where(eq(maintenanceRecords.id, id))
}
