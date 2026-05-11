"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { findInvestorByToken, resetInvestorPassword } from "@/lib/actions/investors"
import { toast } from "sonner"
import { Eye, EyeOff, Check } from "lucide-react"

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get("token")

  const [loading, setLoading] = useState(true)
  const [investor, setInvestor] = useState<{ id: string; name: string } | null>(null)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function verifyToken() {
      if (!token) {
        setLoading(false)
        return
      }

      const result = await findInvestorByToken(token)
      if (result) {
        setInvestor({ id: result.id, name: result.name })
      }
      setLoading(false)
    }
    verifyToken()
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    if (!investor) return

    setSaving(true)
    const result = await resetInvestorPassword(investor.id, password)
    
    if (result.success) {
      setSuccess(true)
      toast.success("Password updated successfully")
    } else {
      toast.error(result.error || "Failed to update password")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-5 h-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    )
  }

  if (!token || !investor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <BrandLogo size="md" className="mx-auto mb-8" />
          <h1 className="text-xl font-medium text-foreground mb-2">Invalid Reset Link</h1>
          <p className="text-sm text-muted-foreground mb-6">
            This password reset link is invalid or has expired.
          </p>
          <Button onClick={() => router.push("/")} variant="outline">
            Back to Portal
          </Button>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-xl font-medium text-foreground mb-2">Password Updated</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Your password has been successfully changed.
          </p>
          <Button onClick={() => router.push(`/?token=${token}`)}>
            Continue to Portal
          </Button>
        </div>
      </div>
    )
  }

  const firstName = investor.name.split(" ")[0]

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <BrandLogo size="md" className="mx-auto mb-8" />
        
        <div className="text-center mb-8">
          <h1 className="text-xl font-medium text-foreground mb-1">
            Reset Your Password
          </h1>
          <p className="text-sm text-muted-foreground">
            Hi {firstName}, enter your new password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="password" className="text-[12px]">New Password</Label>
            <div className="relative mt-1.5">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="h-11 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <Label htmlFor="confirmPassword" className="text-[12px]">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="h-11 mt-1.5"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={saving || !password || !confirmPassword}
            className="w-full h-11"
          >
            {saving ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-5 h-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  )
}
