"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { format, isFuture, isPast } from "date-fns"
import { User, CalendarDays, Plane, Trash2, Clock, CheckCircle2, XCircle } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useReservations } from "@/contexts/ReservationContext"
import { aircraft } from "@/lib/mockData"
import { Reservation } from "@/lib/types"
import Sidebar from "@/components/Sidebar"
import BookingModal from "@/components/BookingModal"

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  confirmed: { icon: CheckCircle2, color: "text-green-700",  bg: "bg-green-50 border-green-200",  label: "Confirmed" },
  pending:   { icon: Clock,        color: "text-amber-700",  bg: "bg-amber-50 border-amber-200",   label: "Pending"   },
  cancelled: { icon: XCircle,      color: "text-red-600",    bg: "bg-red-50 border-red-200",       label: "Cancelled" },
}

export default function MySchedulePage() {
  const { user } = useAuth()
  const router = useRouter()
  const { reservations, deleteReservation } = useReservations()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [editRes, setEditRes] = useState<Reservation | undefined>()
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming")

  useEffect(() => {
    if (!user) router.push("/login")
  }, [user, router])
  if (!user) return null

  const mine = reservations.filter(r => r.userId === user.id)
  const upcoming = mine.filter(r => isFuture(r.endTime) && r.status !== "cancelled")
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
  const past = mine.filter(r => isPast(r.endTime) || r.status === "cancelled")
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())

  const shown = tab === "upcoming" ? upcoming : past

  function getAc(id: string) { return aircraft.find(a => a.id === id) }

  function openEdit(res: Reservation) {
    setEditRes(res)
    setBookingOpen(true)
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar onNewBooking={() => { setEditRes(undefined); setBookingOpen(true) }} />

      <div className="flex-1 flex flex-col min-w-0 pb-16 sm:pb-0">
        {/* Header */}
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-zinc-500" />
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">My Schedule</h1>
              <p className="text-xs text-zinc-500">{user.name}</p>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="px-4 sm:px-6 py-4 flex gap-3 flex-wrap">
          {[
            { label: "Upcoming", value: upcoming.length, color: "text-blue-600" },
            { label: "Past",     value: past.filter(r => r.status !== "cancelled").length, color: "text-zinc-600" },
            { label: "Cancelled",value: mine.filter(r => r.status === "cancelled").length, color: "text-red-500" },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center px-5 py-3 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 shadow-sm min-w-[80px]">
              <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
              <span className="text-[11px] text-zinc-500 mt-0.5">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-6">
          <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
            {(["upcoming", "past"] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors
                  ${tab === t
                    ? "border-blue-600 text-blue-700 dark:text-blue-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-800"}`}
              >
                {t} ({(t === "upcoming" ? upcoming : past).length})
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <main className="flex-1 px-4 sm:px-6 py-4">
          {shown.length === 0 ? (
            <div className="text-center py-16 text-zinc-400">
              <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                {tab === "upcoming" ? "No upcoming reservations." : "No past reservations."}
              </p>
              {tab === "upcoming" && (
                <button
                  onClick={() => { setEditRes(undefined); setBookingOpen(true) }}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Book a flight now →
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {shown.map(res => {
                const ac = getAc(res.aircraftId)
                const cfg = statusConfig[res.status]
                const StatusIcon = cfg.icon
                return (
                  <div
                    key={res.id}
                    onClick={() => openEdit(res)}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer
                      hover:shadow-md transition-all ${cfg.bg}`}
                  >
                    <StatusIcon className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full ${ac?.colorBg} ${ac?.colorAccent}`}>
                          {ac?.tailNumber}
                        </span>
                        <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>
                        <span className="text-xs text-zinc-400">{ac?.model}</span>
                      </div>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                        {res.purpose}
                      </p>
                      <div className="flex flex-wrap gap-x-3 mt-1 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          {format(res.startTime, "EEE, MMM d, yyyy")}
                        </span>
                        <span>
                          {format(res.startTime, "h:mm a")} – {format(res.endTime, "h:mm a")}
                        </span>
                      </div>
                      {res.notes && (
                        <p className="text-xs text-zinc-400 mt-1 italic truncate">{res.notes}</p>
                      )}
                    </div>
                    <Trash2
                      className="w-4 h-4 text-zinc-300 hover:text-red-500 transition-colors shrink-0 mt-0.5"
                      onClick={e => { e.stopPropagation(); deleteReservation(res.id) }}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => { setBookingOpen(false); setEditRes(undefined) }}
        existingReservation={editRes}
      />
    </div>
  )
}
