import { AppShell } from '@/components/app-shell';
import { LeaveClient } from '@/components/leave-client';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function LeavePage() {
  const user = await requireAuth();
  const items = await db.leaveRequest.findMany({
    where: user.role === 'ADMIN' ? {} : { userId: user.id },
    include: { user: { select: { name: true, employeeId: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <AppShell role={user.role} name={user.name}>
      <div className="mb-6">
        <p className="text-sm text-slate-500">Pengajuan</p>
        <h1 className="text-3xl font-bold text-slate-900">Izin & Sakit</h1>
      </div>
      <LeaveClient initialItems={items as any} isAdmin={user.role === 'ADMIN'} />
    </AppShell>
  );
}
