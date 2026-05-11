"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useAuth } from "@/lib/auth-context"
import { completeSetup, findInvestorByToken } from "@/lib/actions/investors"
import { BrandLogo } from "./brand-logo"
import { ArrowRight, Eye, EyeOff } from "lucide-react"

export function SetupView() {
  const { investor, setInvestor, setView } = useAuth()
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!investor) return

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setIsSubmitting(true)
    setError("")

    const result = await completeSetup(investor.token, password)
    
    if (!result.success) {
      setError(result.error || "Failed to complete setup")
      setIsSubmitting(false)
      return
    }

    // Refetch the investor to get updated state
    const updated = await findInvestorByToken(investor.token)
    if (updated) {
      setInvestor(updated)
      setView("dashboard")
    }
    setIsSubmitting(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-sm bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl shadow-black/40 border border-white/10 p-8"
      >
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <BrandLogo size="md" />
          </div>
          <h1 className="text-lg font-medium tracking-tight text-foreground">
            Secure Your Account
          </h1>
          <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
            {"Welcome, "}
            <span className="text-foreground font-medium">
              {investor?.name?.split(" ")[0]}
            </span>
            {". Set a password to access your portal."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError("")
              }}
              placeholder="Create a password"
              className="w-full h-11 px-4 pr-10 text-[14px] bg-card border border-border rounded-lg
                text-foreground placeholder:text-muted-foreground/60
                focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30
                transition-all duration-200"
              autoFocus
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Eye className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {error && (
            <p className="text-[12px] text-destructive mt-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || password.length === 0}
            className="w-full h-11 mt-4 flex items-center justify-center
              bg-primary text-primary-foreground text-[14px] font-medium
              rounded-lg transition-all duration-200
              hover:opacity-90 active:scale-[0.98]
              disabled:opacity-40 disabled:pointer-events-none"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2" strokeWidth={1.5} />
              </>
            )}
          </button>
        </form>

        <p className="text-[11px] text-muted-foreground/60 text-center mt-6 leading-relaxed">
          Your access is secured with end-to-end encryption.
        </p>
      </motion.div>
    </div>
  )
}
