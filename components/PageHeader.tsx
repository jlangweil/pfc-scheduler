"use client"

import { ThemeToggleIcon } from "@/components/ThemeToggle"

interface Props {
  icon?: React.ReactNode
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export default function PageHeader({ icon, title, subtitle, actions }: Props) {
  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 sticky top-0 z-20 flex items-center justify-between gap-3">
      {/* Left: icon + title */}
      <div className="flex items-center gap-3 min-w-0">
        {icon && <div className="shrink-0 text-zinc-500">{icon}</div>}
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">{title}</h1>
          {subtitle && <p className="text-xs text-zinc-500 truncate">{subtitle}</p>}
        </div>
      </div>

      {/* Right: actions + theme toggle (always present) */}
      <div className="flex items-center gap-2 shrink-0">
        {actions}
        <ThemeToggleIcon />
      </div>
    </header>
  )
}
