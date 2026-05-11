"use client"

import { useAuth } from "@/lib/auth-context"
import { formatCurrency, formatNumber } from "@/lib/format"
import { FadeIn } from "./fade-in"
import { User } from "lucide-react"

export function ProfileHero() {
  const { investor } = useAuth()

  if (!investor) return null

  const firstName = investor.name.split(" ")[0]
  const initials = investor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <FadeIn delay={0.05}>
      <section className="py-8">
        {/* Avatar */}
        <div className="mb-6">
          <div className="w-24 h-24 rounded-xl bg-card border border-border overflow-hidden flex items-center justify-center">
            <span className="text-2xl font-medium text-muted-foreground">{initials || <User size={32} />}</span>
          </div>
        </div>

        {/* Welcome */}
        <h1 className="text-2xl font-medium text-foreground mb-8">
          Welcome, {firstName}
        </h1>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-[11px] text-muted-foreground mb-1">
              Investment amount
            </p>
            <p className="text-lg font-medium text-foreground tabular-nums">
              {formatCurrency(investor.amount ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground mb-1">
              Token value
            </p>
            <p className="text-lg font-medium text-foreground tabular-nums">
              {formatCurrency(investor.tokenValue ?? 0)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-muted-foreground mb-1">
              Total Tokens
            </p>
            <p className="text-lg font-medium text-foreground tabular-nums">
              {formatNumber(investor.totalTokens ?? 0)}
            </p>
          </div>
        </div>
      </section>
    </FadeIn>
  )
}
