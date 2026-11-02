import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag, updateTag } from 'next/cache';

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret');
  const expectedSecret = process.env.REVALIDATION_SECRET || process.env.JWT_ACCESS_SECRET;

  if (expectedSecret && secret !== expectedSecret) {
    return NextResponse.json({ message: 'Invalid or missing revalidation secret' }, { status: 401 });
  }

  const tag = req.nextUrl.searchParams.get('tag') || 'products';

  try {
    updateTag(tag);
  } catch {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Fallback
    }
  }

  revalidatePath('/shop', 'layout');
  revalidatePath('/', 'layout');
  revalidatePath('/dashboard/products');

  return NextResponse.json({
    revalidated: true,
    tag,
    now: Date.now(),
  });
}
