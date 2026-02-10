"use client"

import { useState, useEffect, FormEvent } from "react"
import { Shield, Plus, Pencil, Trash2, X, Check } from "lucide-react"
import Sidebar from "@/components/Sidebar"
import PageHeader from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { getUsers, createUser, updateUser, deleteUser, type UserRow } from "@/lib/actions/users"
import { useAuth } from "@/contexts/AuthContext"

type FormMode = "create" | "edit"

const roleBadge: Record<string, string> = {
  admin: "bg-blue-50 text-blue-700 border-blue-200",
  user:  "bg-zinc-100 text-zinc-600 border-zinc-200",
}

export default function AdminUsersPage() {
  const { user: me } = useAuth()
  const [userList, setUserList] = useState<UserRow[]>([])
  const [loading,  setLoading]  = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [mode,     setMode]     = useState<FormMode>("create")
  const [editing,  setEditing]  = useState<UserRow | null>(null)
  const [saving,   setSaving]   = useState(false)
  const [formError, setFormError] = useState("")

  // Form fields
  const [fUsername, setFUsername] = useState("")
  const [fPassword, setFPassword] = useState("")
  const [fName,     setFName]     = useState("")
  const [fEmail,    setFEmail]    = useState("")
  const [fRole,     setFRole]     = useState<"admin" | "user">("user")

  async function load() {
    setLoading(true)
    setUserList(await getUsers())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setMode("create")
    setEditing(null)
    setFUsername(""); setFPassword(""); setFName(""); setFEmail(""); setFRole("user")
    setFormError("")
    setFormOpen(true)
  }

  function openEdit(u: UserRow) {
    setMode("edit")
    setEditing(u)
    setFUsername(u.username); setFPassword(""); setFName(u.name); setFEmail(u.email); setFRole(u.role)
    setFormError("")
    setFormOpen(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError("")
    setSaving(true)
    if (mode === "create") {
      if (!fUsername.trim() || !fPassword.trim() || !fName.trim()) {
        setFormError("Username, password, and name are required.")
        setSaving(false)
        return
      }
      const result = await createUser({ username: fUsername.trim(), password: fPassword, name: fName.trim(), email: fEmail.trim(), role: fRole })
      if (!result.ok) { setFormError(result.error ?? "Failed to create user."); setSaving(false); return }
    } else if (editing) {
      await updateUser(editing.id, {
        name:     fName.trim() || undefined,
        email:    fEmail.trim() || undefined,
        role:     fRole,
        password: fPassword || undefined,
      })
    }
    setSaving(false)
    setFormOpen(false)
    load()
  }

  async function handleDelete(u: UserRow) {
    if (u.id === me?.id) return // can't delete yourself
    if (!confirm(`Delete user "${u.username}"? This cannot be undone.`)) return
    await deleteUser(u.id)
    load()
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 pb-16 sm:pb-0">
        <PageHeader
          icon={<Shield className="w-5 h-5 text-blue-600" />}
          title="User Management"
          subtitle="Admin only"
          actions={
            <Button size="sm" onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 h-8">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New User</span>
            </Button>
          }
        />

        {/* User list */}
        <main className="flex-1 px-4 sm:px-6 py-4">
          {loading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />)}
            </div>
          ) : userList.length === 0 ? (
            <div className="text-center py-16 text-zinc-400">
              <Shield className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No users found.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {userList.map(u => (
                <div key={u.id} className="flex items-center gap-4 px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:shadow-sm transition-all">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-white">{u.name.charAt(0).toUpperCase()}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{u.name}</span>
                      <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${roleBadge[u.role]}`}>
                        {u.role}
                      </span>
                      {u.id === me?.id && (
                        <span className="text-[10px] text-zinc-400 italic">you</span>
                      )}
                    </div>
                    <div className="flex gap-3 mt-0.5 text-xs text-zinc-500">
                      <span className="font-mono">@{u.username}</span>
                      {u.email && <span className="hidden sm:inline truncate">{u.email}</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(u)}
                      className="p-2 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(u)}
                      disabled={u.id === me?.id}
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title={u.id === me?.id ? "Can't delete yourself" : "Delete"}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit dialog */}
      <Dialog open={formOpen} onOpenChange={v => !v && setFormOpen(false)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              {mode === "create" ? "New User" : `Edit — ${editing?.username}`}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3 mt-1">
            {mode === "create" && (
              <div className="space-y-1.5">
                <Label>Username</Label>
                <Input value={fUsername} onChange={e => setFUsername(e.target.value)} placeholder="e.g. jsmith" className="h-9" required />
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input value={fName} onChange={e => setFName(e.target.value)} placeholder="e.g. Jane Smith" className="h-9" required />
            </div>

            <div className="space-y-1.5">
              <Label>Email <span className="text-zinc-400 font-normal">(optional)</span></Label>
              <Input type="email" value={fEmail} onChange={e => setFEmail(e.target.value)} placeholder="jane@example.com" className="h-9" />
            </div>

            <div className="space-y-1.5">
              <Label>{mode === "edit" ? "New Password" : "Password"} {mode === "edit" && <span className="text-zinc-400 font-normal">(leave blank to keep)</span>}</Label>
              <Input type="password" value={fPassword} onChange={e => setFPassword(e.target.value)} placeholder="••••••••" className="h-9" required={mode === "create"} />
            </div>

            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={fRole} onValueChange={v => setFRole(v as "admin" | "user")}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User — standard access</SelectItem>
                  <SelectItem value="admin">Admin — full access</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formError && (
              <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">{formError}</p>
            )}

            <DialogFooter className="pt-1">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={saving}>
                {saving ? "Saving…" : mode === "create" ? <><Check className="w-4 h-4 mr-1" />Create</> : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
