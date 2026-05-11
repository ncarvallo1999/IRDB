"use client"

import { useState, useCallback, useEffect, Suspense } from "react"
import { motion } from "framer-motion"
import { getInvestors, type InvestorPublic } from "@/lib/actions/investors"
import { verifyAdminLogin, findAdminByToken, type Admin } from "@/lib/actions/admin"
import { useSearchParams } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { InvestorTable } from "@/components/admin/investor-table"
import { CSVImporter } from "@/components/admin/csv-importer"
import { LinkExport } from "@/components/admin/link-export"
import { UpdatesManager } from "@/components/admin/updates-manager"
import { EmailRecovery } from "@/components/admin/email-recovery"
import { FadeIn } from "@/components/fade-in"
import { BrandLogo } from "@/components/brand-logo"
import { AdminAuroraBackground } from "@/components/admin-aurora-background"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Toaster } from "sonner"

export default function AdminPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <BrandLogo size="sm" />
        </div>
      </div>
    }>
      <AdminPageContent />
    </Suspense>
  )
}

function AdminPageContent() {
  const searchParams = useSearchParams()
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [investors, setInvestors] = useState<InvestorPublic[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Login form state
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // Check for magic token or existing session on mount
  useEffect(() => {
    async function checkAuth() {
      // First check for magic token in URL
      const token = searchParams.get("token")
      if (token) {
        const result = await findAdminByToken(token)
        if (result.success && result.admin) {
          sessionStorage.setItem("trueio_admin", JSON.stringify(result.admin))
          setAdmin(result.admin)
          setIsCheckingAuth(false)
          return
        }
      }

      // Then check for existing session
      const stored = sessionStorage.getItem("trueio_admin")
      if (stored) {
        try {
          setAdmin(JSON.parse(stored))
        } catch {
          sessionStorage.removeItem("trueio_admin")
        }
      }
      setIsCheckingAuth(false)
    }
    checkAuth()
  }, [searchParams])

  const refresh = useCallback(async () => {
    setIsLoading(true)
    const data = await getInvestors()
    setInvestors(data)
    setIsLoading(false)
  }, [])

  // Fetch investors when admin is authenticated
  useEffect(() => {
    if (admin) {
      refresh()
    }
  }, [admin, refresh])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setIsLoggingIn(true)

    const result = await verifyAdminLogin(email, password)

    if (result.success && result.admin) {
      sessionStorage.setItem("trueio_admin", JSON.stringify(result.admin))
      setAdmin(result.admin)
    } else {
      setError(result.error || "Invalid credentials")
    }

    setIsLoggingIn(false)
  }

  function handleLogout() {
    sessionStorage.removeItem("trueio_admin")
    setAdmin(null)
    setEmail("")
    setPassword("")
  }

  // Loading state while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <BrandLogo size="sm" />
        </div>
      </div>
    )
  }

  // Login screen
  if (!admin) {
    return (
      <AdminAuroraBackground>
        <div className="min-h-screen flex items-center justify-center px-4 py-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-sm bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg shadow-black/5 border border-white/50 p-8"
          >
            <div className="flex flex-col items-center mb-8">
              <BrandLogo size="sm" />
              <h1 className="text-lg font-medium tracking-tight text-foreground mt-6">
                Admin Sign In
              </h1>
              <p className="text-[13px] text-muted-foreground mt-1">
                Access the investor management portal
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[12px] font-medium text-muted-foreground">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="h-10 text-[14px] bg-white/80 backdrop-blur-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[12px] font-medium text-muted-foreground">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="h-10 text-[14px] bg-white/80 backdrop-blur-sm"
                />
              </div>

              {error && (
                <p className="text-[12px] text-destructive">{error}</p>
              )}

              <Button
                type="submit"
                className="w-full h-10 text-[13px] font-medium"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border/50">
              <a
                href="/"
                className="block text-center text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                Back to Investor Portal
              </a>
            </div>
          </motion.div>
          <Toaster position="bottom-center" />
        </div>
      </AdminAuroraBackground>
    )
  }

  // Loading investors
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-4 h-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
      </div>
    )
  }

  // Admin dashboard
  return (
    <AdminAuroraBackground>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="min-h-screen py-6 px-4"
      >
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg shadow-black/5 border border-white/50 px-6 py-4">
            <AdminHeader adminName={admin.name} onLogout={handleLogout} />

            <main className="py-8 flex flex-col gap-10">
            <FadeIn delay={0.05}>
              <section aria-label="Newsletter updates">
                <UpdatesManager />
              </section>
            </FadeIn>

            <FadeIn delay={0.12}>
              <section aria-label="Investor registry">
                <InvestorTable investors={investors} onRefresh={refresh} />
              </section>
            </FadeIn>

            <FadeIn delay={0.2}>
              <section aria-label="Bulk import">
                <CSVImporter onImport={refresh} />
              </section>
            </FadeIn>

            <FadeIn delay={0.28}>
              <section aria-label="Link distribution">
                <LinkExport investors={investors} />
              </section>
            </FadeIn>

            <FadeIn delay={0.32}>
              <section aria-label="Email recovery">
                <EmailRecovery />
              </section>
            </FadeIn>

            <FadeIn delay={0.4}>
              <footer className="pb-8 text-center flex flex-col items-center gap-2">
                <p className="text-[10px] text-muted-foreground/50 tracking-wide">
                  {"Internal use only \u00B7 TRUE I/O"}
                </p>
                <a
                  href="mailto:ir@trueio.com"
                  className="text-[10px] text-muted-foreground/40 hover:text-muted-foreground transition-colors"
                >
                  Contact Investor Relations
                </a>
              </footer>
            </FadeIn>
            </main>
          </div>
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--card)",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
              fontSize: "12px",
            },
          }}
        />
      </motion.div>
    </AdminAuroraBackground>
  )
}
