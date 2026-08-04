import { AppShell } from '@/components/app-shell';
import { AdminUsersClient } from '@/components/admin-users-client';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function AdminUsersPage() {
  const user = await requireAuth('ADMIN');
  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, employeeId: true, role: true, isActive: true },
  });

  return (
    <AppShell role="ADMIN" name={user.name}>
      <div className="mb-6">
        <p className="text-sm text-slate-500">Master Data</p>
        <h1 className="text-3xl font-bold text-slate-900">Kelola User</h1>
      </div>
      <AdminUsersClient initialUsers={users as any} />
    </AppShell>
  );
}
