"use client"

import { useState, useEffect, useMemo } from "react"
import DOMPurify from "dompurify"
import { FadeIn } from "./fade-in"
import { useAuth } from "@/lib/auth-context"
import { getUpdates, type Update } from "@/lib/actions/updates"
import { getDocs, type Doc } from "@/lib/actions/docs"
import { getInvestorDocs, type InvestorDoc } from "@/lib/actions/investor-docs"
import { FileText, ExternalLink, ChevronDown, ChevronUp } from "lucide-react"

type TabId = "updates" | "docs"

const ALLOWED_TAGS = [
  "p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li", "a", "img", "blockquote", "pre", "code", "table", "thead",
  "tbody", "tr", "th", "td", "hr", "span", "sub", "sup", "div", "iframe",
]

const ALLOWED_ATTR = [
  "href", "src", "alt", "title", "target", "rel", "class", "style",
  "colspan", "rowspan", "width", "height",
  "allowfullscreen", "frameborder", "allow", "data-youtube-video",
]

function SanitizedHTML({ html }: { html: string }) {
  const clean = useMemo(
    () => {
      const sanitized = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [...ALLOWED_TAGS, "iframe"],
        ALLOWED_ATTR: [...ALLOWED_ATTR, "allowfullscreen", "frameborder", "allow", "data-youtube-video"],
        ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
      })
      // Post-sanitize: remove any iframes that aren't YouTube
      const div = document.createElement("div")
      div.innerHTML = sanitized
      div.querySelectorAll("iframe").forEach((iframe) => {
        const src = iframe.getAttribute("src") || ""
        if (!src.includes("youtube.com/") && !src.includes("youtube-nocookie.com/")) {
          iframe.remove()
        }
      })
      return div.innerHTML
    },
    [html]
  )
  return (
    <div
      className="update-content"
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}

function UpdateCard({ update }: { update: Update }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="p-4 bg-card border border-border rounded-lg">
      {update.cover_image_url && (
        <img
          src={update.cover_image_url}
          alt=""
          className="w-full h-36 object-cover rounded-md mb-3"
        />
      )}
      <h3 className="text-[14px] font-medium text-foreground mb-1">
        {update.title}
      </h3>
      <div className="relative">
        <div
          className={`overflow-hidden transition-all duration-300 ${
            expanded ? "max-h-none" : "max-h-[120px]"
          }`}
        >
          <SanitizedHTML html={update.content} />
        </div>
        {!expanded && (
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        )}
      </div>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 mt-2 text-[11px] font-medium text-primary hover:text-primary/80 transition-colors"
      >
        {expanded ? (
          <>
            Show less <ChevronUp size={12} />
          </>
        ) : (
          <>
            Read more <ChevronDown size={12} />
          </>
        )}
      </button>
      <p className="text-[11px] text-muted-foreground/60 mt-2">
        {new Date(update.created_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>
    </div>
  )
}

// Unified doc item for both global and per-investor docs
function DocItem({ name, fileUrl, date }: { name: string; fileUrl: string; date: string }) {
  return (
    <a
      href={fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors group"
    >
      <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center">
        <FileText className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-foreground truncate">
          {name}
        </p>
        <p className="text-[11px] text-muted-foreground/60">
          {new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>
      <ExternalLink className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" strokeWidth={1.5} />
    </a>
  )
}

export function ContentTabs() {
  const { investor } = useAuth()
  const [activeTab, setActiveTab] = useState<TabId>("updates")
  const [updates, setUpdates] = useState<Update[]>([])
  const [docs, setDocs] = useState<Doc[]>([])
  const [myDocs, setMyDocs] = useState<InvestorDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const promises: [Promise<Update[]>, Promise<Doc[]>, Promise<InvestorDoc[]>?] = [
        getUpdates("published"),
        getDocs(),
      ]

      // Fetch investor-specific docs if we have an investor
      if (investor?.id) {
        promises.push(getInvestorDocs(investor.id))
      }

      const results = await Promise.all(promises)
      setUpdates(results[0])
      setDocs(results[1])
      if (results[2]) setMyDocs(results[2])
      setLoading(false)
    }
    fetchData()
  }, [investor?.id])

  const tabs: { id: TabId; label: string }[] = [
    { id: "updates", label: "Updates" },
    { id: "docs", label: "Docs" },
  ]

  const hasMyDocs = myDocs.length > 0
  const hasGlobalDocs = docs.length > 0
  const hasAnyDocs = hasMyDocs || hasGlobalDocs

  return (
    <FadeIn delay={0.12}>
      <div className="border-b border-border">
        <nav className="flex gap-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 text-[13px] font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="py-6 min-h-[200px]">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-4 h-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === "updates" && (
              <div className="space-y-4">
                {updates.length === 0 ? (
                  <p className="text-[13px] text-muted-foreground py-8 text-center">
                    No updates yet
                  </p>
                ) : (
                  updates.map((update) => (
                    <UpdateCard key={update.id} update={update} />
                  ))
                )}
              </div>
            )}

            {activeTab === "docs" && (
              <div className="space-y-2">
                {!hasAnyDocs ? (
                  <p className="text-[13px] text-muted-foreground py-8 text-center">
                    No documents yet
                  </p>
                ) : (
                  <>
                    {/* Per-investor documents */}
                    {hasMyDocs && (
                      <div className="space-y-2">
                        {(hasMyDocs && hasGlobalDocs) && (
                          <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium pb-1">
                            Your Documents
                          </p>
                        )}
                        {myDocs.map((doc) => (
                          <DocItem
                            key={doc.id}
                            name={doc.name}
                            fileUrl={doc.file_url}
                            date={doc.created_at}
                          />
                        ))}
                      </div>
                    )}

                    {/* Global documents */}
                    {hasGlobalDocs && (
                      <div className="space-y-2">
                        {(hasMyDocs && hasGlobalDocs) && (
                          <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium pt-3 pb-1">
                            General Documents
                          </p>
                        )}
                        {docs.map((doc) => (
                          <DocItem
                            key={doc.id}
                            name={doc.name}
                            fileUrl={doc.file_url}
                            date={doc.created_at}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </FadeIn>
  )
}
