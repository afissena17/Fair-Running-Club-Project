import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError } from '@/lib/errors';
import { getAuthorizedEvidence } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth();
    const { id } = await context.params;
    const evidenceId = parsePositiveIntId(id, 'ID bukti');
    const file = await getAuthorizedEvidence(evidenceId, actor);

    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        'Content-Type': file.mimeType,
        'Content-Disposition': `inline; filename="${file.fileName.replace(/["\r\n]/g, '')}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
