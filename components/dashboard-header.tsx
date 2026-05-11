"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { BrandLogo } from "./brand-logo"
import { AccountSettings } from "./account-settings"
import { LogOut, Settings } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

export function DashboardHeader() {
  const { investor, logout } = useAuth()
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <>
      <header className="flex items-center justify-between py-6">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSettingsOpen(true)}
            className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-md hover:bg-muted"
            aria-label="Settings"
          >
            <Settings className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <button
            onClick={logout}
            className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-md hover:bg-muted"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent className="overflow-y-auto w-full sm:max-w-md px-8">
          <SheetHeader>
            <SheetTitle className="sr-only">Account Settings</SheetTitle>
          </SheetHeader>
          <AccountSettings />
        </SheetContent>
      </Sheet>
    </>
  )
}
