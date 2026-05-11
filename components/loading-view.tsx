"use client"

import { motion } from "framer-motion"
import { BrandLogo } from "./brand-logo"

export function LoadingView() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-5"
      >
        <BrandLogo size="sm" />
        <div className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin" />
        <p className="text-[11px] text-muted-foreground tracking-wide">Verifying access</p>
      </motion.div>
    </div>
  )
}
