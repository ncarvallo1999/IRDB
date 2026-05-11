"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  getInvestorDocs,
  addInvestorDoc,
  deleteInvestorDoc,
  type InvestorDoc,
} from "@/lib/actions/investor-docs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Upload, Trash2, FileText, File, Image, Sheet, Link, Plus, X } from "lucide-react"
import { toast } from "sonner"

interface InvestorDocsManagerProps {
  investorId: string
}

function getFileIcon(doc: InvestorDoc) {
  const { file_type, file_url } = doc
  // URL-based docs (external links)
  if (file_url.startsWith("http://") || file_url.startsWith("https://")) {
    if (file_url.endsWith(".pdf") || file_type === "application/pdf")
      return <FileText size={14} className="text-red-500" />
    return <Link size={14} className="text-blue-500" />
  }
  // Uploaded files
  if (!file_type) return <File size={14} className="text-muted-foreground" />
  if (file_type.startsWith("image/")) return <Image size={14} className="text-blue-500" />
  if (file_type === "application/pdf") return <FileText size={14} className="text-red-500" />
  if (file_type.includes("spreadsheet") || file_type.includes("excel") || file_type === "text/csv")
    return <Sheet size={14} className="text-green-500" />
  return <FileText size={14} className="text-muted-foreground" />
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace("www.", "")
  } catch {
    return ""
  }
}

export function InvestorDocsManager({ investorId }: InvestorDocsManagerProps) {
  const [docs, setDocs] = useState<InvestorDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlName, setUrlName] = useState("")
  const [urlValue, setUrlValue] = useState("")
  const [addingUrl, setAddingUrl] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const refresh = useCallback(async () => {
    const data = await getInvestorDocs(investorId)
    setDocs(data)
    setLoading(false)
  }, [investorId])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleUpload(file: File) {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/upload-investor-doc", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()

      if (!data.success || !data.url) {
        toast.error(data.error || "Upload failed")
        return
      }

      const result = await addInvestorDoc({
        investorId,
        name: file.name,
        fileUrl: data.url,
        fileType: file.type || null,
        fileSize: file.size || null,
      })

      if (result.success) {
        toast.success("Document uploaded")
        refresh()
      } else {
        toast.error(result.error || "Failed to save document")
      }
    } catch {
      toast.error("Upload failed")
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  async function handleAddUrl() {
    if (!urlValue.trim()) {
      toast.error("URL is required")
      return
    }
    if (!urlValue.startsWith("http://") && !urlValue.startsWith("https://")) {
      toast.error("Please enter a valid URL starting with http:// or https://")
      return
    }

    setAddingUrl(true)
    const name = urlName.trim() || getDomain(urlValue) || "Document"
    const result = await addInvestorDoc({
      investorId,
      name,
      fileUrl: urlValue.trim(),
      fileType: urlValue.endsWith(".pdf") ? "application/pdf" : null,
    })

    if (result.success) {
      toast.success("Document added")
      setUrlName("")
      setUrlValue("")
      setShowUrlInput(false)
      refresh()
    } else {
      toast.error(result.error || "Failed to add document")
    }
    setAddingUrl(false)
  }

  async function handleDelete(doc: InvestorDoc) {
    const result = await deleteInvestorDoc(doc.id)
    if (result.success) {
      toast.success("Document removed")
      refresh()
    } else {
      toast.error(result.error || "Failed to delete")
    }
  }

  return (
    <div>
      <Separator className="my-4" />

      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
          Documents
        </p>
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.gif,.webp,.doc,.docx,.xls,.xlsx,.csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleUpload(file)
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={12} />
            {uploading ? "Uploading..." : "File"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5"
            onClick={() => setShowUrlInput(!showUrlInput)}
          >
            <Link size={12} />
            URL
          </Button>
        </div>
      </div>

      {/* URL input form */}
      {showUrlInput && (
        <div className="mb-3 p-3 rounded-md border border-border bg-muted/20 space-y-2">
          <Input
            value={urlName}
            onChange={(e) => setUrlName(e.target.value)}
            placeholder="Document name (optional)"
            className="h-8 text-[12px]"
          />
          <div className="flex gap-2">
            <Input
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://..."
              className="h-8 text-[12px] flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddUrl()
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              className="h-8 text-[11px] px-3"
              disabled={addingUrl}
              onClick={handleAddUrl}
            >
              <Plus size={12} className="mr-1" />
              Add
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2"
              onClick={() => { setShowUrlInput(false); setUrlName(""); setUrlValue("") }}
            >
              <X size={14} />
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-4">
          <div className="w-3.5 h-3.5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        </div>
      ) : docs.length === 0 ? (
        <p className="text-[12px] text-muted-foreground/60 text-center py-4">
          No documents assigned to this investor
        </p>
      ) : (
        <div className="space-y-1.5">
          {docs.map((doc) => {
            const isExternal = doc.file_url.startsWith("http://") || doc.file_url.startsWith("https://")
            const domain = isExternal ? getDomain(doc.file_url) : ""

            return (
              <div
                key={doc.id}
                className="flex items-center gap-2.5 px-3 py-2 rounded-md border border-border bg-muted/20 group"
              >
                {getFileIcon(doc)}
                <div className="flex-1 min-w-0">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] font-medium text-foreground hover:text-primary truncate block transition-colors"
                  >
                    {doc.name}
                  </a>
                  <p className="text-[10px] text-muted-foreground/50">
                    {isExternal && domain && (
                      <span className="text-blue-400">{domain}</span>
                    )}
                    {isExternal && domain && (doc.file_size || doc.created_at) ? " \u00B7 " : ""}
                    {formatFileSize(doc.file_size)}
                    {doc.file_size && doc.created_at ? " \u00B7 " : ""}
                    {new Date(doc.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  className="p-1 rounded-sm text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                  title="Remove document"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
