import { NextRequest, NextResponse } from 'next/server';
import type { UploadApiResponse } from 'cloudinary';
import {
  cloudinary,
  createSignedCloudinaryUpload,
  getCloudinaryConfig,
  sanitizeCloudinaryFolder,
} from '@/lib/cloudinary';
import { verifyDashboardAuth } from '@/lib/verify-dashboard-auth';

export const runtime = 'nodejs';

const MAX_PROXY_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB for direct proxy route (larger files use signed direct upload)
const ALLOWED_MIME_PREFIXES = ['image/', 'video/'];

async function requireAdminAuth() {
  const auth = await verifyDashboardAuth();
  if (auth.status !== 'authorized') {
    return NextResponse.json(
      { error: 'Unauthorized. Admin authentication required for uploads.' },
      { status: auth.status === 'forbidden' ? 403 : 401 },
    );
  }
  return null;
}

/**
 * GET /api/upload?folder=shaz_products
 * Returns signed Cloudinary parameters so large images & videos (up to 100MB)
 * upload directly from the browser to Cloudinary without hitting Vercel's 4.5MB payload limit.
 */
export async function GET(req: NextRequest) {
  try {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    const folderParam = req.nextUrl.searchParams.get('folder');
    const signedParams = createSignedCloudinaryUpload(folderParam);

    return NextResponse.json(signedParams, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to initialize Cloudinary upload.';
    console.error('[API /api/upload GET] Signature error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/upload
 * Multipart server-side upload to Cloudinary (supports images & videos via resource_type: "auto").
 */
export async function POST(req: NextRequest) {
  try {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    getCloudinaryConfig();

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = formData.get('folder') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const isAllowedType = ALLOWED_MIME_PREFIXES.some(prefix =>
      file.type.startsWith(prefix),
    );
    if (!isAllowedType) {
      return NextResponse.json(
        { error: 'Unsupported file type. Only image and video files are allowed.' },
        { status: 400 },
      );
    }

    if (file.size > MAX_PROXY_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            'File exceeds server proxy limit (10MB). Use signed direct upload for larger files.',
        },
        { status: 413 },
      );
    }

    const folder = sanitizeCloudinaryFolder(rawFolder);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            resource_type: 'auto',
          },
          (error, uploadResult) => {
            if (error || !uploadResult) {
              reject(error || new Error('Cloudinary returned an empty response.'));
            } else {
              resolve(uploadResult);
            }
          },
        )
        .end(buffer);
    });

    return NextResponse.json(
      {
        secure_url: result.secure_url,
        public_id: result.public_id,
        resource_type: result.resource_type,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
        format: result.format,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to upload file to Cloudinary.';
    console.error('[API /api/upload POST] Cloudinary upload error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * DELETE /api/upload
 * Optional admin helper to delete an uploaded asset from Cloudinary by public_id.
 */
export async function DELETE(req: NextRequest) {
  try {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    getCloudinaryConfig();

    const body = (await req.json().catch(() => null)) as {
      public_id?: string;
      resource_type?: 'image' | 'video' | 'raw';
    } | null;

    if (!body?.public_id || typeof body.public_id !== 'string') {
      return NextResponse.json(
        { error: 'public_id is required.' },
        { status: 400 },
      );
    }

    const result = await cloudinary.uploader.destroy(body.public_id, {
      resource_type: body.resource_type || 'image',
    });

    return NextResponse.json({ success: true, result }, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to delete asset from Cloudinary.';
    console.error('[API /api/upload DELETE] Cloudinary delete error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
