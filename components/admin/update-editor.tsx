"use client"

import { useState, useRef, useCallback } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import ImageResize from "tiptap-extension-resize-image"
import LinkExtension from "@tiptap/extension-link"
import TextAlign from "@tiptap/extension-text-align"
import UnderlineExtension from "@tiptap/extension-underline"
import Color from "@tiptap/extension-color"
import { TextStyle } from "@tiptap/extension-text-style"
import Highlight from "@tiptap/extension-highlight"
import { FontFamily } from "@tiptap/extension-font-family"
import { Table as TableExtension } from "@tiptap/extension-table"
import TableRow from "@tiptap/extension-table-row"
import TableCell from "@tiptap/extension-table-cell"
import TableHeader from "@tiptap/extension-table-header"
import Placeholder from "@tiptap/extension-placeholder"
import SubscriptExtension from "@tiptap/extension-subscript"
import SuperscriptExtension from "@tiptap/extension-superscript"
import Youtube from "@tiptap/extension-youtube"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { UpdateEditorToolbar } from "./update-editor-toolbar"
import {
  addUpdate,
  updateUpdate,
  deleteUpdate,
  type Update,
} from "@/lib/actions/updates"
import { toast } from "sonner"
import { sendNewUpdateEmail, getActiveInvestorsForEmail } from "@/lib/email"
import {
  ArrowLeft,
  Upload,
  X,
  Trash2,
  Save,
  Send,
} from "lucide-react"

// Extend TextStyle to support fontSize
const CustomTextStyle = TextStyle.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: (element) => element.style.fontSize || null,
        renderHTML: (attributes) => {
          if (!attributes.fontSize) return {}
          return { style: `font-size: ${attributes.fontSize}` }
        },
      },
    }
  },
})

interface UpdateEditorProps {
  update?: Update | null
  onSave: () => void
  onCancel: () => void
}

export function UpdateEditor({ update, onSave, onCancel }: UpdateEditorProps) {
  const [title, setTitle] = useState(update?.title || "")
  const [coverImage, setCoverImage] = useState(update?.cover_image_url || "")
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        // Disable extensions we configure separately to avoid duplicates
        link: false,
        underline: false,
      }),
      ImageResize.configure({
        allowBase64: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      UnderlineExtension,
      Color,
      CustomTextStyle,
      Highlight.configure({ multicolor: true }),
      FontFamily,
      TableExtension.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({
        placeholder: "Start writing your update...",
      }),
      SubscriptExtension,
      SuperscriptExtension,
      Youtube.configure({
        inline: false,
        width: 640,
        height: 360,
        allowFullscreen: true,
        HTMLAttributes: {
          class: "youtube-embed",
          style: "width: 100%; aspect-ratio: 16/9; height: auto;",
        },
      }),
    ],
    content: update?.content || "",
    editorProps: {
      attributes: {
        class: "focus:outline-none",
      },
    },
  })

  const handleCoverUpload = useCallback(async (file: File) => {
    setUploadingCover(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/upload-update-image", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (data.success && data.url) {
        setCoverImage(data.url)
        toast.success("Cover image uploaded")
      } else {
        toast.error(data.error || "Upload failed")
      }
    } catch {
      toast.error("Upload failed")
    } finally {
      setUploadingCover(false)
    }
  }, [])

  async function notifyActiveInvestors(updateTitle: string) {
    try {
      const activeInvestors = await getActiveInvestorsForEmail()
      let sent = 0
      for (const inv of activeInvestors) {
        await sendNewUpdateEmail({
          to: inv.email,
          name: inv.name,
          magicToken: inv.magic_token,
          updateTitle,
        })
        sent++
      }
      if (sent > 0) {
        toast.success(`Notified ${sent} active investor${sent !== 1 ? "s" : ""}`)
      }
    } catch {
      // Silently fail — don't block the save
    }
  }

  async function handleSave(status: "draft" | "published") {
    if (!title.trim()) {
      toast.error("Title is required")
      return
    }
    if (!editor) return

    setSaving(true)
    const content = editor.getHTML()

    try {
      let success = false

      if (update) {
        const wasAlreadyPublished = update.status === "published"
        const result = await updateUpdate(update.id, {
          title: title.trim(),
          content,
          status,
          cover_image_url: coverImage || null,
          excerpt: null,
        })
        if (result.success) {
          toast.success(status === "published" ? "Update published" : "Draft saved")
          success = true
          // Only notify when first publishing (not re-saving an already published update)
          if (status === "published" && !wasAlreadyPublished) {
            notifyActiveInvestors(title.trim())
          }
          onSave()
        } else {
          toast.error(result.error || "Failed to save")
        }
      } else {
        const result = await addUpdate({
          title: title.trim(),
          content,
          status,
          cover_image_url: coverImage || null,
          excerpt: null,
        })
        if (result.success) {
          toast.success(status === "published" ? "Update published" : "Draft saved")
          success = true
          // Notify active investors on publish
          if (status === "published") {
            notifyActiveInvestors(title.trim())
          }
          onSave()
        } else {
          toast.error(result.error || "Failed to save")
        }
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!update) return
    setSaving(true)
    const result = await deleteUpdate(update.id)
    if (result.success) {
      toast.success("Update deleted")
      onSave()
    } else {
      toast.error(result.error || "Failed to delete")
    }
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Updates
        </button>
        <p className="text-[11px] text-muted-foreground">
          {update ? "Editing update" : "New update"}
        </p>
      </div>

      {/* Title */}
      <div>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Update title"
          className="h-11 text-[16px] font-semibold border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary"
        />
      </div>

      {/* Cover image */}
      <div>
        <Label className="text-[11px] text-muted-foreground font-medium">
          Cover Image (optional)
        </Label>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleCoverUpload(file)
          }}
        />
        {coverImage ? (
          <div className="mt-1 relative group">
            <img
              src={coverImage}
              alt="Cover"
              className="w-full h-40 object-cover rounded-lg border border-border"
            />
            <button
              type="button"
              onClick={() => setCoverImage("")}
              className="absolute top-2 right-2 p-1 bg-black/60 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="mt-1 h-8 text-[11px]"
            disabled={uploadingCover}
            onClick={() => coverInputRef.current?.click()}
          >
            <Upload size={12} className="mr-1.5" />
            {uploadingCover ? "Uploading..." : "Upload Cover"}
          </Button>
        )}
      </div>

      {/* Editor */}
      <div className="border border-border rounded-lg overflow-hidden bg-white max-h-[600px] overflow-y-auto">
        <UpdateEditorToolbar editor={editor} />
        <EditorContent editor={editor} />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          className="h-9 text-[12px] gap-1.5"
          disabled={saving}
          onClick={() => handleSave("draft")}
        >
          <Save size={14} />
          Save Draft
        </Button>
        <Button
          size="sm"
          className="h-9 text-[12px] gap-1.5"
          disabled={saving}
          onClick={() => handleSave("published")}
        >
          <Send size={14} />
          Publish
        </Button>

        <div className="flex-1" />

        {update && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 text-[12px] text-destructive hover:text-destructive gap-1.5"
                disabled={saving}
              >
                <Trash2 size={14} />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-[15px]">
                  Delete this update?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-[13px]">
                  This action cannot be undone. The update will be permanently
                  removed.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-9 text-[12px]">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="h-9 text-[12px] bg-destructive text-white hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  )
}
