"use server"

import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { compare } from "bcryptjs"
import { User } from "@/lib/types"

export async function loginUser(username: string, password: string): Promise<User | null> {
  const [row] = await db.select().from(users).where(eq(users.username, username)).limit(1)
  if (!row) return null
  const valid = await compare(password, row.passwordHash)
  if (!valid) return null
  return { id: row.id, username: row.username, name: row.name, email: row.email, role: row.role as User["role"] }
}
