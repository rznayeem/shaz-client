import { v2 as cloudinary } from 'cloudinary';

export interface CloudinaryEnvConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

/**
 * Reads and validates server-side Cloudinary credentials.
 * Supports both NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and CLOUDINARY_CLOUD_NAME.
 */
export function getCloudinaryConfig(): CloudinaryEnvConfig {
  const cloudName = (
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    process.env.CLOUDINARY_CLOUD_NAME ||
    ''
  ).trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Missing Cloudinary environment variables (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).',
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret };
}

/**
 * Normalizes upload folders cleanly under a consistent `shaz/` root namespace
 * so SHAZ media stays organized in Cloudinary.
 */
export function sanitizeCloudinaryFolder(rawFolder?: string | null): string {
  const cleaned = (rawFolder || 'uploads')
    .trim()
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  if (!cleaned) return 'shaz/uploads';
  if (cleaned === 'shaz' || cleaned.startsWith('shaz/')) {
    return cleaned;
  }
  return `shaz/${cleaned}`;
}

/**
 * Generates short-lived signed upload parameters for direct browser-to-Cloudinary uploads.
 * Keeps CLOUDINARY_API_SECRET strictly on the server while bypassing Vercel's 4.5MB body limit.
 */
export function createSignedCloudinaryUpload(rawFolder?: string | null) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const folder = sanitizeCloudinaryFolder(rawFolder);
  const timestamp = Math.round(Date.now() / 1000);

  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    apiSecret,
  );

  return {
    cloudName,
    apiKey,
    folder,
    timestamp,
    signature,
  };
}

export { cloudinary };
