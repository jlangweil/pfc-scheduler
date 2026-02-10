"use client"

import { Aircraft } from "@/lib/types"
import { Plane } from "lucide-react"

const accentColors: Record<string, { bg: string; activeBg: string; dot: string }> = {
  sky: {
    bg: "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700",
    activeBg: "bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-700",
    dot: "bg-sky-500",
  },
  blue: {
    bg: "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700",
    activeBg: "bg-blue-50 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-700",
    dot: "bg-blue-500",
  },
  emerald: {
    bg: "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700",
    activeBg: "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700",
    dot: "bg-emerald-500",
  },
  violet: {
    bg: "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700",
    activeBg: "bg-violet-50 dark:bg-violet-950/40 border border-violet-300 dark:border-violet-700",
    dot: "bg-violet-500",
  },
  amber: {
    bg: "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700",
    activeBg: "bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700",
    dot: "bg-amber-500",
  },
}

interface Props {
  aircraft: Aircraft[]
  selected: string[]
  onToggle: (id: string) => void
}

export default function AircraftLegend({ aircraft, selected, onToggle }: Props) {
  return (
    /* Horizontal scroll on mobile, wrap on larger screens */
    <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-hide -mx-1 px-1 sm:flex-wrap sm:overflow-visible">
      {aircraft.map(ac => {
        const active = selected.includes(ac.id)
        // Map aircraft colorBorder to a key (strip "border-" and "-400")
        const colorKey = ac.colorBorder.replace("border-", "").replace("-400", "")
        const colors = accentColors[colorKey] || accentColors.sky
        return (
          <button
            key={ac.id}
            onClick={() => onToggle(ac.id)}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium shrink-0
              transition-all duration-150 hover:shadow-sm active:scale-95
              ${active ? colors.activeBg : colors.bg + " opacity-55 hover:opacity-80"}
            `}
          >
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors.dot}`} />
            <span className="text-zinc-700 dark:text-zinc-300 font-mono text-xs">{ac.tailNumber}</span>
            <span className="text-zinc-500 dark:text-zinc-400 hidden md:inline text-xs">{ac.model}</span>
          </button>
        )
      })}
    </div>
  )
}
