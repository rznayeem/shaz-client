'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle, LineHeight } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Youtube from '@tiptap/extension-youtube';
import CharacterCount from '@tiptap/extension-character-count';
import Typography from '@tiptap/extension-typography';

import { toast } from 'sonner';
import { EditorToolbar } from './editor-toolbar';
import { uploadToCloudinary } from '@/utils/uploadToCloudinary';
import '@/styles/editor.css';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing...',
  className = '',
  minHeight = '400px',
}: RichTextEditorProps) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInternalUpdate = useRef(false);

  // Cloudinary upload helper for drag-and-drop / paste
  const uploadImage = useCallback(
    async (file: File): Promise<string | null> => {
      try {
        const url = await uploadToCloudinary(file, 'content-images');
        return url;
      } catch (error: unknown) {
        console.error('Image upload error:', error);
        toast.error(
          error instanceof Error ? error.message : 'Failed to upload image.',
        );
        return null;
      }
    },
    [],
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Image.configure({
        inline: true,
        allowBase64: false,
        HTMLAttributes: {
          loading: 'lazy',
        },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      LineHeight.configure({
        types: ['textStyle'],
      }),
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
      Superscript,
      Subscript,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({
        inline: false,
        ccLanguage: 'en',
      }),
      CharacterCount,
      Typography,
    ],
    content: value || '',
    onUpdate: ({ editor: ed }) => {
      isInternalUpdate.current = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onChange(ed.getHTML());
        setTimeout(() => {
          isInternalUpdate.current = false;
        }, 50);
      }, 300);
    },
    editorProps: {
      attributes: {
        class: 'tiptap-content',
        style: `min-height: ${minHeight}`,
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;

        const images = Array.from(files).filter(f =>
          f.type.startsWith('image/'),
        );
        if (images.length === 0) return false;

        event.preventDefault();

        const coordinates = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });

        if (!coordinates) return false;

        const uploadPromises = images.map(image => uploadImage(image));

        Promise.all(uploadPromises).then(urls => {
          const validUrls = urls.filter(Boolean) as string[];
          if (validUrls.length === 0) return;

          const imagesHtml = validUrls
            .map(url => `<img src="${url}" />`)
            .join('');

          editor
            ?.chain()
            .focus()
            .insertContentAt(coordinates.pos, imagesHtml)
            .run();
        });

        return true;
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;

        const images = Array.from(items).filter(item =>
          item.type.startsWith('image/'),
        );
        if (images.length === 0) return false;

        event.preventDefault();

        const uploadPromises = images.map(item => {
          const file = item.getAsFile();
          return file ? uploadImage(file) : Promise.resolve(null);
        });

        Promise.all(uploadPromises).then(urls => {
          const validUrls = urls.filter(Boolean) as string[];
          if (validUrls.length === 0) return;

          const imagesHtml = validUrls
            .map(url => `<img src="${url}" />`)
            .join('');
          editor?.chain().focus().insertContent(imagesHtml).run();
        });

        return true;
      },
    },
  });

  // Sync external value changes (e.g., when editing an existing blog)
  useEffect(() => {
    if (!editor || isInternalUpdate.current) return;

    const editorHTML = editor.getHTML();
    if (
      value !== editorHTML &&
      !(value === '' && editorHTML === '<p></p>')
    ) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  if (!editor) {
    return (
      <div
        className={`rich-text-editor ${className}`}
        style={{ minHeight }}
      >
        <div className="editor-toolbar">
          <div className="h-8 flex items-center text-sm text-muted-foreground px-2">
            Loading editor...
          </div>
        </div>
        <div className="tiptap-content animate-pulse" style={{ minHeight }} />
      </div>
    );
  }

  const charCount = editor.storage.characterCount;

  return (
    <div className={`rich-text-editor ${className}`}>
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
      <div className="editor-character-count">
        <span>{charCount.characters()} characters</span>
        <span>·</span>
        <span>{charCount.words()} words</span>
      </div>
    </div>
  );
}
