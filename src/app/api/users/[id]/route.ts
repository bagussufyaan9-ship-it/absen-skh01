import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

// Sama persis dengan yang ada di src/app/api/users/route.ts
const HIDDEN_EMAILS = ['owner.system@internal.local'];

const updateSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  employeeId: z.string().min(3).optional(),
  role: z.enum(['ADMIN', 'USER']).optional(),
  password: z.string().min(6).optional().or(z.literal('')),
  isActive: z.boolean().optional(),
});

async function isProtected(id: string) {
  const target = await db.user.findUnique({ where: { id }, select: { email: true } });
  return target ? HIDDEN_EMAILS.includes(target.email) : false;
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  if (await isProtected(id)) {
    return NextResponse.json({ error: 'User tidak ditemukan.' }, { status: 404 });
  }

  try {
    const body = updateSchema.parse(await req.json());
    const { password, ...rest } = body;
    const data: Record<string, unknown> = { ...rest };
    if (password) data.passwordHash = await bcrypt.hash(password, 10);
    await db.user.update({ where: { id }, data });
    return NextResponse.json({ message: 'User berhasil diperbarui' });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui user. Pastikan email/NIP unik.' }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  if (await isProtected(id)) {
    return NextResponse.json({ error: 'User tidak ditemukan.' }, { status: 404 });
  }

  await db.user.delete({ where: { id } });
  return NextResponse.json({ message: 'User dihapus' });
}
