"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user === null) router.push("/login")
    else if (user.role !== "admin") router.push("/")
  }, [user, router])

  if (!user || user.role !== "admin") return null
  return <>{children}</>
}
