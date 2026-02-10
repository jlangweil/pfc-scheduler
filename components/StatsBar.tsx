"use client"

import { Reservation } from "@/lib/types"
import { useMemo } from "react"
import { startOfWeek, endOfWeek, isWithinInterval } from "date-fns"

interface Props {
  reservations: Reservation[]
  selectedAircraft: string[]
  weekStart: Date
}

export default function StatsBar({ reservations, selectedAircraft, weekStart }: Props) {
  const stats = useMemo(() => {
    const weekInterval = {
      start: startOfWeek(weekStart, { weekStartsOn: 0 }),
      end: endOfWeek(weekStart, { weekStartsOn: 0 }),
    }

    const filtered = reservations.filter(r =>
      selectedAircraft.includes(r.aircraftId) &&
      isWithinInterval(r.startTime, weekInterval)
    )

    const confirmed = filtered.filter(r => r.status === "confirmed").length
    const pending = filtered.filter(r => r.status === "pending").length
    const cancelled = filtered.filter(r => r.status === "cancelled").length
    return { total: filtered.length, confirmed, pending, cancelled }
  }, [reservations, selectedAircraft, weekStart])

  const items = [
    { label: "This Week", value: stats.total,     color: "text-zinc-800 dark:text-zinc-100" },
    { label: "Confirmed", value: stats.confirmed, color: "text-green-600 dark:text-green-400" },
    { label: "Pending",   value: stats.pending,   color: "text-yellow-600 dark:text-yellow-400" },
    { label: "Cancelled", value: stats.cancelled, color: "text-red-500 dark:text-red-400" },
  ]

  return (
    <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
      {items.map(item => (
        <div
          key={item.label}
          className="flex flex-col items-center px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 shadow-sm shrink-0 min-w-[76px]"
        >
          <span className={`text-2xl font-bold leading-none ${item.color}`}>{item.value}</span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mt-1 whitespace-nowrap">{item.label}</span>
        </div>
      ))}
    </div>
  )
}
