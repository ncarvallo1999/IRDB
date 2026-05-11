"use client"

import { BrandLogo } from "@/components/brand-logo"
import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AdminHeaderProps {
  adminName?: string
  onLogout?: () => void
}

export function AdminHeader({ adminName, onLogout }: AdminHeaderProps) {
  return (
    <header className="flex items-center justify-between py-6 border-b border-border">
      <div className="flex items-center gap-3">
        <BrandLogo size="sm" />
        <span className="text-[11px] text-muted-foreground font-medium tracking-wide px-2 py-0.5 rounded-full bg-muted">
          Admin
        </span>
      </div>
      {adminName && onLogout && (
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-muted-foreground">
            {adminName}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-[11px] h-7 px-2 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-3 h-3" strokeWidth={1.5} />
            Sign Out
          </Button>
        </div>
      )}
    </header>
  )
}
