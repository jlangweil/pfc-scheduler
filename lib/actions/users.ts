"use server"

import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { hash } from "bcryptjs"
import { nanoid } from "@/lib/utils"
import { User } from "@/lib/types"

export type UserRow = Omit<User, never> // full User shape

export async function getUsers(): Promise<UserRow[]> {
  const rows = await db.select({
    id: users.id, username: users.username, name: users.name,
    email: users.email, role: users.role,
  }).from(users).orderBy(users.name)
  return rows.map(r => ({ ...r, role: r.role as User["role"] }))
}

export async function createUser(data: {
  username: string
  password: string
  name: string
  email: string
  role: "admin" | "user"
}): Promise<{ ok: boolean; error?: string }> {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, data.username)).limit(1)
  if (existing.length > 0) return { ok: false, error: "Username already taken." }
  const passwordHash = await hash(data.password, 10)
  await db.insert(users).values({
    id: nanoid(),
    username: data.username,
    passwordHash,
    name: data.name,
    email: data.email,
    role: data.role,
  })
  return { ok: true }
}

export async function updateUser(id: string, data: {
  name?: string
  email?: string
  role?: "admin" | "user"
  password?: string
}): Promise<void> {
  const values: Record<string, unknown> = {}
  if (data.name  !== undefined) values.name  = data.name
  if (data.email !== undefined) values.email = data.email
  if (data.role  !== undefined) values.role  = data.role
  if (data.password) values.passwordHash = await hash(data.password, 10)
  await db.update(users).set(values).where(eq(users.id, id))
}

export async function deleteUser(id: string): Promise<void> {
  await db.delete(users).where(eq(users.id, id))
}
