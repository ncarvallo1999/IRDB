"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { updateInvestor, requestPasswordReset } from "@/lib/actions/investors"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export function AccountSettings() {
  const { investor, refreshInvestor } = useAuth()
  const [name, setName] = useState(investor?.name || "")
  const [saving, setSaving] = useState(false)
  const [requestingReset, setRequestingReset] = useState(false)

  if (!investor) return null

  const initials = investor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  async function handleSave() {
    if (!investor || !name.trim()) return

    setSaving(true)
    const result = await updateInvestor(investor.id, { name: name.trim() })

    if (result.success) {
      await refreshInvestor()
      toast.success("Profile updated")
    } else {
      toast.error("Failed to update profile")
    }
    setSaving(false)
  }

  return (
    <div className="space-y-8">
      {/* Avatar (initials only) */}
      <div>
        <div className="w-24 h-24 rounded-full bg-cyan-200 flex items-center justify-center text-3xl font-medium text-cyan-800">
          {initials}
        </div>
      </div>

      {/* Settings Card */}
      <div>
        <h2 className="text-lg font-medium text-foreground mb-1">Account settings</h2>
        <p className="text-[13px] text-muted-foreground mb-6">Manage your account</p>

        <div className="border border-border rounded-xl p-6 space-y-5">
          {/* Email (read-only) */}
          <div>
            <Label className="text-[12px] font-medium text-foreground">Email</Label>
            <p className="text-[14px] text-muted-foreground mt-1">{investor.email}</p>
          </div>

          {/* Password */}
          <div>
            <Label className="text-[12px] font-medium text-foreground">Password</Label>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-[14px] text-muted-foreground">
                {investor.isSetupComplete ? "********" : "Not set"}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  setRequestingReset(true)
                  const result = await requestPasswordReset(investor.email)
                  if (result.success) {
                    toast.success("Password reset email sent. Check your inbox.")
                  } else {
                    toast.error(result.error || "Failed to send reset email")
                  }
                  setRequestingReset(false)
                }}
                disabled={requestingReset}
                className="h-7 text-[11px]"
              >
                {requestingReset ? "Sending..." : "Change Password"}
              </Button>
            </div>
          </div>

          {/* Name */}
          <div>
            <Label htmlFor="name" className="text-[12px] font-medium text-foreground">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 text-[14px] bg-muted/50"
            />
          </div>
        </div>
      </div>

      <Button
        onClick={handleSave}
        disabled={saving || !name.trim()}
        className="h-10 px-6 text-[13px]"
      >
        {saving ? "Saving..." : "Update"}
      </Button>
    </div>
  )
}
