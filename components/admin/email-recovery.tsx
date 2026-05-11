"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  findMissedInvestors,
  resendToMissedInvestors,
} from "@/lib/actions/email-recovery"
import { toast } from "sonner"
import { AlertCircle, CheckCircle2, Mail, RefreshCw, Send } from "lucide-react"

interface MissedInvestor {
  email: string
  name: string
  magic_token: string
}

export function EmailRecovery() {
  const [scanning, setScanning] = useState(false)
  const [resending, setResending] = useState(false)
  const [hours, setHours] = useState("24")
  const [updateTitle, setUpdateTitle] = useState("")
  const [scanned, setScanned] = useState(false)
  const [totalActive, setTotalActive] = useState(0)
  const [totalSent, setTotalSent] = useState(0)
  const [missedInvestors, setMissedInvestors] = useState<MissedInvestor[]>([])
  const [scanError, setScanError] = useState<string | null>(null)

  async function handleScan() {
    setScanning(true)
    setScanError(null)
    try {
      const result = await findMissedInvestors(
        "New Update Available in Your TRUE I/O Investor Dashboard",
        parseInt(hours) || 24
      )
      if (result.success) {
        setTotalActive(result.totalActive)
        setTotalSent(result.totalSent)
        setMissedInvestors(result.missedInvestors)
        setScanned(true)
        toast.success(
          `Scan complete: ${result.totalSent} received, ${result.missedInvestors.length} missed`
        )
      } else {
        setScanError(result.error || "Scan failed")
        toast.error(result.error || "Scan failed")
      }
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "Scan failed")
      toast.error("Scan failed")
    } finally {
      setScanning(false)
    }
  }

  async function handleResend() {
    if (!updateTitle.trim()) {
      toast.error("Enter the update title to include in the email")
      return
    }
    if (missedInvestors.length === 0) {
      toast.error("No missed investors to resend to")
      return
    }

    setResending(true)
    try {
      const result = await resendToMissedInvestors(updateTitle.trim(), missedInvestors)
      if (result.failed === 0) {
        toast.success(`Resent to ${result.sent} investor${result.sent !== 1 ? "s" : ""}`)
      } else {
        toast.warning(`Sent ${result.sent}, failed ${result.failed}`, {
          description: result.errors[0],
        })
      }
      // Re-scan to refresh the missed list
      await handleScan()
    } catch {
      toast.error("Resend failed")
    } finally {
      setResending(false)
    }
  }

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
            Email Recovery
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Find investors who didn&apos;t receive the last update notification and resend
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {/* Scan controls */}
        <div className="p-4 border-b border-border bg-muted/20">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="hours" className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Look back (hours)
              </Label>
              <Input
                id="hours"
                type="number"
                min="1"
                max="168"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="mt-1 h-9 text-[13px] w-32"
              />
            </div>
            <Button
              onClick={handleScan}
              disabled={scanning}
              size="sm"
              className="h-9 text-[12px] gap-1.5"
            >
              {scanning ? (
                <>
                  <RefreshCw size={13} className="animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Mail size={13} />
                  Scan Resend
                </>
              )}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground/70 mt-2">
            Queries Resend API for emails matching the &ldquo;New Update Available&rdquo; subject
          </p>
        </div>

        {scanError && (
          <div className="p-4 border-b border-border bg-destructive/5">
            <div className="flex items-start gap-2">
              <AlertCircle size={14} className="text-destructive mt-0.5 shrink-0" />
              <div>
                <p className="text-[12px] font-medium text-destructive">Scan failed</p>
                <p className="text-[11px] text-muted-foreground mt-1">{scanError}</p>
              </div>
            </div>
          </div>
        )}

        {scanned && !scanError && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
              <div className="p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Active investors
                </p>
                <p className="text-[20px] font-semibold text-foreground mt-1">{totalActive}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Received email
                </p>
                <p className="text-[20px] font-semibold text-emerald-600 mt-1">{totalSent}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Missed
                </p>
                <p className="text-[20px] font-semibold text-amber-600 mt-1">
                  {missedInvestors.length}
                </p>
              </div>
            </div>

            {/* Missed list */}
            {missedInvestors.length > 0 ? (
              <>
                <div className="px-4 py-2 bg-muted/10 border-b border-border/50">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                    Investors who did NOT receive the email
                  </p>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {missedInvestors.map((inv) => (
                    <div
                      key={inv.email}
                      className="flex items-center px-4 py-2.5 text-[12px] border-b border-border/50 last:border-b-0"
                    >
                      <span className="font-medium text-foreground w-48 truncate">{inv.name}</span>
                      <span className="text-muted-foreground truncate flex-1">{inv.email}</span>
                    </div>
                  ))}
                </div>

                {/* Resend section */}
                <div className="p-4 border-t border-border bg-muted/20 space-y-3">
                  <div>
                    <Label htmlFor="update-title" className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Update title (for email body)
                    </Label>
                    <Input
                      id="update-title"
                      value={updateTitle}
                      onChange={(e) => setUpdateTitle(e.target.value)}
                      placeholder="e.g. Q1 Investor Update"
                      className="mt-1 h-9 text-[13px]"
                    />
                  </div>
                  <Button
                    onClick={handleResend}
                    disabled={resending || !updateTitle.trim()}
                    size="sm"
                    className="w-full h-9 text-[12px] gap-1.5"
                  >
                    {resending ? (
                      <>
                        <RefreshCw size={13} className="animate-spin" />
                        Resending...
                      </>
                    ) : (
                      <>
                        <Send size={13} />
                        Resend to {missedInvestors.length} missed investor
                        {missedInvestors.length !== 1 ? "s" : ""}
                      </>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle2 size={24} className="text-emerald-500 mx-auto mb-2" />
                <p className="text-[13px] font-medium text-foreground">All caught up</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Every active investor received the email
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
