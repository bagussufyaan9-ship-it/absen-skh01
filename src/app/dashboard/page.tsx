import { AppShell } from '@/components/app-shell';
import { UserAttendancePanel } from '@/components/user-attendance-panel';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { toDateOnly } from '@/lib/utils';

export default async function DashboardPage() {
  const user = await requireAuth('USER');
  const today = toDateOnly();
  const history = await db.attendance.findMany({
    where: { userId: user.id },
    orderBy: { date: 'desc' },
    take: 31,
    select: { id: true, date: true, status: true, checkInAt: true, checkOutAt: true, selfiePath: true },
  });
  const todayRecord = await db.attendance.findUnique({ where: { userId_date: { userId: user.id, date: today } } });

  return (
    <AppShell role="USER" name={user.name}>
      <div className="mb-6">
        <p className="text-sm text-slate-500">Dashboard User</p>
        <h1 className="text-3xl font-bold text-slate-900">Selamat datang, {user.name}</h1>
      </div>
      <UserAttendancePanel initialHistory={(todayRecord ? [todayRecord, ...history.filter((x) => x.id !== todayRecord.id)] : history) as any} initialTodayRecord={todayRecord as any} />
    </AppShell>
  );
}
