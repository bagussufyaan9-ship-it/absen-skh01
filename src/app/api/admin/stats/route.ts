import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const items = await db.attendance.findMany({ include: { user: true }, orderBy: { date: 'desc' }, take: 50 });
  return NextResponse.json({ items });
}
