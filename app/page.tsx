"use client"

import { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  format, addWeeks, subWeeks, addMonths, subMonths,
  startOfWeek, addDays, subDays,
} from "date-fns"
import { ChevronLeft, ChevronRight, CalendarDays, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import WeeklyCalendar, { SlotClickPayload } from "@/components/WeeklyCalendar"
import MonthlyCalendar from "@/components/MonthlyCalendar"
import AircraftLegend from "@/components/AircraftLegend"
import StatsBar from "@/components/StatsBar"
import Sidebar from "@/components/Sidebar"
import BookingModal from "@/components/BookingModal"
import { aircraft } from "@/lib/mockData"
import { Reservation } from "@/lib/types"
import { useAuth } from "@/contexts/AuthContext"
import { useReservations } from "@/contexts/ReservationContext"
import { useIsMobile } from "@/hooks/useIsMobile"

type ViewMode = "week" | "month"

export default function CalendarPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { reservations } = useReservations()
  const isMobile = useIsMobile(640)

  const [view, setView]               = useState<ViewMode>("week")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedAircraft, setSelectedAircraft] = useState<string[]>(aircraft.map(a => a.id))

  // Booking modal state
  const [bookingOpen, setBookingOpen]   = useState(false)
  const [slotDate,    setSlotDate]      = useState<Date | undefined>()
  const [slotHour,    setSlotHour]      = useState<number | undefined>()
  const [slotAcId,    setSlotAcId]      = useState<string | undefined>()
  const [editRes,     setEditRes]       = useState<Reservation | undefined>()

  // Auth guard
  useEffect(() => {
    if (!user) router.push("/login")
  }, [user, router])
  if (!user) return null

  // Compute visible days
  const weekStart    = startOfWeek(currentDate, { weekStartsOn: 0 })
  const mobileDays   = [subDays(currentDate, 1), currentDate, addDays(currentDate, 1)]
  const desktopDays  = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const visibleDays  = isMobile ? mobileDays : desktopDays

  const handleToggleAircraft = useCallback((id: string) => {
    setSelectedAircraft(prev =>
      prev.includes(id)
        ? prev.length === 1 ? prev : prev.filter(x => x !== id)
        : [...prev, id]
    )
  }, [])

  function navigatePrev() {
    if (view === "month") { setCurrentDate(d => subMonths(d, 1)); return }
    setCurrentDate(d => isMobile ? subDays(d, 1) : subWeeks(d, 1))
  }
  function navigateNext() {
    if (view === "month") { setCurrentDate(d => addMonths(d, 1)); return }
    setCurrentDate(d => isMobile ? addDays(d, 1) : addWeeks(d, 1))
  }

  // Click on empty time slot
  function handleSlotClick({ date, hour }: SlotClickPayload) {
    setSlotDate(date); setSlotHour(hour); setSlotAcId(undefined)
    setEditRes(undefined)
    setBookingOpen(true)
  }

  // Click on existing reservation
  function handleReservationClick(res: Reservation) {
    setEditRes(res); setSlotDate(undefined); setSlotHour(undefined)
    setBookingOpen(true)
  }

  // Click on month day (opens new booking for that day at 9am)
  function handleDayClick(day: Date) {
    setSlotDate(day); setSlotHour(9); setSlotAcId(undefined)
    setEditRes(undefined)
    setBookingOpen(true)
  }

  function openNewBooking() {
    setSlotDate(undefined); setSlotHour(undefined); setSlotAcId(undefined)
    setEditRes(undefined)
    setBookingOpen(true)
  }

  const periodLabel = view === "month"
    ? format(currentDate, "MMMM yyyy")
    : isMobile
      ? format(currentDate, "EEE, MMM d")
      : `${format(weekStart, "MMM d")} – ${format(addDays(weekStart, 6), "MMM d, yyyy")}`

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

            {/* Right: view toggle */}
            <Tabs value={view} onValueChange={v => setView(v as ViewMode)}>
              <TabsList className="h-8">
                <TabsTrigger value="week" className="flex items-center gap-1.5 px-2.5 text-xs">
                  <CalendarDays className="w-3.5 h-3.5" />
                  Week
                </TabsTrigger>
                <TabsTrigger value="month" className="flex items-center gap-1.5 px-2.5 text-xs">
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Month
                </TabsTrigger>
              </TabsList>
            </Tabs>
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

        {/* ── Stats bar ────────────────────────────────── */}
        <div className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 px-3 sm:px-5 py-2.5">
          <StatsBar
            reservations={reservations}
            selectedAircraft={selectedAircraft}
            weekStart={weekStart}
          />
        </div>

        {/* ── Calendar ─────────────────────────────────── */}
        <main className="flex-1 px-2 sm:px-5 py-3 overflow-hidden">
          <div
            className="bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col"
            style={{ minHeight: isMobile ? 480 : 560 }}
          >
            {view === "week" ? (
              <WeeklyCalendar
                days={visibleDays}
                reservations={reservations}
                aircraft={aircraft}
                selectedAircraft={selectedAircraft}
                onSlotClick={handleSlotClick}
                onReservationClick={handleReservationClick}
              />
            ) : (
              <MonthlyCalendar
                currentMonth={currentDate}
                reservations={reservations}
                aircraft={aircraft}
                selectedAircraft={selectedAircraft}
                onDayClick={handleDayClick}
                onReservationClick={handleReservationClick}
              />
            )}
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
