"use client"

import { useState, useEffect, useCallback } from "react"
import { getUpdates, deleteUpdate, type Update } from "@/lib/actions/updates"
import { UpdateEditor } from "./update-editor"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, FileText } from "lucide-react"
import { toast } from "sonner"

type View = "list" | "create" | "edit"

export function UpdatesManager() {
  const [updates, setUpdates] = useState<Update[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>("list")
  const [editingUpdate, setEditingUpdate] = useState<Update | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    const data = await getUpdates("all")
    setUpdates(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  function handleEdit(update: Update) {
    setEditingUpdate(update)
    setView("edit")
  }

  function handleSave() {
    setView("list")
    setEditingUpdate(null)
    refresh()
  }

  function handleCancel() {
    setView("list")
    setEditingUpdate(null)
  }

  async function handleDelete(id: string) {
    const result = await deleteUpdate(id)
    if (result.success) {
      toast.success("Update deleted")
      refresh()
    } else {
      toast.error(result.error || "Failed to delete")
    }
  }

  // Editor view
  if (view === "create" || view === "edit") {
    return (
      <UpdateEditor
        update={view === "edit" ? editingUpdate : null}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    )
  }

  // List view
  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
            Newsletter Updates
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Create and manage investor updates
          </p>
        </div>
        <Button
          size="sm"
          className="h-8 text-[11px] gap-1.5"
          onClick={() => setView("create")}
        >
          <Plus size={13} />
          New Update
        </Button>
      </div>

      {/* List */}
      <div className="rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-4 h-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          </div>
        ) : updates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
              <FileText size={18} className="text-muted-foreground" />
            </div>
            <p className="text-[13px] text-muted-foreground">No updates yet</p>
            <p className="text-[11px] text-muted-foreground/60 mt-0.5">
              Create your first newsletter update
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left text-[11px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-2.5">
                  Title
                </th>
                <th className="text-left text-[11px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-2.5 w-[100px]">
                  Status
                </th>
                <th className="text-left text-[11px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-2.5 w-[120px]">
                  Date
                </th>
                <th className="text-right text-[11px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-2.5 w-[100px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {updates.map((update) => (
                <tr
                  key={update.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-3">
                    <p className="text-[13px] font-medium text-foreground truncate max-w-[300px]">
                      {update.title}
                    </p>
                    {update.excerpt && (
                      <p className="text-[11px] text-muted-foreground truncate max-w-[400px] mt-0.5">
                        {update.excerpt}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={update.status === "published" ? "default" : "secondary"}
                      className={`text-[10px] ${
                        update.status === "published"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                          : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                      }`}
                    >
                      {update.status === "published" ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[12px] text-muted-foreground">
                      {new Date(update.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(update)}
                        className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            type="button"
                            className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-[15px]">
                              Delete &ldquo;{update.title}&rdquo;?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-[13px]">
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="h-9 text-[12px]">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(update.id)}
                              className="h-9 text-[12px] bg-destructive text-white hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
