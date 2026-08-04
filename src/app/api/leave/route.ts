import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { fileToBuffer } from '@/lib/utils';

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const items = await db.leaveRequest.findMany({
    where: user.role === 'ADMIN' ? {} : { userId: user.id },
    include: { user: { select: { name: true, employeeId: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const formData = await req.formData();
  const proof = formData.get('proof') as File | null;
  let proofPath: string | undefined;
  if (proof && proof.size > 0) {
    const folder = path.join(process.cwd(), 'public', 'uploads', 'proofs');
    await mkdir(folder, { recursive: true });
    const filename = `${user.id}-${Date.now()}-${proof.name.replace(/\s+/g, '-')}`;
    await writeFile(path.join(folder, filename), await fileToBuffer(proof));
    proofPath = `/uploads/proofs/${filename}`;
  }
  await db.leaveRequest.create({
    data: {
      userId: user.id,
      type: String(formData.get('type')) as any,
      title: String(formData.get('title')),
      description: String(formData.get('description')),
      startDate: new Date(String(formData.get('startDate'))),
      endDate: new Date(String(formData.get('endDate'))),
      proofPath,
    },
  });
  return NextResponse.json({ message: 'Pengajuan berhasil dibuat' });
}
