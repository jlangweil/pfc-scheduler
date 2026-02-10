"use client"

import { useState, useEffect, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { format, isPast, isToday } from "date-fns"
import { Wrench, Plus, CheckCircle2, Clock, AlertTriangle, XCircle, Trash2, Plane } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useReservations } from "@/contexts/ReservationContext"
import { aircraft } from "@/lib/mockData"
import { MaintenanceRecord } from "@/lib/types"
import Sidebar from "@/components/Sidebar"
import BookingModal from "@/components/BookingModal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const typeLabels: Record<string, string> = {
  "100hr":       "100-Hour",
  "annual":      "Annual",
  "oil_change":  "Oil Change",
  "ad_compliance": "AD Compliance",
  "unscheduled": "Unscheduled",
  "other":       "Other",
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  scheduled:   { icon: Clock,          color: "text-blue-700",   bg: "bg-blue-50 border-blue-200"   },
  in_progress: { icon: Wrench,         color: "text-amber-700",  bg: "bg-amber-50 border-amber-200"  },
  completed:   { icon: CheckCircle2,   color: "text-green-700",  bg: "bg-green-50 border-green-200"  },
  overdue:     { icon: AlertTriangle,  color: "text-red-700",    bg: "bg-red-50 border-red-200"      },
}

export default function MaintenancePage() {
  const { user } = useAuth()
  const router = useRouter()
  const { maintenance, addMaintenance, updateMaintenance, deleteMaintenance } = useReservations()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<MaintenanceRecord | null>(null)
  const [filterAc, setFilterAc] = useState("all")

  // Auth guard
  useEffect(() => {
    if (!user) router.push("/login")
  }, [user, router])
  if (!user) return null

  // Form state
  const [fAircraftId, setFAircraftId]   = useState("ac1")
  const [fType,       setFType]         = useState<MaintenanceRecord["type"]>("100hr")
  const [fDesc,       setFDesc]         = useState("")
  const [fScheduled,  setFScheduled]    = useState("")
  const [fCompleted,  setFCompleted]    = useState("")
  const [fStatus,     setFStatus]       = useState<MaintenanceRecord["status"]>("scheduled")
  const [fMechanic,   setFMechanic]     = useState("")
  const [fNotes,      setFNotes]        = useState("")

  function openNew() {
    setEditing(null)
    setFAircraftId("ac1"); setFType("100hr"); setFDesc(""); setFScheduled("")
    setFCompleted(""); setFStatus("scheduled"); setFMechanic(""); setFNotes("")
    setFormOpen(true)
  }

  function openEdit(m: MaintenanceRecord) {
    setEditing(m)
    setFAircraftId(m.aircraftId)
    setFType(m.type)
    setFDesc(m.description)
    setFScheduled(format(m.scheduledDate, "yyyy-MM-dd"))
    setFCompleted(m.completedDate ? format(m.completedDate, "yyyy-MM-dd") : "")
    setFStatus(m.status)
    setFMechanic(m.mechanic ?? "")
    setFNotes(m.notes ?? "")
    setFormOpen(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const payload = {
      aircraftId:    fAircraftId,
      type:          fType,
      description:   fDesc,
      scheduledDate: new Date(fScheduled),
      completedDate: fCompleted ? new Date(fCompleted) : undefined,
      status:        fStatus,
      mechanic:      fMechanic || undefined,
      notes:         fNotes || undefined,
    }
    if (editing) updateMaintenance(editing.id, payload)
    else addMaintenance(payload)
    setFormOpen(false)
  }

  const filtered = maintenance
    .filter(m => filterAc === "all" || m.aircraftId === filterAc)
    .sort((a, b) => a.scheduledDate.getTime() - b.scheduledDate.getTime())

  const getAc = (id: string) => aircraft.find(a => a.id === id)

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar onNewBooking={() => setBookingOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 pb-16 sm:pb-0">
        {/* Header */}
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <Wrench className="w-5 h-5 text-zinc-500" />
            <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Maintenance</h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Aircraft filter */}
            <Select value={filterAc} onValueChange={setFilterAc}>
              <SelectTrigger className="h-8 text-xs w-36">
                <SelectValue placeholder="All aircraft" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Aircraft</SelectItem>
                {aircraft.map(ac => (
                  <SelectItem key={ac.id} value={ac.id}>
                    <span className="font-mono">{ac.tailNumber}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" onClick={openNew} className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 h-8">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Record</span>
            </Button>
          </div>
        </header>

        {/* Aircraft summary row */}
        <div className="px-4 sm:px-6 py-3 flex flex-wrap gap-3">
          {aircraft.map(ac => {
            const acRecords = maintenance.filter(m => m.aircraftId === ac.id)
            const hasOverdue = acRecords.some(m => m.status === "overdue")
            const nextScheduled = acRecords.filter(m => m.status === "scheduled")
              .sort((a, b) => a.scheduledDate.getTime() - b.scheduledDate.getTime())[0]
            return (
              <button
                key={ac.id}
                onClick={() => setFilterAc(filterAc === ac.id ? "all" : ac.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all
                  ${filterAc === ac.id
                    ? `${ac.colorBg} ${ac.colorBorder} shadow-sm`
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:shadow-sm"}`}
              >
                <div className="flex flex-col items-start">
                  <span className={`font-mono font-bold text-sm ${filterAc === ac.id ? ac.colorAccent : "text-zinc-800 dark:text-zinc-200"}`}>
                    {ac.tailNumber}
                  </span>
                  <span className="text-xs text-zinc-500">{ac.model}</span>
                </div>
                {hasOverdue && <AlertTriangle className="w-4 h-4 text-red-500 ml-1" />}
                {!hasOverdue && nextScheduled && (
                  <span className="text-xs text-zinc-400 ml-1">
                    {format(nextScheduled.scheduledDate, "MMM d")}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Records list */}
        <main className="flex-1 px-4 sm:px-6 pb-6">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-zinc-400">
              <Wrench className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No maintenance records found.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(m => {
                const ac = getAc(m.aircraftId)
                const cfg = statusConfig[m.status] ?? statusConfig.scheduled
                const StatusIcon = cfg.icon
                const isUpcoming = !isPast(m.scheduledDate) || isToday(m.scheduledDate)

                return (
                  <div
                    key={m.id}
                    onClick={() => openEdit(m)}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer
                      hover:shadow-md transition-all ${cfg.bg}`}
                  >
                    <div className="mt-0.5">
                      <StatusIcon className={`w-5 h-5 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full ${ac?.colorBg} ${ac?.colorAccent}`}>
                          {ac?.tailNumber}
                        </span>
                        <span className="text-xs font-medium text-zinc-600 bg-zinc-100 dark:bg-zinc-700 px-2 py-0.5 rounded-full">
                          {typeLabels[m.type] ?? m.type}
                        </span>
                        <span className={`text-xs font-semibold capitalize ${cfg.color}`}>
                          {m.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                        {m.description}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1 text-xs text-zinc-500">
                        <span>
                          <span className="font-medium">Scheduled:</span>{" "}
                          {format(m.scheduledDate, "MMM d, yyyy")}
                          {isPast(m.scheduledDate) && m.status !== "completed" && (
                            <span className="text-red-500 ml-1">(overdue)</span>
                          )}
                        </span>
                        {m.completedDate && (
                          <span>
                            <span className="font-medium">Completed:</span>{" "}
                            {format(m.completedDate, "MMM d, yyyy")}
                          </span>
                        )}
                        {m.mechanic && (
                          <span>
                            <span className="font-medium">Mechanic:</span> {m.mechanic}
                          </span>
                        )}
                      </div>
                      {m.notes && (
                        <p className="text-xs text-zinc-500 mt-1 italic">{m.notes}</p>
                      )}
                    </div>
                    <Trash2
                      className="w-4 h-4 text-zinc-300 hover:text-red-500 transition-colors shrink-0 mt-0.5"
                      onClick={e => { e.stopPropagation(); deleteMaintenance(m.id) }}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Maintenance form */}
      <Dialog open={formOpen} onOpenChange={v => !v && setFormOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-zinc-500" />
              {editing ? "Edit Maintenance Record" : "Add Maintenance Record"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3 mt-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Aircraft</Label>
                <Select value={fAircraftId} onValueChange={setFAircraftId}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {aircraft.map(ac => (
                      <SelectItem key={ac.id} value={ac.id}>
                        <span className="font-mono">{ac.tailNumber}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={fType} onValueChange={v => setFType(v as MaintenanceRecord["type"])}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeLabels).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input value={fDesc} onChange={e => setFDesc(e.target.value)} placeholder="e.g. 100-Hour Inspection" className="h-9" required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Scheduled Date</Label>
                <Input type="date" value={fScheduled} onChange={e => setFScheduled(e.target.value)} className="h-9" required />
              </div>
              <div className="space-y-1.5">
                <Label>Completed Date</Label>
                <Input type="date" value={fCompleted} onChange={e => setFCompleted(e.target.value)} className="h-9" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={fStatus} onValueChange={v => setFStatus(v as MaintenanceRecord["status"])}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Mechanic / Shop</Label>
                <Input value={fMechanic} onChange={e => setFMechanic(e.target.value)} placeholder="Optional" className="h-9" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea value={fNotes} onChange={e => setFNotes(e.target.value)} placeholder="Optional notes…" rows={2} className="resize-none text-sm" />
            </div>

            <DialogFooter className="pt-1">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                {editing ? "Save" : "Add Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </div>
  )
}
