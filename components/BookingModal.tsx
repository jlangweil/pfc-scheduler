"use client"

import { useState, useEffect, FormEvent } from "react"
import { format, setHours, setMinutes, addHours, parseISO, isAfter } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plane, Trash2 } from "lucide-react"
import { aircraft } from "@/lib/mockData"
import { Reservation } from "@/lib/types"
import { useAuth } from "@/contexts/AuthContext"
import { useReservations } from "@/contexts/ReservationContext"

interface Props {
  open: boolean
  onClose: () => void
  // Pre-fill when clicking a time slot
  initialDate?: Date
  initialStartHour?: number
  initialAircraftId?: string
  // When viewing/editing an existing reservation
  existingReservation?: Reservation
}

function toDatetimeLocal(d: Date): string {
  return format(d, "yyyy-MM-dd'T'HH:mm")
}

function fromDatetimeLocal(s: string): Date {
  return parseISO(s)
}

export default function BookingModal({
  open, onClose,
  initialDate, initialStartHour, initialAircraftId,
  existingReservation,
}: Props) {
  const { user } = useAuth()
  const { addReservation, updateReservation, deleteReservation } = useReservations()

  const isEdit = !!existingReservation

  // Build default start/end
  function makeDefault() {
    const base = initialDate ?? new Date()
    const startHour = initialStartHour ?? base.getHours()
    const start = setMinutes(setHours(base, startHour), 0)
    const end = addHours(start, 2)
    return { start, end }
  }

  const defaults = makeDefault()

  const [aircraftId, setAircraftId] = useState(
    existingReservation?.aircraftId ?? initialAircraftId ?? aircraft[0].id
  )
  const [startStr, setStartStr]   = useState(toDatetimeLocal(existingReservation?.startTime ?? defaults.start))
  const [endStr,   setEndStr]     = useState(toDatetimeLocal(existingReservation?.endTime   ?? defaults.end))
  const [purpose,  setPurpose]    = useState(existingReservation?.purpose  ?? "")
  const [notes,    setNotes]      = useState(existingReservation?.notes    ?? "")
  const [status,   setStatus]     = useState<Reservation["status"]>(existingReservation?.status ?? "confirmed")
  const [error,    setError]      = useState("")
  const [saving,   setSaving]     = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (!open) return
    if (existingReservation) {
      setAircraftId(existingReservation.aircraftId)
      setStartStr(toDatetimeLocal(existingReservation.startTime))
      setEndStr(toDatetimeLocal(existingReservation.endTime))
      setPurpose(existingReservation.purpose)
      setNotes(existingReservation.notes ?? "")
      setStatus(existingReservation.status)
    } else {
      const d = makeDefault()
      setAircraftId(initialAircraftId ?? aircraft[0].id)
      setStartStr(toDatetimeLocal(d.start))
      setEndStr(toDatetimeLocal(d.end))
      setPurpose("")
      setNotes("")
      setStatus("confirmed")
    }
    setError("")
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    const start = fromDatetimeLocal(startStr)
    const end   = fromDatetimeLocal(endStr)
    if (!isAfter(end, start)) {
      setError("End time must be after start time.")
      return
    }
    if (!purpose.trim()) {
      setError("Please enter a purpose for this booking.")
      return
    }

    const payload = {
      aircraftId,
      userId:    user?.id ?? "u1",
      pilotName: user?.name ?? "Pilot",
      purpose:   purpose.trim(),
      notes:     notes.trim() || undefined,
      startTime: start,
      endTime:   end,
      status,
    }

    setSaving(true)
    const result = isEdit
      ? await updateReservation(existingReservation!.id, payload)
      : await addReservation(payload)
    setSaving(false)

    if (!result.ok) {
      setError(result.error === "conflict"
        ? "This aircraft is already booked during that time. Please choose a different time or aircraft."
        : "Something went wrong. Please try again.")
      return
    }
    onClose()
  }

  function handleDelete() {
    if (existingReservation) {
      deleteReservation(existingReservation.id)
      onClose()
    }
  }

  const selectedAc = aircraft.find(a => a.id === aircraftId)

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plane className="w-4 h-4 text-blue-600 -rotate-45" />
            {isEdit ? "Edit Reservation" : "New Reservation"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* Aircraft */}
          <div className="space-y-1.5">
            <Label>Aircraft</Label>
            <Select value={aircraftId} onValueChange={setAircraftId}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {aircraft.map(ac => (
                  <SelectItem key={ac.id} value={ac.id}>
                    <span className="font-mono font-semibold">{ac.tailNumber}</span>
                    <span className="ml-2 text-zinc-500 text-sm">{ac.model}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date & Times — side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="start">Start</Label>
              <Input
                id="start"
                type="datetime-local"
                value={startStr}
                onChange={e => setStartStr(e.target.value)}
                className="h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end">End</Label>
              <Input
                id="end"
                type="datetime-local"
                value={endStr}
                onChange={e => setEndStr(e.target.value)}
                className="h-10 text-sm"
              />
            </div>
          </div>

          {/* Purpose */}
          <div className="space-y-1.5">
            <Label htmlFor="purpose">Purpose</Label>
            <Input
              id="purpose"
              placeholder="e.g. Cross-country to Tampa"
              value={purpose}
              onChange={e => setPurpose(e.target.value)}
              className="h-10"
              autoFocus={!isEdit}
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes <span className="text-zinc-400 font-normal">(optional)</span></Label>
            <Textarea
              id="notes"
              placeholder="Additional info, passengers, fuel stop…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="resize-none text-sm"
            />
          </div>

          {/* Status (edit only) */}
          {isEdit && (
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={v => setStatus(v as Reservation["status"])}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Pilot (read-only display) */}
          <div className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-2">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{user?.name}</span>
            <span>·</span>
            <span className={`font-mono text-xs px-2 py-0.5 rounded-full ${selectedAc?.colorBg} ${selectedAc?.colorAccent}`}>
              {selectedAc?.tailNumber}
            </span>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <DialogFooter className="flex items-center gap-2 pt-1">
            {isEdit && (
              <Button
                type="button" variant="ghost"
                onClick={handleDelete}
                className="text-red-600 hover:bg-red-50 hover:text-red-700 mr-auto"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Book Now"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
