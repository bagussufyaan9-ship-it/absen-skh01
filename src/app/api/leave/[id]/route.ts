import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { enumerateDates } from '@/lib/attendance';
import { db } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const leave = await db.leaveRequest.update({
    where: { id },
    data: { status: body.status, adminNote: body.adminNote || null },
  });

  if (body.status === 'APPROVED') {
    const dates = enumerateDates(leave.startDate, leave.endDate);
    for (const date of dates) {
      await db.attendance.upsert({
        where: { userId_date: { userId: leave.userId, date } },
        update: { status: leave.type === 'IZIN' ? 'IZIN' : 'SAKIT', note: leave.title },
        create: { userId: leave.userId, date, status: leave.type === 'IZIN' ? 'IZIN' : 'SAKIT', note: leave.title },
      });
    }
  }

  return NextResponse.json({ message: 'Pengajuan berhasil diproses' });
}
