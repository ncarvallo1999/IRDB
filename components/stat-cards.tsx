"use client"

import { useAuth } from "@/lib/auth-context"
import { formatCurrency, formatNumber } from "@/lib/format"
import { FadeIn } from "./fade-in"
import { Coins, Briefcase } from "lucide-react"

export function StatCards() {
  const { investor } = useAuth()
  if (!investor) return null

  const tokens = investor.totalTokens ?? 0
  const portfolio = investor.portfolio || "\u2014"

  return (
    <FadeIn delay={0.12}>
      <div className="grid grid-cols-2 gap-3">
        {/* Total Tokens */}
        <div className="bg-card border border-border rounded-xl p-5 transition-colors hover:border-primary/15">
          <div className="flex items-center gap-2 mb-3">
            <Coins className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Total Tokens
            </span>
          </div>
          <p className="text-lg font-medium text-foreground tracking-tight tabular-nums">
            {formatNumber(tokens)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {investor.tokenValue
              ? `Token value \u00B7 ${formatCurrency(investor.tokenValue)}`
              : "Allocated tokens"}
          </p>
        </div>

        {/* Entities / Portfolio */}
        <div className="bg-card border border-border rounded-xl p-5 transition-colors hover:border-primary/15">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Entities
            </span>
          </div>
          <p className="text-lg font-medium text-foreground tracking-tight">
            {portfolio}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Companies invested
          </p>
        </div>
      </div>
    </FadeIn>
  )
}
