"use client"

import { getDocuments, type Document } from "@/lib/investor-store"
import { FadeIn } from "./fade-in"
import { FileText, ChevronRight, Receipt, FileSignature, Mail } from "lucide-react"

const TYPE_ICONS: Record<Document["type"], React.ElementType> = {
  report: FileText,
  k1: Receipt,
  agreement: FileSignature,
  update: Mail,
}

const TYPE_LABELS: Record<Document["type"], string> = {
  report: "Quarterly Report",
  k1: "Tax Document",
  agreement: "Legal",
  update: "Investor Update",
}

export function DocumentVault() {
  const documents = getDocuments()

  return (
    <FadeIn delay={0.2}>
      <section className="mt-8 mb-12">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-medium text-foreground">
            Document Vault
          </h3>
          <span className="text-[11px] text-muted-foreground">
            {`${documents.length} documents`}
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
          {documents.map((doc) => {
            const Icon = TYPE_ICONS[doc.type]
            return (
              <button
                key={doc.id}
                className="w-full flex items-center gap-4 px-5 py-4 text-left
                  hover:bg-muted/50 transition-colors group"
                aria-label={`Open ${doc.title}`}
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0
                  group-hover:bg-primary/5 transition-colors">
                  <Icon className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground truncate">
                    {doc.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {TYPE_LABELS[doc.type]}
                    {" \u00B7 "}
                    {doc.date}
                  </p>
                </div>
                <ChevronRight
                  className="w-4 h-4 text-muted-foreground/40 group-hover:text-muted-foreground
                    transition-all group-hover:translate-x-0.5 shrink-0"
                  strokeWidth={1.5}
                />
              </button>
            )
          })}
        </div>
      </section>
    </FadeIn>
  )
}
