"use server"

import { db } from "@/lib/db"
import { reservations } from "@/lib/db/schema"
import { and, eq, ne, lt, gt } from "drizzle-orm"
import { Reservation } from "@/lib/types"
import { nanoid } from "@/lib/utils"

type Result<T> = { ok: true; data: T } | { ok: false; error: string }

async function checkConflict(
  aircraftId: string,
  startTime: Date,
  endTime: Date,
  excludeId?: string,
): Promise<boolean> {
  const conditions = [
    eq(reservations.aircraftId, aircraftId),
    ne(reservations.status, "cancelled"),
    lt(reservations.startTime, endTime),
    gt(reservations.endTime, startTime),
  ]
  if (excludeId) conditions.push(ne(reservations.id, excludeId))
  const rows = await db.select({ id: reservations.id }).from(reservations).where(and(...conditions)).limit(1)
  return rows.length > 0
}

export async function getReservations(): Promise<Reservation[]> {
  const rows = await db.select().from(reservations).orderBy(reservations.startTime)
  return rows.map(r => ({
    id:         r.id,
    aircraftId: r.aircraftId,
    userId:     r.userId,
    pilotName:  r.pilotName,
    purpose:    r.purpose,
    notes:      r.notes ?? undefined,
    startTime:  new Date(r.startTime),
    endTime:    new Date(r.endTime),
    status:     r.status as Reservation["status"],
  }))
}

export async function createReservation(data: Omit<Reservation, "id">): Promise<Result<Reservation>> {
  const conflict = await checkConflict(data.aircraftId, data.startTime, data.endTime)
  if (conflict) return { ok: false, error: "conflict" }
  const id = nanoid()
  await db.insert(reservations).values({
    id,
    aircraftId: data.aircraftId,
    userId:     data.userId,
    pilotName:  data.pilotName,
    purpose:    data.purpose,
    notes:      data.notes ?? null,
    startTime:  data.startTime,
    endTime:    data.endTime,
    status:     data.status,
  })
  return { ok: true, data: { ...data, id } }
}

export async function updateReservation(id: string, updates: Partial<Reservation>): Promise<Result<void>> {
  if (updates.aircraftId !== undefined || updates.startTime !== undefined || updates.endTime !== undefined) {
    const [current] = await db.select().from(reservations).where(eq(reservations.id, id)).limit(1)
    const aircraftId = updates.aircraftId ?? current.aircraftId
    const startTime  = updates.startTime  ?? current.startTime
    const endTime    = updates.endTime    ?? current.endTime
    const conflict   = await checkConflict(aircraftId, new Date(startTime), new Date(endTime), id)
    if (conflict) return { ok: false, error: "conflict" }
  }
  const values: Record<string, unknown> = {}
  if (updates.aircraftId !== undefined) values.aircraftId = updates.aircraftId
  if (updates.userId     !== undefined) values.userId     = updates.userId
  if (updates.pilotName  !== undefined) values.pilotName  = updates.pilotName
  if (updates.purpose    !== undefined) values.purpose    = updates.purpose
  if (updates.notes      !== undefined) values.notes      = updates.notes ?? null
  if (updates.startTime  !== undefined) values.startTime  = updates.startTime
  if (updates.endTime    !== undefined) values.endTime    = updates.endTime
  if (updates.status     !== undefined) values.status     = updates.status
  await db.update(reservations).set(values).where(eq(reservations.id, id))
  return { ok: true, data: undefined }
}

export async function deleteReservation(id: string): Promise<void> {
  await db.delete(reservations).where(eq(reservations.id, id))
}
