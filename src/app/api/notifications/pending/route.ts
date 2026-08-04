import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { REMINDER_TIME } from '@/lib/constants';
import { getNowMinutes, parseTimeToMinutes, toDateOnly } from '@/lib/utils';

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({});
  const now = new Date();
  const threshold = parseTimeToMinutes(REMINDER_TIME);
  const today = toDateOnly();
  const record = await db.attendance.findUnique({ where: { userId_date: { userId: user.id, date: today } } });
  const needNotice = getNowMinutes(now) >= threshold && !record?.checkInAt;
  return NextResponse.json({ message: needNotice ? `Pengingat: Anda belum absen masuk sampai jam ${REMINDER_TIME}.` : '' });
}
