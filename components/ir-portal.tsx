"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { findInvestorByToken } from "@/lib/actions/investors"
import { LoadingView } from "./loading-view"
import { InvalidView } from "./invalid-view"

type PortalReason = "no-token" | "invalid-token" | null
import { SetupView } from "./setup-view"
import { DashboardView } from "./dashboard-view"

export function IRPortal() {
  const { view, setView, setInvestor } = useAuth()
  const [isChecking, setIsChecking] = useState(true)
  const [reason, setReason] = useState<PortalReason>(null)

  useEffect(() => {
    async function checkToken() {
      const params = new URLSearchParams(window.location.search)
      const token = params.get("token")

      if (!token) {
        setReason("no-token")
        setView("invalid")
        setIsChecking(false)
        return
      }

      // Fetch investor from Supabase
      const investor = await findInvestorByToken(token)

      if (!investor) {
        setReason("invalid-token")
        setView("invalid")
        setIsChecking(false)
        return
      }

      setInvestor(investor)

      if (investor.isSetupComplete) {
        setView("dashboard")
      } else {
        setView("setup")
      }
      setIsChecking(false)
    }

    // Add a small delay for visual polish
    const timer = setTimeout(() => {
      checkToken()
    }, 600)

    return () => clearTimeout(timer)
  }, [setView, setInvestor])

  if (isChecking && view === "loading") {
    return <LoadingView />
  }

  switch (view) {
    case "loading":
      return <LoadingView />
    case "invalid":
      return <InvalidView showSignInByDefault={reason === "no-token"} />
    case "setup":
      return <SetupView />
    case "dashboard":
      return <DashboardView />
    default:
      return <LoadingView />
  }
}
