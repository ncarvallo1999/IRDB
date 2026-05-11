"use client"

import { useState, useEffect } from "react"
import {
  updateInvestor,
  deleteInvestor,
  resetInvestorAccess,
  resetInvestorPassword,
  type InvestorPublic,
} from "@/lib/actions/investors"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface InvestorSheetProps {
  investor: InvestorPublic | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: () => void
}

export function InvestorSheet({ investor, open, onOpenChange, onUpdate }: InvestorSheetProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [amount, setAmount] = useState("")
  const [totalTokens, setTotalTokens] = useState("")
  const [portfolio, setPortfolio] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (investor) {
      setName(investor.name)
      setEmail(investor.email)
      setAmount(investor.amount.toString())
      setTotalTokens(investor.totalTokens?.toString() || "0")
      setPortfolio(investor.portfolio || "")
      setNewPassword("")
    }
  }, [investor])

  async function handleSave() {
    if (!investor) return
    setIsSaving(true)

    const parsedAmount = parseFloat(amount.replace(/,/g, ""))
    const parsedTokens = parseFloat(totalTokens.replace(/,/g, ""))
    
    if (isNaN(parsedAmount)) {
      toast.error("Invalid amount")
      setIsSaving(false)
      return
    }

    const result = await updateInvestor(investor.id, {
      name: name.trim(),
      email: email.trim(),
      amount: parsedAmount,
      totalTokens: isNaN(parsedTokens) ? 0 : parsedTokens,
      portfolio: portfolio.trim(),
    })

    if (!result.success) {
      toast.error(result.error || "Failed to update")
      setIsSaving(false)
      return
    }

    // Handle password update separately if provided
    if (newPassword.length >= 6) {
      const pwResult = await resetInvestorPassword(investor.id, newPassword)
      if (!pwResult.success) {
        toast.error("Updated but password change failed")
      }
    }

    toast.success("Investor updated")
    onUpdate()
    onOpenChange(false)
    setIsSaving(false)
  }

  async function handleRemove() {
    if (!investor) return
    setIsSaving(true)

    const result = await deleteInvestor(investor.id)
    
    if (!result.success) {
      toast.error(result.error || "Failed to remove")
      setIsSaving(false)
      return
    }

    toast.success("Investor removed")
    onUpdate()
    onOpenChange(false)
    setIsSaving(false)
  }

  async function handleResetAccess() {
    if (!investor) return
    setIsSaving(true)

    const result = await resetInvestorAccess(investor.id)
    
    if (!result.success) {
      toast.error(result.error || "Failed to reset access")
      setIsSaving(false)
      return
    }

    toast.success("Access reset — investor must set up again")
    onUpdate()
    onOpenChange(false)
    setIsSaving(false)
  }

  if (!investor) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader className="px-6 pt-6 pb-0">
          <SheetTitle className="text-sm font-semibold tracking-tight">
            Edit Investor
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {`Modify details or overwrite balance for ${investor.name}.`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 text-[13px]"
                disabled={isSaving}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Email
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-9 text-[13px]"
                disabled={isSaving}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Investment Amount
              </Label>
              <Input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-9 text-[13px] font-mono"
                placeholder="2500000"
                disabled={isSaving}
              />
              <span className="text-[10px] text-muted-foreground">
                Enter raw number without formatting
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Total Tokens
              </Label>
              <Input
                type="text"
                value={totalTokens}
                onChange={(e) => setTotalTokens(e.target.value)}
                className="h-9 text-[13px] font-mono"
                placeholder="0"
                disabled={isSaving}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Portfolio / Companies Invested
              </Label>
              <Input
                type="text"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                className="h-9 text-[13px]"
                placeholder="True I/O"
                disabled={isSaving}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Set New Password
              </Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-9 text-[13px]"
                placeholder="Leave blank to keep current"
                disabled={isSaving}
              />
              <span className="text-[10px] text-muted-foreground">
                Min 6 characters. Leave empty to keep existing.
              </span>
            </div>

            <div className="pt-2 border-t border-border">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                  Magic Token
                </Label>
                <div className="h-9 flex items-center px-3 rounded-md bg-muted text-[12px] font-mono text-muted-foreground">
                  {investor.token}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetAccess}
                className="text-[12px] h-8"
                disabled={isSaving}
              >
                Reset Account Access
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="text-[12px] h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                disabled={isSaving}
              >
                Remove Investor
              </Button>
            </div>
          </div>
        </div>

        <SheetFooter className="px-6 pb-6 pt-0 border-t border-border">
          <div className="flex items-center gap-2 w-full pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="flex-1 text-[12px] h-9"
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              className="flex-1 text-[12px] h-9"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
