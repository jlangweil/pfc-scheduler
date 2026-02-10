"use client"

import { useMemo } from "react"
import { format, isSameDay, differenceInMinutes, startOfDay } from "date-fns"
import { Aircraft, Reservation } from "@/lib/types"

const HOUR_HEIGHT = 64
const DAY_START = 6
const DAY_END = 22
const TOTAL_HOURS = DAY_END - DAY_START

const statusStyles: Record<string, string> = {
  confirmed: "border-l-[3px]",
  pending:   "border-l-[3px] opacity-80",
  cancelled: "border-l-[3px] opacity-40 line-through",
}

const statusDot: Record<string, string> = {
  confirmed: "bg-green-500",
  pending:   "bg-yellow-400",
  cancelled: "bg-red-400",
}

export interface SlotClickPayload {
  date: Date
  hour: number
  aircraftId?: string
}

interface Props {
  days: Date[]
  reservations: Reservation[]
  aircraft: Aircraft[]
  selectedAircraft: string[]
  onSlotClick?: (payload: SlotClickPayload) => void
  onReservationClick?: (res: Reservation) => void
}

export default function WeeklyCalendar({
  days, reservations, aircraft, selectedAircraft,
  onSlotClick, onReservationClick,
}: Props) {
  const hours = Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => DAY_START + i)

  const filteredReservations = useMemo(
    () => reservations.filter(r => selectedAircraft.includes(r.aircraftId)),
    [reservations, selectedAircraft]
  )

  function getReservationsForDay(day: Date) {
    return filteredReservations.filter(r => isSameDay(r.startTime, day))
  }

  function getTopOffset(time: Date): number {
    const mins = differenceInMinutes(time, startOfDay(time)) - DAY_START * 60
    return Math.max(0, (mins / 60) * HOUR_HEIGHT)
  }

  function getHeight(start: Date, end: Date): number {
    return Math.max(22, (differenceInMinutes(end, start) / 60) * HOUR_HEIGHT)
  }

  function getAircraft(id: string) {
    return aircraft.find(a => a.id === id)
  }

  function layoutDay(dayReservations: Reservation[]) {
    const sorted = [...dayReservations].sort(
      (a, b) => a.startTime.getTime() - b.startTime.getTime()
    )
    const columns: Reservation[][] = []
    for (const res of sorted) {
      let placed = false
      for (const col of columns) {
        if (col[col.length - 1].endTime <= res.startTime) {
          col.push(res); placed = true; break
        }
      }
      if (!placed) columns.push([res])
    }
    return columns
  }

  function handleColumnClick(e: React.MouseEvent<HTMLDivElement>, day: Date) {
    // Don't fire if clicking a reservation block
    if ((e.target as HTMLElement).closest("[data-reservation]")) return
    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top
    const hour = Math.floor(y / HOUR_HEIGHT) + DAY_START
    onSlotClick?.({ date: day, hour })
  }

  const today = new Date()
  const isMobileView = days.length <= 3

  return (
    <div className="flex flex-col h-full">
      {/* Day headers */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-700 sticky top-0 bg-white dark:bg-zinc-900 z-10">
        <div className={`${isMobileView ? "w-10" : "w-14"} shrink-0`} />
        {days.map(day => (
          <div
            key={day.toISOString()}
            className={`flex-1 text-center py-2 border-l border-zinc-100 dark:border-zinc-800
              ${isSameDay(day, today) ? "bg-blue-50 dark:bg-blue-950/30" : ""}`}
          >
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              {format(day, "EEE")}
            </div>
            <div className={`font-bold mx-auto flex items-center justify-center rounded-full mt-0.5
              ${isMobileView ? "text-xl w-10 h-10" : "text-lg w-9 h-9"}
              ${isSameDay(day, today) ? "bg-blue-600 text-white" : "text-zinc-800 dark:text-zinc-200"}`}>
              {format(day, "d")}
            </div>
            {isMobileView && (
              <div className="text-[10px] text-zinc-400 mt-0.5">{format(day, "MMM")}</div>
            )}
          </div>
        ))}
      </div>

      {/* Scrollable time grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex" style={{ minWidth: 0 }}>
          {/* Time gutter */}
          <div className={`${isMobileView ? "w-10" : "w-14"} shrink-0 relative`}
            style={{ height: TOTAL_HOURS * HOUR_HEIGHT }}>
            {hours.slice(0, -1).map(hour => (
              <div key={hour}
                className={`absolute text-zinc-400 dark:text-zinc-500 font-medium text-right pr-1
                  ${isMobileView ? "text-[10px] right-1" : "text-xs right-2"}`}
                style={{ top: (hour - DAY_START) * HOUR_HEIGHT - 8 }}>
                {format(new Date(2024, 0, 1, hour), "ha")}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map(day => {
            const dayRes = getReservationsForDay(day)
            const columns = layoutDay(dayRes)
            const totalCols = columns.length || 1

            return (
              <div
                key={day.toISOString()}
                onClick={e => handleColumnClick(e, day)}
                className={`flex-1 relative border-l border-zinc-100 dark:border-zinc-800 min-w-0 cursor-cell
                  ${isSameDay(day, today) ? "bg-blue-50/30 dark:bg-blue-950/10" : ""}`}
                style={{ height: TOTAL_HOURS * HOUR_HEIGHT }}
              >
                {/* Hour lines */}
                {hours.map(hour => (
                  <div key={hour}
                    className="absolute w-full border-t border-zinc-100 dark:border-zinc-800"
                    style={{ top: (hour - DAY_START) * HOUR_HEIGHT }} />
                ))}
                {/* Half-hour dashed lines */}
                {hours.slice(0, -1).map(hour => (
                  <div key={`${hour}h`}
                    className="absolute w-full border-t border-dashed border-zinc-50 dark:border-zinc-800/60"
                    style={{ top: (hour - DAY_START) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }} />
                ))}

                {/* Reservation blocks */}
                {columns.map((col, colIndex) =>
                  col.map(res => {
                    const ac = getAircraft(res.aircraftId)
                    const top    = getTopOffset(res.startTime)
                    const height = getHeight(res.startTime, res.endTime)
                    const width  = `${100 / totalCols}%`
                    const left   = `${(colIndex / totalCols) * 100}%`

                    return (
                      <div
                        key={res.id}
                        data-reservation="true"
                        onClick={e => { e.stopPropagation(); onReservationClick?.(res) }}
                        className={`absolute rounded-md overflow-hidden cursor-pointer px-1.5 py-1
                          transition-all hover:shadow-md hover:z-20 hover:brightness-95
                          ${ac?.colorBg ?? "bg-zinc-100"} ${ac?.colorBorder ?? "border-zinc-400"}
                          ${statusStyles[res.status] ?? ""}`}
                        style={{ top, height, left, width: `calc(${width} - 2px)`, zIndex: 10 }}
                        title={`${res.pilotName} — ${res.purpose}`}
                      >
                        <div className="flex items-start gap-1 h-full">
                          <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${statusDot[res.status]}`} />
                          <div className="min-w-0 flex-1">
                            {height >= 28 && (
                              <div className={`font-semibold truncate leading-tight
                                ${isMobileView ? "text-[12px]" : "text-[11px]"}
                                ${ac?.colorAccent ?? "text-zinc-700"}`}>
                                {res.purpose}
                              </div>
                            )}
                            {height >= 46 && (
                              <div className="text-[10px] text-zinc-500 truncate leading-tight">
                                {res.pilotName}
                              </div>
                            )}
                            {height >= 64 && ac && (
                              <div className="text-[10px] text-zinc-400 truncate font-mono">
                                {ac.tailNumber}
                              </div>
                            )}
                            {height >= 80 && (
                              <div className="text-[10px] text-zinc-400 truncate">
                                {format(res.startTime, "h:mm")}–{format(res.endTime, "h:mma")}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
