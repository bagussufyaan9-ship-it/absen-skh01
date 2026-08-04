import { AppShell } from '@/components/app-shell';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDateTime } from '@/lib/utils';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireAuth('ADMIN');
  const params = await searchParams;
  const month = params.month;
  const range = month ? new Date(`${month}-01T00:00:00`) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const nextMonth = new Date(range.getFullYear(), range.getMonth() + 1, 1);
  const items = await db.attendance.findMany({
    where: { date: { gte: range, lt: nextMonth } },
    include: { user: true },
    orderBy: [{ date: 'desc' }, { user: { name: 'asc' } }],
  });

  return (
    <AppShell role="ADMIN" name={user.name}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Laporan</p>
          <h1 className="text-3xl font-bold text-slate-900">Rekap Absensi</h1>
        </div>
        <form className="flex flex-wrap gap-3">
          <input name="month" defaultValue={month} type="month" className="rounded-xl border border-slate-300 px-4 py-3" />
          <button className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white">Filter</button>
          <a href={`/api/reports/export?format=excel&month=${month ?? ''}`} className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white">Export Excel</a>
          <a href={`/api/reports/export?format=pdf&month=${month ?? ''}`} className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white">Export PDF</a>
        </form>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3">User</th>
                <th className="py-3">Tanggal</th>
                <th className="py-3">Masuk</th>
                <th className="py-3">Pulang</th>
                <th className="py-3">Status</th>
                <th className="py-3">Lokasi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-3">
                    <p className="font-semibold">{item.user.name}</p>
                    <p className="text-slate-500">{item.user.employeeId}</p>
                  </td>
                  <td className="py-3">{new Date(item.date).toLocaleDateString('id-ID')}</td>
                  <td className="py-3">{formatDateTime(item.checkInAt)}</td>
                  <td className="py-3">{formatDateTime(item.checkOutAt)}</td>
                  <td className="py-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{item.status}</span></td>
                  <td className="py-3 text-slate-500">{item.latitude && item.longitude ? `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <p className="mt-4 text-sm text-slate-500">Belum ada data pada periode ini.</p>}
        </div>
      </div>
    </AppShell>
  );
}
