'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { Editor } from '@tiptap/react';

interface EditorLinkDialogProps {
  editor: Editor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditorLinkDialog({
  editor,
  open,
  onOpenChange,
}: EditorLinkDialogProps) {
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      const existingUrl = editor.getAttributes('link').href || '';
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to, ' ');
      setUrl(existingUrl);
      setText(selectedText);
    }
  }

  const handleSave = () => {
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      onOpenChange(false);
      return;
    }

    const finalUrl =
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('mailto:')
        ? url
        : `https://${url}`;

    if (text && !editor.state.selection.empty) {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: finalUrl, target: '_blank' })
        .run();
    } else if (text) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          marks: [
            {
              type: 'link',
              attrs: { href: finalUrl, target: '_blank' },
            },
          ],
          text: text,
        })
        .run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: finalUrl, target: '_blank' })
        .run();
    }

    onOpenChange(false);
    setUrl('');
    setText('');
  };

  const handleRemove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    onOpenChange(false);
    setUrl('');
    setText('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-110">
        <DialogHeader>
          <DialogTitle>
            {editor.isActive('link') ? 'Edit Link' : 'Insert Link'}
          </DialogTitle>
          <DialogDescription>
            Add a URL to create a link. Leave empty to remove.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="link-text">Link Text</Label>
            <Input
              id="link-text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Display text"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="link-url">URL</Label>
            <Input
              id="link-url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com"
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSave();
                }
              }}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {editor.isActive('link') && (
            <Button variant="destructive" size="sm" onClick={handleRemove}>
              Remove Link
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            {editor.isActive('link') ? 'Update' : 'Insert'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
