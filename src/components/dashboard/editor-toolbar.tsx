"use client";

import { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Superscript,
  Subscript,
  Heading2,
  Heading3,
  Heading4,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  Link as LinkIcon,
  ImagePlus,
  Video,
  Table as TableIcon,
  Undo,
  Redo,
  RemoveFormatting,
  Palette,
  Highlighter,
  Plus,
  Trash2,
  Columns2,
  Rows2,
  Loader2,
  WrapText,
  ChevronsUpDown,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EditorLinkDialog } from "./editor-link-dialog";
import { toast } from "sonner";
import { uploadToCloudinary } from "@/utils/uploadToCloudinary";

interface EditorToolbarProps {
  editor: Editor;
}

const TEXT_COLORS = [
  "#000000", "#434343", "#666666", "#999999",
  "#b7b7b7", "#cccccc", "#d9d9d9", "#ffffff",
  "#980000", "#ff0000", "#ff9900", "#ffff00",
  "#00ff00", "#00ffff", "#4a86e8", "#0000ff",
  "#9900ff", "#ff00ff", "#e6b8af", "#f4cccc",
  "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3",
  "#c9daf8", "#cfe2f3", "#d9d2e9", "#ead1dc",
];

const HIGHLIGHT_COLORS = [
  "#fef08a", "#bef264", "#86efac", "#67e8f9",
  "#93c5fd", "#c4b5fd", "#f9a8d4", "#fca5a5",
  "#fdba74", "#fde047", "#a3e635", "#6ee7b7",
  "#22d3ee", "#60a5fa", "#a78bfa", "#f472b6",
];

