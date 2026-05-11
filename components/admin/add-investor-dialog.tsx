"use client"

import { useState } from "react"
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
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { addInvestor } from "@/lib/actions/investors"

interface AddInvestorDialogProps {
  onAdd: () => void
}

export function AddInvestorDialog({ onAdd }: AddInvestorDialogProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [amount, setAmount] = useState("")
  const [totalTokens, setTotalTokens] = useState("")
  const [tokenValue, setTokenValue] = useState("")
  const [portfolio, setPortfolio] = useState("")

  function resetForm() {
    setName("")
    setEmail("")
    setAmount("")
    setTotalTokens("")
    setTokenValue("")
    setPortfolio("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const result = await addInvestor({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        amount: parseFloat(amount) || 0,
        totalTokens: parseFloat(totalTokens) || 0,
        tokenValue: parseFloat(tokenValue) || 0,
        portfolio: portfolio.trim() || null,
      })

      if (result.success) {
        toast.success("Investor added", {
          description: `${name} has been added to the registry`,
        })
        resetForm()
        setOpen(false)
        onAdd()
      } else {
        toast.error("Failed to add investor", {
          description: result.error || "Please try again",
        })
      }
    } catch {
      toast.error("Failed to add investor")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-[11px] gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          Add Investor
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[15px] font-semibold">
            Add New Investor
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="name" className="text-[11px] font-medium text-muted-foreground">
                Full Name *
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Smith"
                required
                className="h-9 text-[13px]"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="email" className="text-[11px] font-medium text-muted-foreground">
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
                className="h-9 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="amount" className="text-[11px] font-medium text-muted-foreground">
                Investment Amount
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="h-9 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="totalTokens" className="text-[11px] font-medium text-muted-foreground">
                Total Tokens
              </Label>
              <Input
                id="totalTokens"
                type="number"
                step="0.01"
                min="0"
                value={totalTokens}
                onChange={(e) => setTotalTokens(e.target.value)}
                placeholder="0"
                className="h-9 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tokenValue" className="text-[11px] font-medium text-muted-foreground">
                Token Value
              </Label>
              <Input
                id="tokenValue"
                type="number"
                step="0.01"
                min="0"
                value={tokenValue}
                onChange={(e) => setTokenValue(e.target.value)}
                placeholder="0.00"
                className="h-9 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="portfolio" className="text-[11px] font-medium text-muted-foreground">
                Portfolio
              </Label>
              <Input
                id="portfolio"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="Company name"
                className="h-9 text-[13px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              className="h-8 text-[11px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="h-8 text-[11px]"
            >
              {isSubmitting ? "Adding..." : "Add Investor"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
