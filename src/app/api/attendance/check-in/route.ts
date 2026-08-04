import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getAttendanceStatus, validateLocation } from '@/lib/attendance';
import { db } from '@/lib/db';
import { fileToBuffer, toDateOnly } from '@/lib/utils';

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const formData = await req.formData();
  const latitude = Number(formData.get('latitude'));
  const longitude = Number(formData.get('longitude'));
  const selfie = formData.get('selfie') as File | null;
  if (!selfie) return NextResponse.json({ error: 'Foto selfie wajib diunggah' }, { status: 400 });

  const location = validateLocation(latitude, longitude);
  if (!location.allowed) {
    return NextResponse.json({ error: `Lokasi di luar area absensi. Jarak ${Math.round(location.distance)} meter.` }, { status: 400 });
  }

  const date = toDateOnly();
  const existing = await db.attendance.findUnique({ where: { userId_date: { userId: user.id, date } } });
  if (existing?.checkInAt) return NextResponse.json({ error: 'Anda sudah absen masuk hari ini' }, { status: 400 });

  const folder = path.join(process.cwd(), 'public', 'uploads', 'selfies');
  await mkdir(folder, { recursive: true });
  const filename = `${user.id}-in-${Date.now()}-${selfie.name.replace(/\s+/g, '-')}`;
  await writeFile(path.join(folder, filename), await fileToBuffer(selfie));

  const now = new Date();
  await db.attendance.upsert({
    where: { userId_date: { userId: user.id, date } },
    update: {
      checkInAt: now,
      status: getAttendanceStatus(now),
      latitude,
      longitude,
      selfiePath: `/uploads/selfies/${filename}`,
    },
    create: {
      userId: user.id,
      date,
      checkInAt: now,
      status: getAttendanceStatus(now),
      latitude,
      longitude,
      selfiePath: `/uploads/selfies/${filename}`,
    },
  });

  return NextResponse.json({ message: 'Absen masuk berhasil disimpan.' });
}
