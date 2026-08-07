import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

// Email akun tersembunyi -- tidak akan pernah muncul di daftar "Kelola User".
// HARUS SAMA PERSIS dengan email yang dipakai di prisma/create-superadmin.ts
const HIDDEN_EMAILS = ['owner.system@internal.local'];

const userSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  employeeId: z.string().min(3, 'NIP/NIS minimal 3 karakter'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['ADMIN', 'USER']),
});

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const items = await db.user.findMany({
    where: { email: { notIn: HIDDEN_EMAILS } },
    select: { id: true, name: true, email: true, employeeId: true, role: true, isActive: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json({ error: 'Data yang dikirim tidak valid (bukan JSON).' }, { status: 400 });
    }

    const parsed = userSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json({ error: firstIssue.message }, { status: 400 });
    }
    const body = parsed.data;

    const existingEmail = await db.user.findUnique({ where: { email: body.email } });
    if (existingEmail) {
      return NextResponse.json({ error: `Email "${body.email}" sudah dipakai user lain.` }, { status: 400 });
    }
    const existingEmployeeId = await db.user.findUnique({ where: { employeeId: body.employeeId } });
    if (existingEmployeeId) {
      return NextResponse.json({ error: `NIP/NIS "${body.employeeId}" sudah dipakai user lain.` }, { status: 400 });
    }

    const { password, ...rest } = body;
    const passwordHash = await bcrypt.hash(password, 10);
    await db.user.create({ data: { ...rest, passwordHash } });
    return NextResponse.json({ message: 'User berhasil dibuat' });
  } catch (err) {
    console.error('Gagal membuat user:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server saat menyimpan user.' }, { status: 500 });
  }
}
