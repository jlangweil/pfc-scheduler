"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CalendarDays, Wrench, User, LogOut, Plane, Plus, Shield } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

const navItems = [
  { href: "/",            icon: CalendarDays, label: "Calendar"    },
  { href: "/maintenance", icon: Wrench,       label: "Maintenance" },
  { href: "/my-schedule", icon: User,         label: "My Schedule" },
]

interface Props {
  onNewBooking?: () => void
}

export default function Sidebar({ onNewBooking }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  function handleLogout() {
    logout()
    router.push("/login")
  }

  return (
    <>
      {/* ── Desktop: left sidebar ──────────────────────────────── */}
      <aside className="hidden sm:flex flex-col w-56 shrink-0 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 h-screen sticky top-0">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow shrink-0">
            <Plane className="w-4 h-4 text-white -rotate-45" />
          </div>
          <div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-tight">SkyScheduler</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Fleet Reservations</div>
          </div>
        </div>

        {/* New Booking button */}
        <div className="px-3 pt-4 pb-2">
          <button
            onClick={onNewBooking}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${active
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}

          {/* Admin section — only visible to admins */}
          {user?.role === "admin" && (
            <>
              <div className="pt-3 pb-1 px-1">
                <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Admin</span>
              </div>
              <Link
                href="/admin/users"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${pathname.startsWith("/admin/users")
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                Users
              </Link>
            </>
          )}
        </nav>

        {/* User info + logout */}
        <div className="border-t border-zinc-100 dark:border-zinc-800 p-3">
          <div className="flex items-center gap-2.5 mb-2 px-1">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-white">
                {user?.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{user?.name}</div>
              <div className="text-[10px] text-zinc-400 truncate">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Mobile: bottom nav bar ─────────────────────────────── */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 text-[10px] font-medium transition-colors
                ${active
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-zinc-500 dark:text-zinc-400"
                }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          )
        })}
        <button
          onClick={onNewBooking}
          className="flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 text-[10px] font-medium text-zinc-500"
        >
          <Plus className="w-5 h-5" />
          Book
        </button>
      </nav>
    </>
  )
}
