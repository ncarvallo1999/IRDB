"use client"

import { useState } from "react"
import type { InvestorPublic } from "@/lib/actions/investors"
import { updateInvestor, deleteInvestor } from "@/lib/actions/investors"
import { sendAccountChangesEmail } from "@/lib/email"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { InvestorDocsManager } from "./investor-docs-manager"

interface EditInvestorDialogProps {
  investor: InvestorPublic
  onUpdate: () => void
}

export function EditInvestorDialog({ investor, onUpdate }: EditInvestorDialogProps) {
  const [open, setOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [name, setName] = useState(investor.name)
  const [email, setEmail] = useState(investor.email)
  const [amount, setAmount] = useState(investor.amount.toString())
  const [totalTokens, setTotalTokens] = useState(investor.totalTokens?.toString() || "")
  const [tokenValue, setTokenValue] = useState(investor.tokenValue?.toString() || "")
  const [portfolio, setPortfolio] = useState(investor.portfolio || "")

  function resetForm() {
    setName(investor.name)
    setEmail(investor.email)
    setAmount(investor.amount.toString())
    setTotalTokens(investor.totalTokens?.toString() || "")
    setTokenValue(investor.tokenValue?.toString() || "")
    setPortfolio(investor.portfolio || "")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required")
      return
    }

    setLoading(true)
    try {
      const result = await updateInvestor(investor.id, {
        name: name.trim(),
        email: email.trim(),
        amount: parseFloat(amount) || 0,
        totalTokens: totalTokens ? parseFloat(totalTokens) : null,
        tokenValue: tokenValue ? parseFloat(tokenValue) : null,
        portfolio: portfolio.trim() || null,
      })

      if (result.success) {
        toast.success("Investor updated")
        // Notify active investors about changes
        if (investor.isSetupComplete) {
          sendAccountChangesEmail({
            to: investor.email,
            name: investor.name,
            magicToken: investor.token,
          }).catch(() => {}) // fire and forget
        }
        setOpen(false)
        onUpdate()
      } else {
        toast.error("Failed to update investor", { description: result.error })
      }
    } catch {
      toast.error("Failed to update investor")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const result = await deleteInvestor(investor.id)
      if (result.success) {
        toast.success("Investor deleted")
        setDeleteOpen(false)
        setOpen(false)
        onUpdate()
      } else {
        toast.error("Failed to delete investor", { description: result.error })
      }
    } catch {
      toast.error("Failed to delete investor")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) resetForm(); }}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Edit ${investor.name}`}
            title="Edit investor"
            className="text-muted-foreground hover:text-primary hover:bg-primary/10"
          >
            <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Edit Investor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Full Name *
              </Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Smith"
                required
                className="text-[13px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Email Address *
              </Label>
              <Input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
                className="text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="edit-amount" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Investment Amount
                </Label>
                <Input
                  id="edit-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="text-[13px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-tokens" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Total Tokens
                </Label>
                <Input
                  id="edit-tokens"
                  type="number"
                  step="0.01"
                  min="0"
                  value={totalTokens}
                  onChange={(e) => setTotalTokens(e.target.value)}
                  placeholder="0"
                  className="text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="edit-value" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Token Value
                </Label>
                <Input
                  id="edit-value"
                  type="number"
                  step="0.01"
                  min="0"
                  value={tokenValue}
                  onChange={(e) => setTokenValue(e.target.value)}
                  placeholder="0.00"
                  className="text-[13px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-portfolio" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Portfolio
                </Label>
                <Input
                  id="edit-portfolio"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  placeholder="Company name"
                  className="text-[13px]"
                />
              </div>
            </div>

            <InvestorDocsManager investorId={investor.id} />

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); setDeleteOpen(true); }}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.5} />
                Delete
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Investor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {investor.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
