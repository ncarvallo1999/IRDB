"use client"

import { useState } from "react"
import type { InvestorPublic } from "@/lib/actions/investors"
import { Button } from "@/components/ui/button"
import { Copy, Download, Check, FileSpreadsheet } from "lucide-react"
import { toast } from "sonner"

interface LinkExportProps {
  investors: InvestorPublic[]
}

function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin
  }
  return ""
}

export function LinkExport({ investors }: LinkExportProps) {
  const [copied, setCopied] = useState(false)

  function generateExportText(): string {
    const base = getBaseUrl()
    const lines = investors.map(
      (inv) => `${inv.name} <${inv.email}>\n${base}/?token=${inv.token}`
    )
    return lines.join("\n\n")
  }

  function handleCopyAll() {
    const text = generateExportText()
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("All links copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const text = generateExportText()
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "investor-links.txt"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("File downloaded")
  }

  function handleDownloadCSV() {
    window.open("/api/admin/export-links", "_blank")
    toast.success("CSV export started")
  }

  if (investors.length === 0) return null

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
            Link Distribution
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Export all magic links for email distribution
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <div className="px-4 py-3 border-b border-border">
          <pre className="text-[11px] text-muted-foreground font-mono leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap">
            {investors.slice(0, 3).map((inv) => (
              <span key={inv.token}>
                {`${inv.name} <${inv.email}>`}
                {"\n"}
                {`${getBaseUrl()}/?token=${inv.token}`}
                {"\n\n"}
              </span>
            ))}
            {investors.length > 3 && (
              <span className="text-muted-foreground/50">
                {`... and ${investors.length - 3} more`}
              </span>
            )}
          </pre>
        </div>
        <div className="flex items-center gap-2 px-4 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            className="text-[12px] h-8 gap-1.5"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
            {copied ? "Copied" : "Copy All Links"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="text-[12px] h-8 gap-1.5"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            Download .txt
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleDownloadCSV}
            className="text-[12px] h-8 gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={1.5} />
            Export Full CSV
          </Button>
        </div>
      </div>
    </div>
  )
}
