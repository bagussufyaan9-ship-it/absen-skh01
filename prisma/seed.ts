import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@attendance.local' },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@attendance.local',
      employeeId: 'ADM-001',
      role: Role.ADMIN,
      passwordHash: adminPassword,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@attendance.local' },
    update: {},
    create: {
      name: 'User Demo',
      email: 'user@attendance.local',
      employeeId: 'USR-001',
      role: Role.USER,
      passwordHash: userPassword,
    },
  });
}

main().finally(async () => prisma.$disconnect());
