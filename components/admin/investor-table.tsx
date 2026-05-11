"use client"

import { useState } from "react"
import type { InvestorPublic } from "@/lib/actions/investors"
import { deleteInvestors } from "@/lib/actions/investors"
import { formatCurrency, formatNumber } from "@/lib/format"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Link as LinkIcon, Send, ChevronDown, ChevronUp, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { InvestorSheet } from "./investor-sheet"
import { AddInvestorDialog } from "./add-investor-dialog"
import { EditInvestorDialog } from "./edit-investor-dialog"
import { sendMagicLinkEmail } from "@/lib/email"

function getMagicLink(token: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/?token=${token}`
  }
  return `/?token=${token}`
}

interface InvestorTableProps {
  investors: InvestorPublic[]
  onRefresh: () => void
}

const INITIAL_VISIBLE = 5

export function InvestorTable({ investors, onRefresh }: InvestorTableProps) {
  const [selectedInvestor, setSelectedInvestor] = useState<InvestorPublic | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [bulkSending, setBulkSending] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const visibleInvestors = showAll ? investors : investors.slice(0, INITIAL_VISIBLE)
  const hasMore = investors.length > INITIAL_VISIBLE
  const hasSelection = selectedIds.size > 0
  const allSelected = investors.length > 0 && selectedIds.size === investors.length

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(investors.map((inv) => inv.id)))
    }
  }

  function clearSelection() {
    setSelectedIds(new Set())
  }

  function handleRowClick(investor: InvestorPublic) {
    // Don't open sheet if we're in selection mode
    if (hasSelection) {
      toggleSelect(investor.id)
      return
    }
    setSelectedInvestor(investor)
    setSheetOpen(true)
  }

  function handleCopyLink(e: React.MouseEvent, token: string) {
    e.stopPropagation()
    navigator.clipboard.writeText(getMagicLink(token))
    toast.success("Magic link copied")
  }

  async function handleSendEmail(e: React.MouseEvent, investor: InvestorPublic) {
    e.stopPropagation()
    setSendingEmail(investor.id)
    try {
      const result = await sendMagicLinkEmail({
        to: investor.email,
        name: investor.name,
        magicToken: investor.token,
        type: "welcome",
      })
      if (result.success) {
        toast.success("Welcome email sent", {
          description: `Sent to ${investor.email}`,
        })
      } else {
        toast.error("Failed to send email", {
          description: result.error || "Please try again",
        })
      }
    } catch {
      toast.error("Failed to send email")
    } finally {
      setSendingEmail(null)
    }
  }

  // Bulk actions
  async function handleBulkDelete() {
    setBulkDeleting(true)
    const ids = Array.from(selectedIds)
    const result = await deleteInvestors(ids)
    if (result.success) {
      toast.success(`${result.deleted} investor${result.deleted !== 1 ? "s" : ""} deleted`)
      clearSelection()
      onRefresh()
    } else {
      toast.error("Failed to delete investors", { description: result.error })
    }
    setBulkDeleting(false)
    setDeleteDialogOpen(false)
  }

  async function handleBulkSendEmails() {
    setBulkSending(true)
    const selected = investors.filter((inv) => selectedIds.has(inv.id))
    let sent = 0
    let failed = 0

    for (const investor of selected) {
      try {
        const result = await sendMagicLinkEmail({
          to: investor.email,
          name: investor.name,
          magicToken: investor.token,
          type: "welcome",
        })
        if (result.success) {
          sent++
        } else {
          failed++
        }
      } catch {
        failed++
      }
    }

    if (failed === 0) {
      toast.success(`Welcome emails sent to ${sent} investor${sent !== 1 ? "s" : ""}`)
    } else {
      toast.warning(`Sent ${sent}, failed ${failed}`)
    }
    clearSelection()
    setBulkSending(false)
  }

  const totalCommitted = investors.reduce((sum, inv) => sum + inv.amount, 0)

  return (
    <>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
            Investor Registry
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {`${investors.length} investors \u00B7 ${formatCurrency(totalCommitted, true)} committed`}
          </p>
        </div>
        <AddInvestorDialog onAdd={onRefresh} />
      </div>

      {/* Bulk action bar */}
      {hasSelection && (
        <div className="mb-3 flex items-center gap-2 px-4 py-2.5 rounded-lg border border-primary/20 bg-primary/5">
          <span className="text-[12px] font-medium text-foreground">
            {selectedIds.size} selected
          </span>
          <div className="flex-1" />
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5"
            disabled={bulkSending}
            onClick={handleBulkSendEmails}
          >
            <Send size={12} />
            {bulkSending ? "Sending..." : "Send Invite Emails"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
            disabled={bulkDeleting}
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 size={12} />
            Delete
          </Button>
          <button
            type="button"
            onClick={clearSelection}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Clear selection"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10 pl-4 h-9">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all investors"
                    className="translate-y-[1px]"
                  />
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9">
                  Name
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9">
                  Email
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9 text-right">
                  Inv. Amount
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9 text-right">
                  Total Tokens
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9">
                  Portfolio
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9">
                  Status
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium h-9 w-24">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {investors.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={8} className="h-24 text-center">
                    <p className="text-[12px] text-muted-foreground">No investors yet</p>
                  </TableCell>
                </TableRow>
              ) : (
                visibleInvestors.map((investor) => {
                  const isSelected = selectedIds.has(investor.id)
                  return (
                    <TableRow
                      key={investor.id}
                      onClick={() => handleRowClick(investor)}
                      className={`cursor-pointer group ${isSelected ? "bg-primary/5" : ""}`}
                    >
                      <TableCell className="pl-4 py-3 w-10">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelect(investor.id)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select ${investor.name}`}
                          className="translate-y-[1px]"
                        />
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-[13px] font-medium text-foreground">
                          {investor.name}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-[12px] text-muted-foreground">
                          {investor.email}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 text-right">
                        <span className="text-[13px] font-medium text-foreground tabular-nums">
                          {formatCurrency(investor.amount)}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 text-right">
                        <span className="text-[12px] text-muted-foreground tabular-nums">
                          {investor.totalTokens ? formatNumber(investor.totalTokens) : "\u2014"}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-[12px] text-muted-foreground">
                          {investor.portfolio || "\u2014"}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        {investor.isSetupComplete ? (
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-medium tracking-wide bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full px-2.5 py-0.5"
                          >
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-medium tracking-wide bg-amber-50 text-amber-700 border-amber-200 rounded-full px-2.5 py-0.5"
                          >
                            Pending Setup
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="py-3 pr-4">
                        <div className="flex items-center gap-1">
                          <EditInvestorDialog investor={investor} onUpdate={onRefresh} />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={(e) => handleSendEmail(e, investor)}
                            disabled={sendingEmail === investor.id}
                            aria-label={`Send welcome email to ${investor.name}`}
                            title="Send welcome email"
                            className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                          >
                            <Send className={`w-3.5 h-3.5 ${sendingEmail === investor.id ? "animate-pulse" : ""}`} strokeWidth={1.5} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={(e) => handleCopyLink(e, investor.token)}
                            aria-label={`Copy magic link for ${investor.name}`}
                            title="Copy magic link"
                            className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                          >
                            <LinkIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
        {hasMore && (
          <div className="border-t border-border">
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              {showAll ? (
                <>
                  Show less <ChevronUp size={13} />
                </>
              ) : (
                <>
                  Show all {investors.length} investors <ChevronDown size={13} />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <InvestorSheet
        investor={selectedInvestor}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onUpdate={onRefresh}
      />

      {/* Bulk delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[15px]">
              Delete {selectedIds.size} investor{selectedIds.size !== 1 ? "s" : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px]">
              This will permanently remove the selected investors and all their associated documents. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-9 text-[12px]">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="h-9 text-[12px] bg-destructive text-white hover:bg-destructive/90"
            >
              {bulkDeleting ? "Deleting..." : `Delete ${selectedIds.size} Investor${selectedIds.size !== 1 ? "s" : ""}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