function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  tooltip,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  tooltip: string;
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              data-toolbar-btn
              data-active={active}
              onClick={onClick}
              disabled={disabled}
              tabIndex={-1}
            />
          }
        >
          {children}
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const uploadImage = useCallback(
    async (file: File): Promise<string | null> => {
      try {
        const url = await uploadToCloudinary(file, "content-images");
        return url;
      } catch (error: unknown) {
        console.error("Image upload error:", error);
        toast.error(
          error instanceof Error ? error.message : "Failed to upload image."
        );
        return null;
      }
    },
    []
  );

  const handleImageUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      setIsUploading(true);
      const urls: string[] = [];

      // Upload all images first
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) continue;

        const url = await uploadImage(file);
        if (url) urls.push(url);
      }

      // Insert all images together so they group in the same paragraph if inline is true
      if (urls.length > 0) {
        const imagesHtml = urls.map((url) => `<img src="${url}" />`).join("");
        editor.chain().focus().insertContent(imagesHtml).run();
      }

      setIsUploading(false);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    },
    [editor, uploadImage]
  );

  const insertYoutubeVideo = useCallback(() => {
    if (!youtubeUrl.trim()) return;
    editor.commands.setYoutubeVideo({ src: youtubeUrl });
    setYoutubeUrl("");
  }, [editor, youtubeUrl]);

  return (
    <>
      <div className="editor-toolbar">
        {/* Text Formatting */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive("bold")}
            tooltip="Bold (Ctrl+B)"
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive("italic")}
            tooltip="Italic (Ctrl+I)"
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            active={editor.isActive("underline")}
            tooltip="Underline (Ctrl+U)"
          >
            <Underline className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive("strike")}
            tooltip="Strikethrough"
          >
            <Strikethrough className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
            active={editor.isActive("superscript")}
            tooltip="Superscript"
          >
            <Superscript className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleSubscript().run()}
            active={editor.isActive("subscript")}
            tooltip="Subscript"
          >
            <Subscript className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Headings */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            active={editor.isActive("heading", { level: 2 })}
            tooltip="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            active={editor.isActive("heading", { level: 3 })}
            tooltip="Heading 3"
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 4 }).run()
            }
            active={editor.isActive("heading", { level: 4 })}
            tooltip="Heading 4"
          >
            <Heading4 className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Alignment */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().setTextAlign("left").run()
            }
            active={editor.isActive({ textAlign: "left" })}
            tooltip="Align Left"
          >
            <AlignLeft className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().setTextAlign("center").run()
            }
            active={editor.isActive({ textAlign: "center" })}
            tooltip="Align Center"
          >
            <AlignCenter className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().setTextAlign("right").run()
            }
            active={editor.isActive({ textAlign: "right" })}
            tooltip="Align Right"
          >
            <AlignRight className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().setTextAlign("justify").run()
            }
            active={editor.isActive({ textAlign: "justify" })}
            tooltip="Justify"
          >
            <AlignJustify className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Lists */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive("bulletList")}
            tooltip="Bullet List"
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive("orderedList")}
            tooltip="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Block Elements */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            active={editor.isActive("blockquote")}
            tooltip="Blockquote"
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            active={editor.isActive("codeBlock")}
            tooltip="Code Block"
          >
            <Code className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            tooltip="Horizontal Rule"
          >
            <Minus className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Colors */}
        <div className="editor-toolbar-group">
          {/* Text Color */}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  data-toolbar-btn
                  data-active={
                    editor.getAttributes("textStyle").color ? "true" : undefined
                  }
                  tabIndex={-1}
                />
              }
            >
              <Palette className="h-4 w-4" />
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3" align="start">
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Text Color
              </p>
              <div className="editor-color-picker">
                {TEXT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="editor-color-swatch"
                    data-active={
                      editor.getAttributes("textStyle").color === color
                        ? "true"
                        : undefined
                    }
                    style={{ backgroundColor: color }}
                    onClick={() =>
                      editor.chain().focus().setColor(color).run()
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                className="mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                onClick={() => editor.chain().focus().unsetColor().run()}
              >
                Reset Color
              </button>
            </PopoverContent>
          </Popover>

          {/* Highlight Color */}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  data-toolbar-btn
                  data-active={editor.isActive("highlight") ? "true" : undefined}
                  tabIndex={-1}
                />
              }
            >
              <Highlighter className="h-4 w-4" />
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3" align="start">
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Highlight Color
              </p>
              <div className="editor-color-picker">
                {HIGHLIGHT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="editor-color-swatch"
                    style={{ backgroundColor: color }}
                    onClick={() =>
                      editor
                        .chain()
                        .focus()
                        .toggleHighlight({ color })
                        .run()
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                className="mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                onClick={() =>
                  editor.chain().focus().unsetHighlight().run()
                }
              >
                Remove Highlight
              </button>
            </PopoverContent>
          </Popover>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Link */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() => setLinkDialogOpen(true)}
            active={editor.isActive("link")}
            tooltip="Insert Link"
          >
            <LinkIcon className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Media */}
        <div className="editor-toolbar-group">
          {/* Image Upload */}
          <ToolbarButton
            onClick={() => imageInputRef.current?.click()}
            disabled={isUploading}
            tooltip="Upload Image"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
          </ToolbarButton>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleImageUpload(e.target.files)}
          />

          {/* YouTube */}
          <Popover>
            <PopoverTrigger
              render={<button type="button" data-toolbar-btn tabIndex={-1} />}
            >
              <Video className="h-4 w-4" />
            </PopoverTrigger>
            <PopoverContent className="w-80 p-3" align="start">
              <p className="text-xs font-medium text-muted-foreground mb-2">
                YouTube Video URL
              </p>
              <div className="flex gap-2">
                <Input
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="text-sm h-8"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      insertYoutubeVideo();
                    }
                  }}
                />
                <Button
                  size="sm"
                  className="h-8 px-3"
                  onClick={insertYoutubeVideo}
                >
                  Add
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Table */}
        <div className="editor-toolbar-group">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  data-toolbar-btn
                  data-active={editor.isActive("table") ? "true" : undefined}
                  tabIndex={-1}
                />
              }
            >
              <TableIcon className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {!editor.isActive("table") ? (
                <DropdownMenuItem
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                      .run()
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Insert Table (3×3)
                </DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addColumnAfter().run()
                    }
                  >
                    <Columns2 className="h-4 w-4 mr-2" />
                    Add Column After
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addColumnBefore().run()
                    }
                  >
                    <Columns2 className="h-4 w-4 mr-2" />
                    Add Column Before
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addRowAfter().run()
                    }
                  >
                    <Rows2 className="h-4 w-4 mr-2" />
                    Add Row After
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addRowBefore().run()
                    }
                  >
                    <Rows2 className="h-4 w-4 mr-2" />
                    Add Row Before
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().deleteColumn().run()
                    }
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Column
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().deleteRow().run()
                    }
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Row
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() =>
                      editor.chain().focus().deleteTable().run()
                    }
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Table
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Line Height & Spacing */}
        <div className="editor-toolbar-group">
          {/* Line Height */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<button type="button" data-toolbar-btn tabIndex={-1} />}
            >
              <ChevronsUpDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                Line Height
              </p>
              {[
                { label: "Tight (1.0)", value: "1" },
                { label: "Snug (1.25)", value: "1.25" },
                { label: "Normal (1.5)", value: "1.5" },
                { label: "Relaxed (1.75)", value: "1.75" },
                { label: "Loose (2.0)", value: "2" },
                { label: "Extra Loose (2.5)", value: "2.5" },
              ].map((item) => (
                <DropdownMenuItem
                  key={item.value}
                  onClick={() =>
                    editor.chain().focus().setLineHeight(item.value).run()
                  }
                >
                  <span className="flex-1">{item.label}</span>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  editor.chain().focus().unsetLineHeight().run()
                }
              >
                Reset Line Height
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Hard Break (Shift+Enter helper) */}
          <ToolbarButton
            onClick={() => editor.chain().focus().setHardBreak().run()}
            tooltip="Line Break (Shift+Enter)"
          >
            <WrapText className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Utilities */}
        <div className="editor-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            tooltip="Undo (Ctrl+Z)"
          >
            <Undo className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            tooltip="Redo (Ctrl+Y)"
          >
            <Redo className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().clearNodes().unsetAllMarks().run()
            }
            tooltip="Clear Formatting"
          >
            <RemoveFormatting className="h-4 w-4" />
          </ToolbarButton>
        </div>
      </div>

      {/* Link Dialog */}
      <EditorLinkDialog
        editor={editor}
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
      />
    </>
  );
}
