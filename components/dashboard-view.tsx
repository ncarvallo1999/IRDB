"use client"

import { motion } from "framer-motion"
import { DashboardHeader } from "./dashboard-header"
import { ProfileHero } from "./profile-hero"
import { ContentTabs } from "./content-tabs"
import { FadeIn } from "./fade-in"

export function DashboardView() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="min-h-screen py-6 px-4"
    >
      <div className="max-w-xl mx-auto">
        {/* Glassmorphism container */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl shadow-black/40 border border-white/10 px-6 py-4">
          <DashboardHeader />
          <ProfileHero />
          <ContentTabs />
          <FadeIn delay={0.2}>
            <footer className="pb-4 pt-4 text-center flex flex-col items-center gap-2">
              <p className="text-[10px] text-muted-foreground/50 tracking-wide">
                {"Confidential \u00B7 For authorized investors only"}
              </p>
            </footer>
          </FadeIn>
        </div>
      </div>
    </motion.div>
  )
}
