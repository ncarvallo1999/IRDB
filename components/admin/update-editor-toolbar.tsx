"use client"

import { type Editor } from "@tiptap/react"
import { useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Link,
  ImageIcon,
  Table,
  Minus,
  Quote,
  Code,
  Undo2,
  Redo2,
  Palette,
  Highlighter,
  Subscript,
  Superscript,
  Upload,
  Unlink,
  Youtube,
} from "lucide-react"
import { toast } from "sonner"

interface ToolbarProps {
  editor: Editor | null
}

const FONT_FAMILIES = [
  { label: "Default", value: "Inter, system-ui, sans-serif" },
  { label: "Serif", value: "Georgia, Times New Roman, serif" },
  { label: "Mono", value: "Courier New, monospace" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Times", value: "Times New Roman, Times, serif" },
]

const FONT_SIZES = [
  { label: "12", value: "12px" },
  { label: "14", value: "14px" },
  { label: "16", value: "16px" },
  { label: "18", value: "18px" },
  { label: "20", value: "20px" },
  { label: "24", value: "24px" },
  { label: "28", value: "28px" },
  { label: "32", value: "32px" },
  { label: "36", value: "36px" },
  { label: "48", value: "48px" },
]

const TEXT_COLORS = [
  "#000000", "#374151", "#6B7280", "#9CA3AF",
  "#DC2626", "#EA580C", "#D97706", "#CA8A04",
  "#16A34A", "#059669", "#0891B2", "#2563EB",
  "#7C3AED", "#C026D3", "#E11D48", "#FFFFFF",
]

const HIGHLIGHT_COLORS = [
  "transparent", "#FEF9C3", "#FED7AA", "#FECACA",
  "#D1FAE5", "#CFFAFE", "#DBEAFE", "#E9D5FF",
  "#FCE7F3",
]

function ToolbarButton({
  onClick,
  isActive = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded-md transition-colors ${
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      } disabled:opacity-30 disabled:pointer-events-none`}
    >
      {children}
    </button>
  )
}

export function UpdateEditorToolbar({ editor }: ToolbarProps) {
  const [linkUrl, setLinkUrl] = useState("")
  const [linkOpen, setLinkOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [imageOpen, setImageOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [youtubeOpen, setYoutubeOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (!editor) return
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append("file", file)
        const res = await fetch("/api/upload-update-image", {
          method: "POST",
          body: formData,
        })
        const data = await res.json()
        if (data.success && data.url) {
          editor.chain().focus().setImage({ src: data.url }).run()
          toast.success("Image uploaded")
        } else {
          toast.error(data.error || "Upload failed")
        }
      } catch {
        toast.error("Upload failed")
      } finally {
        setUploading(false)
        setImageOpen(false)
        setImageUrl("")
      }
    },
    [editor]
  )

  if (!editor) return null

  const iconSize = 15

  return (
    <div className="border-b border-border bg-muted/30 px-3 py-2 flex flex-wrap items-center gap-0.5 sticky top-0 z-10 backdrop-blur-sm">
      {/* History */}
      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title="Undo"
      >
        <Undo2 size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title="Redo"
      >
        <Redo2 size={iconSize} />
      </ToolbarButton>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Block type */}
      <Select
        value={
          editor.isActive("heading", { level: 1 })
            ? "h1"
            : editor.isActive("heading", { level: 2 })
              ? "h2"
              : editor.isActive("heading", { level: 3 })
                ? "h3"
                : editor.isActive("heading", { level: 4 })
                  ? "h4"
                  : "paragraph"
        }
        onValueChange={(val) => {
          if (val === "paragraph") {
            editor.chain().focus().setParagraph().run()
          } else {
            const level = parseInt(val.replace("h", "")) as 1 | 2 | 3 | 4
            editor.chain().focus().toggleHeading({ level }).run()
          }
        }}
      >
        <SelectTrigger className="h-7 w-[110px] text-[11px] border-0 bg-transparent">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="paragraph" className="text-[12px]">Paragraph</SelectItem>
          <SelectItem value="h1" className="text-[12px] font-bold">Heading 1</SelectItem>
          <SelectItem value="h2" className="text-[12px] font-semibold">Heading 2</SelectItem>
          <SelectItem value="h3" className="text-[12px] font-medium">Heading 3</SelectItem>
          <SelectItem value="h4" className="text-[12px]">Heading 4</SelectItem>
        </SelectContent>
      </Select>

      {/* Font family */}
      <Select
        value={editor.getAttributes("textStyle").fontFamily || FONT_FAMILIES[0].value}
        onValueChange={(val) => {
          editor.chain().focus().setFontFamily(val).run()
        }}
      >
        <SelectTrigger className="h-7 w-[90px] text-[11px] border-0 bg-transparent">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_FAMILIES.map((f) => (
            <SelectItem key={f.value} value={f.value} className="text-[12px]">
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Font size */}
      <Select
        value={editor.getAttributes("textStyle").fontSize || "14px"}
        onValueChange={(val) => {
          editor.chain().focus().setMark("textStyle", { fontSize: val }).run()
        }}
      >
        <SelectTrigger className="h-7 w-[60px] text-[11px] border-0 bg-transparent">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_SIZES.map((s) => (
            <SelectItem key={s.value} value={s.value} className="text-[12px]">
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Inline formatting */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive("bold")}
        title="Bold"
      >
        <Bold size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive("italic")}
        title="Italic"
      >
        <Italic size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive("underline")}
        title="Underline"
      >
        <Underline size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive("strike")}
        title="Strikethrough"
      >
        <Strikethrough size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleSubscript().run()}
        isActive={editor.isActive("subscript")}
        title="Subscript"
      >
        <Subscript size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleSuperscript().run()}
        isActive={editor.isActive("superscript")}
        title="Superscript"
      >
        <Superscript size={iconSize} />
      </ToolbarButton>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Text color */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Text color"
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Palette size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <p className="text-[11px] font-medium text-muted-foreground mb-2">Text Color</p>
          <div className="grid grid-cols-8 gap-1">
            {TEXT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => editor.chain().focus().setColor(color).run()}
                className="w-6 h-6 rounded-sm border border-border hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetColor().run()}
            className="mt-2 text-[11px] text-muted-foreground hover:text-foreground"
          >
            Reset color
          </button>
        </PopoverContent>
      </Popover>

      {/* Highlight */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Highlight"
            className={`p-1.5 rounded-md transition-colors ${
              editor.isActive("highlight")
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Highlighter size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <p className="text-[11px] font-medium text-muted-foreground mb-2">Highlight</p>
          <div className="grid grid-cols-5 gap-1">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => {
                  if (color === "transparent") {
                    editor.chain().focus().unsetHighlight().run()
                  } else {
                    editor.chain().focus().toggleHighlight({ color }).run()
                  }
                }}
                className="w-6 h-6 rounded-sm border border-border hover:scale-110 transition-transform"
                style={{ backgroundColor: color === "transparent" ? "white" : color }}
                title={color === "transparent" ? "None" : color}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Alignment */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        isActive={editor.isActive({ textAlign: "left" })}
        title="Align left"
      >
        <AlignLeft size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        isActive={editor.isActive({ textAlign: "center" })}
        title="Align center"
      >
        <AlignCenter size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        isActive={editor.isActive({ textAlign: "right" })}
        title="Align right"
      >
        <AlignRight size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        isActive={editor.isActive({ textAlign: "justify" })}
        title="Justify"
      >
        <AlignJustify size={iconSize} />
      </ToolbarButton>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive("bulletList")}
        title="Bullet list"
      >
        <List size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive("orderedList")}
        title="Numbered list"
      >
        <ListOrdered size={iconSize} />
      </ToolbarButton>

      {/* Indent */}
      <ToolbarButton
        onClick={() => {
          if (editor.isActive("listItem")) {
            editor.chain().focus().sinkListItem("listItem").run()
          }
        }}
        disabled={!editor.isActive("listItem")}
        title="Increase indent"
      >
        <Indent size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => {
          if (editor.isActive("listItem")) {
            editor.chain().focus().liftListItem("listItem").run()
          }
        }}
        disabled={!editor.isActive("listItem")}
        title="Decrease indent"
      >
        <Outdent size={iconSize} />
      </ToolbarButton>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Insert: Link */}
      <Popover open={linkOpen} onOpenChange={setLinkOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Insert link"
            className={`p-1.5 rounded-md transition-colors ${
              editor.isActive("link")
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Link size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" align="start">
          <p className="text-[11px] font-medium text-muted-foreground mb-2">Link URL</p>
          <div className="flex gap-2">
            <Input
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="h-8 text-[12px]"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  if (linkUrl) {
                    editor
                      .chain()
                      .focus()
                      .setLink({ href: linkUrl, target: "_blank" })
                      .run()
                    setLinkUrl("")
                    setLinkOpen(false)
                  }
                }
              }}
            />
            <Button
              size="sm"
              className="h-8 text-[11px] px-3"
              onClick={() => {
                if (linkUrl) {
                  editor
                    .chain()
                    .focus()
                    .setLink({ href: linkUrl, target: "_blank" })
                    .run()
                  setLinkUrl("")
                  setLinkOpen(false)
                }
              }}
            >
              Set
            </Button>
          </div>
          {editor.isActive("link") && (
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().unsetLink().run()
                setLinkOpen(false)
              }}
              className="mt-2 flex items-center gap-1 text-[11px] text-destructive hover:underline"
            >
              <Unlink size={12} /> Remove link
            </button>
          )}
        </PopoverContent>
      </Popover>

      {/* Insert: Image */}
      <Popover open={imageOpen} onOpenChange={setImageOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Insert image"
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ImageIcon size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" align="start">
          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground mb-2">Upload Image</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleImageUpload(file)
                }}
              />
              <Button
                variant="outline"
                size="sm"
                className="w-full h-8 text-[11px]"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={12} className="mr-1.5" />
                {uploading ? "Uploading..." : "Choose File"}
              </Button>
            </div>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-[10px]">
                <span className="bg-popover px-2 text-muted-foreground">or</span>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground mb-2">Image URL</p>
              <div className="flex gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-8 text-[12px]"
                />
                <Button
                  size="sm"
                  className="h-8 text-[11px] px-3"
                  onClick={() => {
                    if (imageUrl) {
                      editor.chain().focus().setImage({ src: imageUrl }).run()
                      setImageUrl("")
                      setImageOpen(false)
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Insert: YouTube */}
      <Popover open={youtubeOpen} onOpenChange={setYoutubeOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Embed YouTube video"
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Youtube size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" align="start">
          <p className="text-[11px] font-medium text-muted-foreground mb-2">YouTube URL</p>
          <div className="flex gap-2">
            <Input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="h-8 text-[12px]"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  if (youtubeUrl) {
                    editor
                      .chain()
                      .focus()
                      .setYoutubeVideo({ src: youtubeUrl })
                      .run()
                    setYoutubeUrl("")
                    setYoutubeOpen(false)
                  }
                }
              }}
            />
            <Button
              size="sm"
              className="h-8 text-[11px] px-3"
              onClick={() => {
                if (youtubeUrl) {
                  editor
                    .chain()
                    .focus()
                    .setYoutubeVideo({ src: youtubeUrl })
                    .run()
                  setYoutubeUrl("")
                  setYoutubeOpen(false)
                }
              }}
            >
              Embed
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Insert: Table */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Insert table"
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Table size={iconSize} />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start">
          <p className="text-[11px] font-medium text-muted-foreground mb-2">Insert Table</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px]"
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                  .run()
              }}
            >
              3 x 3
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px]"
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows: 4, cols: 4, withHeaderRow: true })
                  .run()
              }}
            >
              4 x 4
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px]"
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows: 5, cols: 5, withHeaderRow: true })
                  .run()
              }}
            >
              5 x 5
            </Button>
          </div>
          {editor.isActive("table") && (
            <div className="mt-2 flex gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[10px]"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
              >
                + Col
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[10px]"
                onClick={() => editor.chain().focus().addRowAfter().run()}
              >
                + Row
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[10px] text-destructive"
                onClick={() => editor.chain().focus().deleteTable().run()}
              >
                Delete
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {/* Insert: HR, Blockquote, Code */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        title="Horizontal rule"
      >
        <Minus size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive("blockquote")}
        title="Blockquote"
      >
        <Quote size={iconSize} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        isActive={editor.isActive("codeBlock")}
        title="Code block"
      >
        <Code size={iconSize} />
      </ToolbarButton>
    </div>
  )
}
