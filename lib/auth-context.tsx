"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { findInvestorByToken, type InvestorPublic } from "./actions/investors"

type AuthView = "loading" | "invalid" | "setup" | "dashboard"

interface AuthContextType {
  investor: InvestorPublic | null
  view: AuthView
  setInvestor: (investor: InvestorPublic | null) => void
  setView: (view: AuthView) => void
  logout: () => void
  refreshInvestor: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [investor, setInvestor] = useState<InvestorPublic | null>(null)
  const [view, setView] = useState<AuthView>("loading")

  const logout = useCallback(() => {
    setInvestor(null)
    setView("loading")
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", window.location.pathname)
    }
  }, [])

  const refreshInvestor = useCallback(async () => {
    if (!investor?.token) return
    const refreshed = await findInvestorByToken(investor.token)
    if (refreshed) {
      setInvestor(refreshed)
    }
  }, [investor?.token])

  return (
    <AuthContext.Provider value={{ investor, view, setInvestor, setView, logout, refreshInvestor }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
