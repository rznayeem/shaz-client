'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Video, Upload, X, Loader2, Link as LinkIcon, Film } from 'lucide-react';
import { cn } from '@/lib/utils';
import { uploadToCloudinary } from '@/utils/uploadToCloudinary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface VideoUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  thumbnailValue?: string | null;
  onThumbnailChange?: (url: string | null) => void;
  folder?: string;
  className?: string;
}

export function VideoUpload({
  value,
  onChange,
  folder = 'shaz_products',
  className,
}: VideoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [directUrlInput, setDirectUrlInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      // Validate video file
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a valid video file (MP4, WebM, etc.).');
        return;
      }

      // Max size warning (e.g. 100MB)
      const maxBytes = 100 * 1024 * 1024;
      if (file.size > maxBytes) {
        toast.error('Video file is too large. Please upload videos under 100MB.');
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);
      try {
        const url = await uploadToCloudinary(file, folder, {
          onProgress: pct => setUploadProgress(pct),
        });
        onChange(url);
        toast.success('Product video uploaded successfully!');
      } catch (error: unknown) {
        console.error('Video upload error:', error);
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to upload video to Cloudinary.';
        toast.error(message);
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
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
      if (file && file.type.startsWith('video/')) {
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

  const handleApplyDirectUrl = () => {
    const trimmed = directUrlInput.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setDirectUrlInput('');
    setIsUrlMode(false);
  };

  // When video is uploaded/set
  if (value) {
    const isEmbed = value.includes('youtube.com') || value.includes('youtu.be') || value.includes('vimeo.com');

    return (
      <div className={cn('space-y-3', className)}>
        <div className="relative w-full max-w-md rounded-xl overflow-hidden border border-border bg-black shadow-md aspect-video">
          {isEmbed ? (
            <iframe
              src={
                value.includes('watch?v=')
                  ? value.replace('watch?v=', 'embed/')
                  : value.includes('youtu.be/')
                    ? value.replace('youtu.be/', 'www.youtube.com/embed/')
                    : value
              }
              title="Product video preview"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={value}
              controls
              playsInline
              className="w-full h-full object-contain"
            />
          )}

          {/* Remove Video Button */}
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-destructive/90 hover:bg-destructive text-white shadow-md transition-transform hover:scale-105 cursor-pointer z-10"
            title="Remove Video"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-mono text-white/90 flex items-center gap-1.5 pointer-events-none">
            <Film className="h-3 w-3 text-primary" />
            Showcase Video Attached
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground break-all truncate max-w-md">
          Source: <span className="font-mono">{value}</span>
        </p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div
        onDragOver={e => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all text-center',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50 bg-muted/20',
          isUploading && 'pointer-events-none opacity-60',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-muted-foreground py-3 w-full max-w-xs">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-xs font-medium">
              Uploading product video to Cloudinary...{' '}
              {uploadProgress > 0 ? `${uploadProgress}%` : ''}
            </p>
            {uploadProgress > 0 && (
              <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
            <p className="text-[11px] text-muted-foreground/80">Please keep this page open</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Video className="h-5 w-5" />
            </div>

            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                Drop your product showcase video here, or{' '}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-primary hover:underline font-bold cursor-pointer"
                >
                  browse video files
                </button>
              </p>
              <p className="text-[11px] text-muted-foreground">
                Supports MP4, WebM, MOV (High resolution, 1080p suggested, under 100MB)
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => inputRef.current?.click()}
                className="h-7 text-xs font-medium"
              >
                <Upload className="h-3 w-3 mr-1" /> Choose File
              </Button>

              <span className="text-[11px] text-muted-foreground">or</span>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsUrlMode(!isUrlMode)}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                <LinkIcon className="h-3 w-3 mr-1" /> Paste URL
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Direct URL input accordion */}
      {isUrlMode && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-background shadow-xs animate-in fade-in duration-200">
          <Input
            value={directUrlInput}
            onChange={e => setDirectUrlInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyDirectUrl();
              }
            }}
            placeholder="https://cdn.example.com/videos/product.mp4 or YouTube link"
            className="h-8 text-xs font-mono"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleApplyDirectUrl}
            className="h-8 text-xs shrink-0"
          >
            Apply
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsUrlMode(false)}
            className="h-8 text-xs"
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
