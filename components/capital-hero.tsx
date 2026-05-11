"use client"

import { useAuth } from "@/lib/auth-context"
import { COMPANY } from "@/lib/investor-store"
import { formatCurrency } from "@/lib/format"
import { FadeIn } from "./fade-in"

export function CapitalHero() {
  const { investor } = useAuth()
  if (!investor) return null

  return (
    <FadeIn delay={0.05}>
      <section className="py-10 text-center">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-3">
          Investment Amount
        </p>
        <h2 className="text-4xl font-light tracking-tight text-foreground tabular-nums">
          {formatCurrency(investor.amount)}
        </h2>
        <p className="text-[12px] text-muted-foreground mt-2">
          {COMPANY.fundingRound}
          {" \u00B7 "}
          {COMPANY.name}
        </p>
      </section>
    </FadeIn>
  )
}
