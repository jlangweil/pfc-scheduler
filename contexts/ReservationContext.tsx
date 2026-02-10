"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import { Reservation, MaintenanceRecord } from "@/lib/types"
import {
  getReservations, createReservation, updateReservation, deleteReservation,
} from "@/lib/actions/reservations"
import {
  getMaintenance, createMaintenance, updateMaintenance, deleteMaintenance,
} from "@/lib/actions/maintenance"

type MutationResult = { ok: boolean; error?: string }

interface ReservationContextValue {
  reservations: Reservation[]
  addReservation: (r: Omit<Reservation, "id">) => Promise<MutationResult>
  updateReservation: (id: string, updates: Partial<Reservation>) => Promise<MutationResult>
  deleteReservation: (id: string) => Promise<void>
  maintenance: MaintenanceRecord[]
  addMaintenance: (m: Omit<MaintenanceRecord, "id">) => Promise<void>
  updateMaintenance: (id: string, updates: Partial<MaintenanceRecord>) => Promise<void>
  deleteMaintenance: (id: string) => Promise<void>
  loading: boolean
}

const ReservationContext = createContext<ReservationContextValue | null>(null)

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [maintenance,  setMaintenance]  = useState<MaintenanceRecord[]>([])
  const [loading,      setLoading]      = useState(true)

  const refresh = useCallback(async () => {
    const [res, maint] = await Promise.all([getReservations(), getMaintenance()])
    setReservations(res)
    setMaintenance(maint)
  }, [])

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [refresh])

  async function addReservation(data: Omit<Reservation, "id">): Promise<MutationResult> {
    const result = await createReservation(data)
    if (!result.ok) return { ok: false, error: result.error }
    setReservations(prev => [...prev, result.data])
    return { ok: true }
  }

  async function handleUpdateReservation(id: string, updates: Partial<Reservation>): Promise<MutationResult> {
    const result = await updateReservation(id, updates)
    if (!result.ok) return { ok: false, error: result.error }
    setReservations(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
    return { ok: true }
  }

  async function handleDeleteReservation(id: string) {
    await deleteReservation(id)
    setReservations(prev => prev.filter(r => r.id !== id))
  }

  async function addMaintenance(data: Omit<MaintenanceRecord, "id">) {
    const created = await createMaintenance(data)
    setMaintenance(prev => [...prev, created])
  }

  async function handleUpdateMaintenance(id: string, updates: Partial<MaintenanceRecord>) {
    await updateMaintenance(id, updates)
    setMaintenance(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
  }

  async function handleDeleteMaintenance(id: string) {
    await deleteMaintenance(id)
    setMaintenance(prev => prev.filter(m => m.id !== id))
  }

  return (
    <ReservationContext.Provider value={{
      reservations,
      addReservation,
      updateReservation: handleUpdateReservation,
      deleteReservation: handleDeleteReservation,
      maintenance,
      addMaintenance,
      updateMaintenance: handleUpdateMaintenance,
      deleteMaintenance: handleDeleteMaintenance,
      loading,
    }}>
      {children}
    </ReservationContext.Provider>
  )
}

export function useReservations() {
  const ctx = useContext(ReservationContext)
  if (!ctx) throw new Error("useReservations must be used inside ReservationProvider")
  return ctx
}
