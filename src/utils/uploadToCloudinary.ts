'use client';

export interface CloudinaryUploadOptions {
  onProgress?: (percent: number) => void;
}

interface SignedUploadResponse {
  cloudName: string;
  apiKey: string;
  folder: string;
  timestamp: number;
  signature: string;
  error?: string;
}

const DIRECT_UPLOAD_THRESHOLD_BYTES = 3.5 * 1024 * 1024; // 3.5MB (safe margin under Vercel's 4.5MB limit)

/**
 * Uploads directly from the browser to Cloudinary using a short-lived server signature.
 * Supports large images & product videos (up to 100MB) with live upload progress and zero Vercel body limits.
 */
async function uploadDirectSigned(
  file: File,
  folderName: string,
  options?: CloudinaryUploadOptions,
): Promise<string> {
  const signRes = await fetch(
    `/api/upload?folder=${encodeURIComponent(folderName)}`,
    {
      method: 'GET',
      cache: 'no-store',
    },
  );

  const signData = (await signRes.json().catch(() => ({}))) as SignedUploadResponse;
  if (!signRes.ok || !signData.signature || !signData.cloudName) {
    throw new Error(
      signData.error || 'Failed to authorize Cloudinary upload.',
    );
  }

  const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
  const endpoint = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signData.apiKey);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', signData.folder);

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = event => {
      if (event.lengthComputable && options?.onProgress) {
        const percent = Math.min(
          99,
          Math.round((event.loaded / event.total) * 100),
        );
        options.onProgress(percent);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}') as {
          secure_url?: string;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
          options?.onProgress?.(100);
          resolve(parsed.secure_url);
        } else {
          reject(
            new Error(
              parsed.error?.message ||
                `Cloudinary upload failed (HTTP ${xhr.status}).`,
            ),
          );
        }
      } catch {
        reject(new Error('Invalid response from Cloudinary.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading to Cloudinary.'));
    };

    xhr.send(formData);
  });
}

/**
 * Uploads any image or video asset to Cloudinary.
 * - Uses signed direct-to-Cloudinary upload for videos, large files (>3.5MB), or when progress tracking is requested.
 * - Uses server-side /api/upload multipart proxy for smaller standard images.
 */
export async function uploadToCloudinary(
  file: File,
  folderName: string = 'uploads',
  options?: CloudinaryUploadOptions,
): Promise<string> {
  const shouldUseDirectSigned =
    file.type.startsWith('video/') ||
    file.size > DIRECT_UPLOAD_THRESHOLD_BYTES ||
    Boolean(options?.onProgress);

  if (shouldUseDirectSigned) {
    return uploadDirectSigned(file, folderName, options);
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folderName);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json().catch(() => ({}))) as {
    secure_url?: string;
    error?: string;
  };

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error || 'Error uploading file to Cloudinary.');
  }

  return data.secure_url;
}
