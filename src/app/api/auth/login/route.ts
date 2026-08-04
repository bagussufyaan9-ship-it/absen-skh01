import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { authCookieOptions, AUTH_COOKIE_NAME, signToken, verifyPassword } from '@/lib/auth';

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const user = await db.user.findUnique({ where: { email: body.email } });
    if (!user || !user.isActive) return NextResponse.json({ error: 'Akun tidak ditemukan / nonaktif' }, { status: 401 });
    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) return NextResponse.json({ error: 'Password salah' }, { status: 401 });
    const token = signToken({ userId: user.id, role: user.role, email: user.email, name: user.name });
    const res = NextResponse.json({ redirectTo: user.role === 'ADMIN' ? '/admin' : '/dashboard' });
    res.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ error: 'Format data login tidak valid' }, { status: 400 });
  }
}
