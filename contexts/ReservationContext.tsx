"use client"

import { createContext, useContext, useState, ReactNode } from "react"
import { Reservation, MaintenanceRecord } from "@/lib/types"
import { initialReservations, initialMaintenance } from "@/lib/mockData"

interface ReservationContextValue {
  reservations: Reservation[]
  addReservation: (r: Omit<Reservation, "id">) => void
  updateReservation: (id: string, updates: Partial<Reservation>) => void
  deleteReservation: (id: string) => void
  maintenance: MaintenanceRecord[]
  addMaintenance: (m: Omit<MaintenanceRecord, "id">) => void
  updateMaintenance: (id: string, updates: Partial<MaintenanceRecord>) => void
  deleteMaintenance: (id: string) => void
}

const ReservationContext = createContext<ReservationContextValue | null>(null)

let idCounter = 100

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations)
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(initialMaintenance)

  function addReservation(r: Omit<Reservation, "id">) {
    setReservations(prev => [...prev, { ...r, id: `r${++idCounter}` }])
  }

  function updateReservation(id: string, updates: Partial<Reservation>) {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }

  function deleteReservation(id: string) {
    setReservations(prev => prev.filter(r => r.id !== id))
  }

  function addMaintenance(m: Omit<MaintenanceRecord, "id">) {
    setMaintenance(prev => [...prev, { ...m, id: `m${++idCounter}` }])
  }

  function updateMaintenance(id: string, updates: Partial<MaintenanceRecord>) {
    setMaintenance(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
  }

  function deleteMaintenance(id: string) {
    setMaintenance(prev => prev.filter(m => m.id !== id))
  }

  return (
    <ReservationContext.Provider value={{
      reservations, addReservation, updateReservation, deleteReservation,
      maintenance, addMaintenance, updateMaintenance, deleteMaintenance,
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
