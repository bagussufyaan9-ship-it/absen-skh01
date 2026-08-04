import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { toDateOnly } from '@/lib/utils';

export async function GET(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const month = searchParams.get('month');
  let where: any = { userId: user.id };
  if (month) {
    const start = new Date(`${month}-01T00:00:00`);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    where.date = { gte: start, lt: end };
  }
  const items = await db.attendance.findMany({ where, orderBy: { date: 'desc' } });
  const todayRecord = await db.attendance.findUnique({ where: { userId_date: { userId: user.id, date: toDateOnly() } } });
  return NextResponse.json({ items, todayRecord });
}
