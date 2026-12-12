import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'portfolio_admin_token';

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'dev-fallback-jwt-secret-change-in-production';
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(): Promise<string> {
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

export async function getAdminSession(): Promise<boolean> {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyAdminToken(token);
}

export async function requireAdmin(): Promise<NextResponse | null> {
  const isAdmin = await getAdminSession();
  if (!isAdmin) {
    return NextResponse.json(
      { error: 'Unauthorized. Please sign in to the admin dashboard.' },
      { status: 401 }
    );
  }
  return null;
}
