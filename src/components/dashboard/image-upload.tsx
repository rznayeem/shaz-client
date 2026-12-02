'use client';

import { useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { uploadToCloudinary } from '@/utils/uploadToCloudinary';

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
  className?: string;
  label?: string;
}

export function ImageUpload({
  value,
  onChange,
  folder = 'uploads',
  className,
  label = 'Drag & drop an image here, or click to select',
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file (JPG, PNG, WebP, etc.).');
        return;
      }

      if (file.size > MAX_IMAGE_BYTES) {
        toast.error('Image is too large. Please upload images under 15MB.');
        return;
      }

      setIsUploading(true);
      try {
        const url = await uploadToCloudinary(file, folder);
        onChange(url);
      } catch (error: unknown) {
        console.error('Cloudinary image upload error:', error);
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to upload image to Cloudinary.';
        toast.error(message);
      } finally {
        setIsUploading(false);
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      }
    },
    [folder, onChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) {
        handleUpload(file);
      }
    },
    [handleUpload],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleUpload(file);
      }
    },
    [handleUpload],
  );

  if (value) {
    return (
      <div className={cn('relative w-fit', className)}>
        <Image
          src={value}
          alt="Uploaded image"
          width={160}
          height={160}
          className="w-40 h-40 object-cover rounded-lg border"
        />
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white shadow-sm transition-transform hover:scale-110"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={e => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'flex h-24 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed transition-colors',
        isDragging
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 hover:border-muted-foreground/50',
        isUploading && 'pointer-events-none opacity-60',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      {isUploading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Uploading...
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Upload className="h-4 w-4" />
          {label}
        </div>
      )}
    </div>
  );
}
