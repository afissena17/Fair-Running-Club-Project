import crypto from 'crypto';
import { cookies } from 'next/headers';
import { AccountStatus, MemberCategory, UserRole } from '@prisma/client';
import { prisma } from './db';
import { AppError } from './errors';

export const SESSION_COOKIE_NAME = 'frc_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export interface SessionPayload {
  sub: number;
  role: UserRole;
  exp: number;
}

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  category: MemberCategory | null;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET ?? '';
  if (secret.length < 16) {
    throw new Error('SESSION_SECRET belum dikonfigurasi dengan aman di .env (minimal 16 karakter).');
  }
  return secret;
}

function sign(data: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
}

export function encodeSessionToken(userId: number, role: UserRole): string {
  const payload: SessionPayload = {
    sub: userId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = sign(body);
  return `${body}.${signature}`;
}

export function decodeSessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = sign(body);

  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || !parsed.role || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function createSessionCookie(userId: number, role: UserRole): Promise<void> {
  const token = encodeSessionToken(userId, role);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && (process.env.APP_URL?.startsWith('https://') ?? false),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && (process.env.APP_URL?.startsWith('https://') ?? false),
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = decodeSessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      profile: { select: { category: true } },
    },
  });

  if (!user || user.accountStatus !== AccountStatus.Active) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    category: user.profile?.category ?? null,
  };
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Silakan login terlebih dahulu untuk mengakses fitur ini.');
  }
  return user;
}

export async function requireRole(role: UserRole): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== role) {
    throw new AppError(403, 'FORBIDDEN', 'Anda tidak memiliki hak akses untuk tindakan ini.');
  }
  return user;
}

export function assertOwnership(ownerUserId: number, actor: AuthenticatedUser): void {
  if (actor.role === UserRole.Coach) return;
  if (actor.id !== ownerUserId) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya dapat mengakses data milik Anda sendiri.');
  }
}
