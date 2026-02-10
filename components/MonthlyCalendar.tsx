"use client"

import { useMemo } from "react"
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
} from "date-fns"
import { Aircraft, Reservation } from "@/lib/types"

const statusDot: Record<string, string> = {
  confirmed: "bg-green-500",
  pending:   "bg-yellow-400",
  cancelled: "bg-red-400",
}

interface Props {
  currentMonth: Date
  reservations: Reservation[]
  aircraft: Aircraft[]
  selectedAircraft: string[]
  onDayClick?: (day: Date) => void
  onReservationClick?: (res: Reservation) => void
}

export default function MonthlyCalendar({
  currentMonth,
  reservations,
  aircraft,
  selectedAircraft,
  onDayClick,
  onReservationClick,
}: Props) {
  const today = new Date()

  const calDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 })
    const days: Date[] = []
    let d = start
    while (d <= end) {
      days.push(d)
      d = addDays(d, 1)
    }
    return days
  }, [currentMonth])

  const filtered = useMemo(
    () => reservations.filter(r => selectedAircraft.includes(r.aircraftId)),
    [reservations, selectedAircraft]
  )

  function getDayReservations(day: Date) {
    return filtered.filter(r => isSameDay(r.startTime, day))
  }

  function getAircraft(id: string) {
    return aircraft.find(a => a.id === id)
  }

  const weeks: Date[][] = []
  for (let i = 0; i < calDays.length; i += 7) {
    weeks.push(calDays.slice(i, i + 7))
  }

  return (
    <div className="flex flex-col h-full">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-700">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
          <div
            key={d}
            className="text-center py-2.5 border-r border-zinc-100 dark:border-zinc-800 last:border-r-0"
          >
            {/* Full name on md+, single letter on mobile */}
            <span className="hidden sm:inline text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              {d}
            </span>
            <span className="sm:hidden text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase">
              {d[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid" style={{ gridTemplateRows: `repeat(${weeks.length}, 1fr)` }}>
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7" style={{ minHeight: 80 }}>
            {week.map(day => {
              const dayRes = getDayReservations(day)
              const isToday = isSameDay(day, today)
              const isCurrentMonth = isSameMonth(day, currentMonth)
              const MAX_PILLS = 3   // desktop
              const MAX_DOTS = 4    // mobile dot view

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => onDayClick?.(day)}
                  className={`
                    border-r border-b border-zinc-100 dark:border-zinc-800 last:border-r-0
                    p-1 sm:p-1.5 cursor-pointer transition-colors
                    ${isCurrentMonth
                      ? "bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 active:bg-zinc-100"
                      : "bg-zinc-50/70 dark:bg-zinc-900/40"}
                  `}
                >
                  {/* Day number */}
                  <div className="flex items-start justify-between mb-1">
                    <span
                      className={`
                        font-bold flex items-center justify-center rounded-full
                        text-sm w-7 h-7 sm:text-sm sm:w-7 sm:h-7
                        ${isToday
                          ? "bg-blue-600 text-white"
                          : isCurrentMonth
                            ? "text-zinc-800 dark:text-zinc-200"
                            : "text-zinc-400 dark:text-zinc-600"}
                      `}
                    >
                      {format(day, "d")}
                    </span>
                    {/* Count badge — only on mobile when there are reservations */}
                    {dayRes.length > 0 && (
                      <span className={`
                        text-[10px] font-semibold rounded-full px-1.5 py-0.5 leading-none
                        sm:hidden
                        ${isCurrentMonth
                          ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                          : "text-zinc-400"}
                      `}>
                        {dayRes.length}
                      </span>
                    )}
                  </div>

                  {/* MOBILE: colored dots (one per aircraft) */}
                  <div className="flex flex-wrap gap-1 sm:hidden px-0.5">
                    {dayRes.slice(0, MAX_DOTS).map(res => {
                      const ac = getAircraft(res.aircraftId)
                      return (
                        <span
                          key={res.id}
                          className={`w-2 h-2 rounded-full shrink-0 ${statusDot[res.status] ?? "bg-zinc-400"}
                            ${res.status === "cancelled" ? "opacity-30" : ""}`}
                          title={`${res.purpose} (${ac?.tailNumber})`}
                        />
                      )
                    })}
                    {dayRes.length > MAX_DOTS && (
                      <span className="text-[9px] text-zinc-400 font-bold leading-none self-center">
                        +{dayRes.length - MAX_DOTS}
                      </span>
                    )}
                  </div>

                  {/* DESKTOP: text pills */}
                  <div className="hidden sm:flex flex-col gap-0.5">
                    {dayRes.slice(0, MAX_PILLS).map(res => {
                      const ac = getAircraft(res.aircraftId)
                      const dotColor = statusDot[res.status] ?? "bg-zinc-400"
                      return (
                        <div
                          key={res.id}
                          onClick={e => { e.stopPropagation(); onReservationClick?.(res) }}
                          className={`
                            flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-medium cursor-pointer
                            hover:brightness-95 transition-colors
                            ${res.status === "cancelled" ? "opacity-40 line-through" : ""}
                            ${ac?.colorBg ?? "bg-zinc-100"} ${ac?.colorAccent ?? "text-zinc-700"} truncate
                          `}
                          title={`${res.pilotName} — ${res.purpose} (${ac?.tailNumber})`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                          <span className="truncate">
                            {res.purpose.length > 16 ? res.purpose.slice(0, 15) + "…" : res.purpose}
                          </span>
                        </div>
                      )
                    })}
                    {dayRes.length > MAX_PILLS && (
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 pl-1 font-medium">
                        +{dayRes.length - MAX_PILLS} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
