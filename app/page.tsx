"use client"

import { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { format, startOfWeek, addDays, subDays } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ThemeToggleIcon } from "@/components/ThemeToggle"
import { Button } from "@/components/ui/button"
import WeeklyCalendar, { SlotClickPayload } from "@/components/WeeklyCalendar"
import AircraftLegend from "@/components/AircraftLegend"
import Sidebar from "@/components/Sidebar"
import BookingModal from "@/components/BookingModal"
import { aircraft } from "@/lib/mockData"
import { Reservation } from "@/lib/types"
import { useAuth } from "@/contexts/AuthContext"
import { useReservations } from "@/contexts/ReservationContext"
import { useIsMobile } from "@/hooks/useIsMobile"

type ViewMode = "1day" | "3day" | "7day"

export default function CalendarPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { reservations } = useReservations()
  const isMobile = useIsMobile(640)

  const [view, setView]               = useState<ViewMode>("1day")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedAircraft, setSelectedAircraft] = useState<string[]>(aircraft.map(a => a.id))

  // Booking modal state
  const [bookingOpen, setBookingOpen] = useState(false)
  const [slotDate,    setSlotDate]    = useState<Date | undefined>()
  const [slotHour,    setSlotHour]    = useState<number | undefined>()
  const [slotAcId,    setSlotAcId]    = useState<string | undefined>()
  const [editRes,     setEditRes]     = useState<Reservation | undefined>()

  const handleToggleAircraft = useCallback((id: string) => {
    setSelectedAircraft(prev =>
      prev.includes(id)
        ? prev.length === 1 ? prev : prev.filter(x => x !== id)
        : [...prev, id]
    )
  }, [])

  // Auth guard
  useEffect(() => {
    if (!user) router.push("/login")
  }, [user, router])
  if (!user) return null

  // Compute visible days based on view mode
  const weekStart   = startOfWeek(currentDate, { weekStartsOn: 0 })
  const visibleDays =
    view === "1day" ? [currentDate] :
    view === "3day" ? [subDays(currentDate, 1), currentDate, addDays(currentDate, 1)] :
    Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const stepDays = view === "1day" ? 1 : view === "3day" ? 3 : 7
  function navigatePrev() { setCurrentDate(d => subDays(d, stepDays)) }
  function navigateNext() { setCurrentDate(d => addDays(d, stepDays)) }

  function handleSlotClick({ date, hour }: SlotClickPayload) {
    setSlotDate(date); setSlotHour(hour); setSlotAcId(undefined)
    setEditRes(undefined); setBookingOpen(true)
  }

  function handleReservationClick(res: Reservation) {
    setEditRes(res); setSlotDate(undefined); setSlotHour(undefined)
    setBookingOpen(true)
  }

  function openNewBooking() {
    setSlotDate(undefined); setSlotHour(undefined); setSlotAcId(undefined)
    setEditRes(undefined); setBookingOpen(true)
  }

  const periodLabel =
    view === "1day" ? format(currentDate, "EEE, MMM d, yyyy") :
    view === "3day" ? `${format(subDays(currentDate, 1), "MMM d")} – ${format(addDays(currentDate, 1), "MMM d, yyyy")}` :
    `${format(weekStart, "MMM d")} – ${format(addDays(weekStart, 6), "MMM d, yyyy")}`

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar onNewBooking={openNewBooking} />

      <div className="flex-1 flex flex-col min-w-0 pb-16 sm:pb-0">
        {/* ── Top toolbar ─────────────────────────────── */}
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20 shadow-sm">
          <div className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
            {/* Nav controls */}
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}
                className="text-xs h-8 px-2.5 hidden sm:flex">
                Today
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={navigatePrev}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={navigateNext}>
                <ChevronRight className="w-5 h-5" />
              </Button>
              <h2 className="text-sm sm:text-base font-semibold text-zinc-800 dark:text-zinc-200 pl-1 whitespace-nowrap">
                {periodLabel}
              </h2>
            </div>

            {/* Right: theme toggle */}
            <ThemeToggleIcon />
          </div>

          {/* Aircraft filter row */}
          <div className="px-3 sm:px-5 pb-2">
            <AircraftLegend
              aircraft={aircraft}
              selected={selectedAircraft}
              onToggle={handleToggleAircraft}
            />
          </div>
        </header>

        {/* ── View selector ─────────────────────────────── */}
        <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-3 sm:px-5 py-3 flex items-center gap-2">
          {([
            { value: "1day", label: "1 Day"  },
            { value: "3day", label: "3 Day"  },
            { value: "7day", label: "7 Day"  },
          ] as const).map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setView(value)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                view === value
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Calendar ─────────────────────────────────── */}
        <main className="flex-1 px-2 sm:px-5 py-3 overflow-hidden">
          <div
            className="bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col"
            style={{ minHeight: isMobile ? 480 : 560 }}
          >
            <WeeklyCalendar
              days={visibleDays}
              reservations={reservations}
              aircraft={aircraft}
              selectedAircraft={selectedAircraft}
              onSlotClick={handleSlotClick}
              onReservationClick={handleReservationClick}
            />
          </div>
        </main>

        {/* ── Legend footer ──────────────────────────────── */}
        <footer className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 px-3 sm:px-5 py-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Aircraft</span>
            {aircraft.map(ac => (
              <div key={ac.id} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-sm ${ac.colorBg} border ${ac.colorBorder}`} />
                <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">{ac.tailNumber}</span>
                <span className="text-xs text-zinc-400 hidden sm:inline">{ac.model}</span>
              </div>
            ))}
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide ml-2 hidden sm:inline">Status</span>
            {[
              { label: "Confirmed", color: "bg-green-500" },
              { label: "Pending",   color: "bg-yellow-400" },
              { label: "Cancelled", color: "bg-red-400" },
            ].map(s => (
              <div key={s.label} className="items-center gap-1.5 hidden sm:flex">
                <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                <span className="text-xs text-zinc-500">{s.label}</span>
              </div>
            ))}
            <span className="text-[10px] text-zinc-400 hidden sm:inline ml-auto italic">
              Click any time slot to book · Click a reservation to edit
            </span>
          </div>
        </footer>
      </div>

      {/* Booking modal */}
      <BookingModal
        open={bookingOpen}
        onClose={() => { setBookingOpen(false); setEditRes(undefined) }}
        initialDate={slotDate}
        initialStartHour={slotHour}
        initialAircraftId={slotAcId}
        existingReservation={editRes}
      />
    </div>
  )
}
