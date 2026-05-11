"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { BrandLogo } from "./brand-logo"
import { ShieldX, ChevronRight, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { verifyPassword, findInvestorByEmail, getInvestorMagicToken } from "@/lib/actions/investors"
import { sendMagicLinkEmail } from "@/lib/email"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"
import Link from "next/link"

interface InvalidViewProps {
  showSignInByDefault?: boolean
}

export function InvalidView({ showSignInByDefault = true }: InvalidViewProps) {
  const { setView, setInvestor } = useAuth()
  const [showSignIn, setShowSignIn] = useState(showSignInByDefault)
  const [showLostLink, setShowLostLink] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [lostEmail, setLostEmail] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const result = await verifyPassword(email, password)

    if (!result.success || !result.investor) {
      setError(result.error || "Invalid email or password")
      setIsLoading(false)
      return
    }

    setInvestor(result.investor)
    setView("dashboard")
  }

  const handleLostLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Check if investor exists and get their magic token
    const investor = await findInvestorByEmail(lostEmail)
    
    if (investor) {
      // Get the magic token
      const tokenResult = await getInvestorMagicToken(investor.id)
      
      if (tokenResult.success && tokenResult.magicToken) {
        // Send the magic link email
        await sendMagicLinkEmail({
          to: investor.email,
          name: investor.name,
          magicToken: tokenResult.magicToken,
        })
      }
    }
    
    // Always show success message for security (don't reveal if email exists)
    toast.success("Check your inbox", {
      description: "If we have your email on file, you'll receive your access link shortly.",
    })
    
    setIsLoading(false)
    setShowLostLink(false)
    setLostEmail("")
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center w-full max-w-xs bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl shadow-black/40 border border-white/10 p-8"
        >
          <div className="flex justify-center mb-6">
            <BrandLogo size="sm" />
          </div>

          <AnimatePresence mode="wait">
            {!showSignIn && !showLostLink ? (
              <motion.div
                key="denied"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-muted mb-5">
                  <ShieldX className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <h1 className="text-lg font-medium tracking-tight text-foreground">
                  Access Denied
                </h1>
                <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
                  This link is invalid or has expired. Please contact your fund administrator for a new invitation.
                </p>
                <a
                  href="mailto:ir@trueio.com"
                  className="inline-block mt-4 text-[11px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                >
                  Contact Support
                </a>

                <div className="mt-10 pt-6 border-t border-border">
                  <button
                    onClick={() => setShowSignIn(true)}
                    className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Already have an account?
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ) : showLostLink ? (
              <motion.div
                key="lost"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-lg font-medium tracking-tight text-foreground">
                  Get Your Access Link
                </h1>
                <p className="text-[13px] text-muted-foreground mt-2 mb-6 leading-relaxed">
                  {"Enter your email address below. We'll send you a link to access your investor portal."}
                </p>

                <form onSubmit={handleLostLink} className="space-y-4">
                  <div className="text-left">
                    <Label htmlFor="lost-email" className="text-[11px] text-muted-foreground">
                      Email Address
                    </Label>
                    <Input
                      id="lost-email"
                      type="email"
                      value={lostEmail}
                      onChange={(e) => setLostEmail(e.target.value)}
                      placeholder="investor@example.com"
                      className="mt-1.5 h-10 text-[13px]"
                      required
                      autoFocus
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-10 text-[13px] font-medium"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : "Email Me My Link"}
                  </Button>
                </form>

                <button
                  onClick={() => {
                    setShowLostLink(false)
                    setLostEmail("")
                  }}
                  className="inline-flex items-center gap-1.5 mt-5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Back to Sign In
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="signin"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-lg font-medium tracking-tight text-foreground">
                  Investor Sign In
                </h1>
                <p className="text-[13px] text-muted-foreground mt-2 mb-6 leading-relaxed">
                  Access your portfolio dashboard
                </p>

                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="text-left">
                    <Label htmlFor="email" className="text-[11px] text-muted-foreground">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError("")
                      }}
                      placeholder="investor@example.com"
                      className="mt-1.5 h-10 text-[13px]"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="text-left">
                    <Label htmlFor="password" className="text-[11px] text-muted-foreground">
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        setError("")
                      }}
                      placeholder="Enter your password"
                      className="mt-1.5 h-10 text-[13px]"
                      required
                    />
                  </div>

                  {error && (
                    <p className="text-[12px] text-destructive text-left">{error}</p>
                  )}

                  <Button
                    type="submit"
                    className="w-full h-10 text-[13px] font-medium"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>

                <div className="flex items-center justify-between mt-5">
                  <a
                    href="mailto:ir@trueio.com"
                    className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Contact Support
                  </a>

                  <button
                    onClick={() => {
                      setShowSignIn(false)
                      setShowLostLink(true)
                      setError("")
                      setEmail("")
                      setPassword("")
                    }}
                    className="text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Email me my link
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Admin link - very subtle, bottom corner */}
      <footer className="py-4 px-6">
        <div className="flex justify-end">
          <Link
            href="/admin"
            className="text-[10px] text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors"
          >
            Admin
          </Link>
        </div>
      </footer>
    </div>
  )
}
