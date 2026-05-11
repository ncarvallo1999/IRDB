"use client"

import { useState, useRef, useCallback } from "react"
import { upsertInvestors } from "@/lib/actions/investors"
import { addInvestorDoc } from "@/lib/actions/investor-docs"
import { formatCurrency, formatNumber } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Upload, FileText, X, Check } from "lucide-react"
import { toast } from "sonner"

interface ParsedRow {
  fullName: string
  email: string
  investmentAmount: number
  totalTokens: number
  tokenValue: number
  portfolio: string
  subscriptionAgreements: string[]
}

/**
 * RFC-4180-aware CSV line splitter.
 * Handles quoted fields that contain commas, e.g. `"980,000.00"`.
 */
function splitCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseCurrencyValue(raw: string): number {
  if (!raw || raw.trim() === "") return 0
  const cleaned = raw.replace(/[$,"]/g, "").trim()
  if (cleaned === "" || cleaned === "-") return 0
  const value = parseFloat(cleaned)
  return isNaN(value) ? 0 : value
}

function findHeader(headers: string[], ...candidates: string[]): number {
  for (const candidate of candidates) {
    const idx = headers.findIndex((h) => h === candidate)
    if (idx !== -1) return idx
  }
  return -1
}

function parseCSV(text: string): ParsedRow[] {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []

  const headerCols = splitCSVLine(lines[0])
  const header = headerCols.map((h) => h.toLowerCase().replace(/^"|"$/g, "").trim())

  // Map headers — try new Webflow format first, then old TNS format as fallback
  const fullNameIdx = findHeader(header, "full name")
  const firstNameIdx = findHeader(header, "first name", "name")
  const lastNameIdx = findHeader(header, "last name")
  const emailIdx = findHeader(header, "email")
  const tokensIdx = findHeader(header, "tokens", "#total tokens")
  const amountIdx = findHeader(header, "investment amount", "inv. amount")
  const valueIdx = findHeader(header, "value", "token value")
  const portfolioIdx = findHeader(header, "companies invested", "portfolio")

  // Find subscription agreement columns (up to 5)
  const subAgreementIdxs: number[] = []
  const saIdx = findHeader(header, "subscription agreement")
  if (saIdx !== -1) subAgreementIdxs.push(saIdx)
  for (let n = 2; n <= 5; n++) {
    const idx = findHeader(header, `subscription agreement ${n}`)
    if (idx !== -1) subAgreementIdxs.push(idx)
  }

  // Must have at least a name and email
  const hasName = fullNameIdx !== -1 || firstNameIdx !== -1
  const hasEmail = emailIdx !== -1
  if (!hasName || !hasEmail) return []

  const rows: ParsedRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const cols = splitCSVLine(line)
    const clean = (idx: number) => idx !== -1 ? (cols[idx] || "").replace(/^"|"$/g, "").trim() : ""

    const email = clean(emailIdx)
    if (!email || !email.includes("@")) continue

    // Build full name
    let fullName = ""
    if (fullNameIdx !== -1) {
      fullName = clean(fullNameIdx)
    }
    if (!fullName && firstNameIdx !== -1) {
      const first = clean(firstNameIdx)
      const last = clean(lastNameIdx)
      fullName = last ? `${first} ${last}`.trim() : first
    }
    if (!fullName) continue

    const investmentAmount = parseCurrencyValue(clean(amountIdx))
    const totalTokens = parseCurrencyValue(clean(tokensIdx))
    const tokenValue = parseCurrencyValue(clean(valueIdx))
    const portfolio = clean(portfolioIdx)

    // Parse subscription agreements (non-empty URLs)
    const subscriptionAgreements = subAgreementIdxs
      .map((idx) => clean(idx))
      .filter((url) => url && (url.startsWith("http://") || url.startsWith("https://")))

    rows.push({
      fullName,
      email,
      investmentAmount,
      totalTokens,
      tokenValue,
      portfolio,
      subscriptionAgreements,
    })
  }
  return rows
}

interface CSVImporterProps {
  onImport: () => void
}

export function CSVImporter({ onImport }: CSVImporterProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [parsed, setParsed] = useState<ParsedRow[] | null>(null)
  const [fileName, setFileName] = useState("")
  const [isImporting, setIsImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file")
      return
    }
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const rows = parseCSV(text)
      if (rows.length === 0) {
        toast.error("No valid rows found. Check CSV headers: Full Name or Name, Email, Investment Amount")
        setParsed(null)
        setFileName("")
        return
      }
      setParsed(rows)
    }
    reader.readAsText(file)
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setIsDragOver(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    setIsDragOver(false)
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  async function handleConfirmImport() {
    if (!parsed) return
    setIsImporting(true)

    const investors = parsed.map((row) => ({
      name: row.fullName,
      email: row.email,
      amount: row.investmentAmount,
      totalTokens: row.totalTokens,
      tokenValue: row.tokenValue,
      portfolio: row.portfolio,
    }))

    const result = await upsertInvestors(investors)

    // Import subscription agreements as investor docs
    let docsImported = 0
    for (const row of parsed) {
      if (row.subscriptionAgreements.length === 0) continue
      const investorId = result.investorIds[row.email.toLowerCase()]
      if (!investorId) continue

      for (let i = 0; i < row.subscriptionAgreements.length; i++) {
        const url = row.subscriptionAgreements[i]
        const docName = i === 0 ? "Subscription Agreement" : `Subscription Agreement ${i + 1}`
        const docResult = await addInvestorDoc({
          investorId,
          name: docName,
          fileUrl: url,
          fileType: "application/pdf",
        })
        if (docResult.success) docsImported++
      }
    }

    const parts: string[] = []
    if (result.added > 0) parts.push(`${result.added} added`)
    if (result.updated > 0) parts.push(`${result.updated} updated`)
    if (docsImported > 0) parts.push(`${docsImported} docs imported`)

    if (result.errors.length > 0) {
      toast.warning(
        `Import completed with ${result.errors.length} errors`,
        { description: result.errors[0] }
      )
    } else {
      toast.success(
        `${parsed.length} investors imported` +
          (parts.length > 0 ? ` (${parts.join(", ")})` : "")
      )
    }

    setParsed(null)
    setFileName("")
    setIsImporting(false)
    onImport()
  }

  function handleClear() {
    setParsed(null)
    setFileName("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const totalAmount = parsed ? parsed.reduce((s, r) => s + r.investmentAmount, 0) : 0
  const totalTokensSum = parsed ? parsed.reduce((s, r) => s + r.totalTokens, 0) : 0
  const totalDocs = parsed ? parsed.reduce((s, r) => s + r.subscriptionAgreements.length, 0) : 0

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
            Bulk Import
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Upload Webflow CSV or compatible format (Full Name, Email, Investment Amount, Subscription Agreements)
          </p>
        </div>
      </div>

      {!parsed ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative rounded-lg border-2 border-dashed cursor-pointer
            transition-all duration-200 ease-out
            flex flex-col items-center justify-center py-10 px-6
            ${
              isDragOver
                ? "border-foreground/30 bg-muted/60"
                : "border-border hover:border-foreground/15 hover:bg-muted/30"
            }
          `}
          role="button"
          tabIndex={0}
          aria-label="Upload CSV file"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
        >
          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
            <Upload className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <p className="text-[13px] font-medium text-foreground">
            Drop CSV here or click to browse
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Webflow export or compatible CSV
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileInput}
            className="hidden"
            aria-hidden="true"
          />
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
              <span className="text-[12px] font-medium text-foreground">{fileName}</span>
              <span className="text-[11px] text-muted-foreground">
                {`\u00B7 ${parsed.length} rows \u00B7 ${formatCurrency(totalAmount, true)} committed \u00B7 ${formatNumber(totalTokensSum)} tokens`}
                {totalDocs > 0 && ` \u00B7 ${totalDocs} docs`}
              </span>
            </div>
            <button
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
              aria-label="Clear import"
              disabled={isImporting}
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Column headers */}
          <div className="flex items-center px-4 py-2 text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/50 bg-muted/10">
            <span className="w-40 shrink-0">Name</span>
            <span className="flex-1 min-w-0">Email</span>
            <span className="w-16 text-center shrink-0">Docs</span>
            <span className="w-24 text-right shrink-0">Tokens</span>
            <span className="w-28 text-right shrink-0">Amount</span>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {parsed.map((row, i) => (
              <div
                key={`${row.email}-${i}`}
                className={`flex items-center px-4 py-2.5 text-[12px] ${
                  i < parsed.length - 1 ? "border-b border-border/50" : ""
                }`}
              >
                <span className="font-medium text-foreground truncate w-40 shrink-0">
                  {row.fullName}
                </span>
                <span className="text-muted-foreground truncate flex-1 min-w-0">{row.email}</span>
                <span className="text-center w-16 shrink-0">
                  {row.subscriptionAgreements.length > 0 ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">
                      <FileText size={10} />
                      {row.subscriptionAgreements.length}
                    </span>
                  ) : (
                    <span className="text-muted-foreground/30">&mdash;</span>
                  )}
                </span>
                <span className="text-muted-foreground tabular-nums w-24 text-right shrink-0">
                  {formatNumber(row.totalTokens)}
                </span>
                <span className="font-medium text-foreground tabular-nums w-28 text-right shrink-0">
                  {formatCurrency(row.investmentAmount)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20">
            <p className="text-[11px] text-muted-foreground">
              Existing emails will be updated, not duplicated
              {totalDocs > 0 && ` \u00B7 ${totalDocs} subscription agreements will be imported as docs`}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="text-[12px] h-8"
                disabled={isImporting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmImport}
                className="text-[12px] h-8 gap-1.5"
                disabled={isImporting}
              >
                {isImporting ? (
                  <div className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
                {isImporting ? "Importing..." : `Import ${parsed.length} Investors`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
