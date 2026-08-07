// Script khusus untuk membuat akun superadmin tersembunyi.
// Jalankan SEKALI SAJA dari terminal: npx tsx prisma/create-superadmin.ts
// Setelah dijalankan, HAPUS atau simpan file ini di tempat aman (jangan ikut ter-push ke GitHub publik).

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  const email = 'superadmin@skh.com'; // ganti sesuai keinginan, tapi buat yang tidak gampang ditebak
  const password = 'arunikanayanika';
  const employeeId = 'SYS-000'; // ganti juga, jangan gampang ditebak

  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Akun superadmin sudah ada, tidak dibuat ulang.');
    return;
  }

  await db.user.create({
    data: {
      name: 'System Owner',
      email,
      employeeId,
      role: 'ADMIN',
      passwordHash,
      isActive: true,
    },
  });

  console.log('Superadmin berhasil dibuat.');
  console.log('Email:', email);
  console.log('Simpan password-nya sendiri, TIDAK ditampilkan lagi setelah ini.');
}

main().finally(() => db.$disconnect());
