import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { parseProviderParam } from '@/modules/sportwatch/adapters/factory';
import { completeCallback } from '@/modules/sportwatch/service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const base = (process.env.APP_URL || req.nextUrl.origin).replace(/\/$/, '');
  try {
    const member = await requireRole(UserRole.Member);
    const { provider: rawProvider } = await context.params;
    const provider = parseProviderParam(rawProvider);

    const oauthError = req.nextUrl.searchParams.get('error');
    if (oauthError) {
      return NextResponse.redirect(
        `${base}/member/sportwatch?error=${encodeURIComponent(`Otorisasi ${provider} dibatalkan: ${oauthError}`)}`
      );
    }

    const code = req.nextUrl.searchParams.get('code') ?? '';
    const state = req.nextUrl.searchParams.get('state') ?? '';

    await completeCallback(member.id, provider, code, state);
    return NextResponse.redirect(`${base}/member/sportwatch?connected=${provider}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menghubungkan akun Sportwatch.';
    return NextResponse.redirect(`${base}/member/sportwatch?error=${encodeURIComponent(msg)}`);
  }
}
