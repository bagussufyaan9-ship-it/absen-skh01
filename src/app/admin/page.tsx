import { AppShell } from '@/components/app-shell';
import { AttendanceBar, AttendancePie } from '@/components/attendance-chart';
import { StatCard } from '@/components/stat-card';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { startOfMonth } from 'date-fns';

export default async function AdminPage() {
  const user = await requireAuth('ADMIN');
  const now = new Date();
  const monthStart = startOfMonth(now);
  const [users, attendances, leavePending] = await Promise.all([
    db.user.count({ where: { role: 'USER' } }),
    db.attendance.findMany({ where: { date: { gte: monthStart } }, include: { user: true }, orderBy: { date: 'desc' } }),
    db.leaveRequest.count({ where: { status: 'PENDING' } }),
  ]);

  const hadir = attendances.filter((a) => a.status === 'HADIR').length;
  const terlambat = attendances.filter((a) => a.status === 'TERLAMBAT').length;
  const izin = attendances.filter((a) => a.status === 'IZIN').length;
  const sakit = attendances.filter((a) => a.status === 'SAKIT').length;

  const userMap = new Map<string, { name: string; hadir: number; terlambat: number }>();
  attendances.forEach((item) => {
    const current = userMap.get(item.userId) ?? { name: item.user.name, hadir: 0, terlambat: 0 };
    if (item.status === 'HADIR') current.hadir += 1;
    if (item.status === 'TERLAMBAT') current.terlambat += 1;
    userMap.set(item.userId, current);
  });

  return (
    <AppShell role="ADMIN" name={user.name}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Dashboard Admin</p>
          <h1 className="text-3xl font-bold text-slate-900">Rekap Kehadiran</h1>
        </div>
        <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm text-blue-700">{leavePending} pengajuan menunggu persetujuan</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total user" value={users} subtitle="Jumlah karyawan/siswa aktif" />
        <StatCard title="Hadir bulan ini" value={hadir} subtitle="Absensi tepat waktu" />
        <StatCard title="Terlambat bulan ini" value={terlambat} subtitle="Tercatat oleh jam server" />
        <StatCard title="Izin / Sakit" value={izin + sakit} subtitle="Berdasarkan pengajuan yang disetujui" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Distribusi status</p>
              <h2 className="text-xl font-bold">Statistik kehadiran</h2>
            </div>
          </div>
          <AttendancePie data={[
            { name: 'Hadir', value: hadir },
            { name: 'Terlambat', value: terlambat },
            { name: 'Izin', value: izin },
            { name: 'Sakit', value: sakit },
          ]} />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-sm text-slate-500">Per user</p>
            <h2 className="text-xl font-bold">Perbandingan hadir vs terlambat</h2>
          </div>
          <AttendanceBar data={Array.from(userMap.values()).slice(0, 10)} />
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold">Aktivitas terbaru</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3">Nama</th>
                <th className="py-3">Tanggal</th>
                <th className="py-3">Masuk</th>
                <th className="py-3">Pulang</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendances.slice(0, 12).map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-3">{item.user.name}</td>
                  <td className="py-3">{new Date(item.date).toLocaleDateString('id-ID')}</td>
                  <td className="py-3">{item.checkInAt ? new Date(item.checkInAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td className="py-3">{item.checkOutAt ? new Date(item.checkOutAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td className="py-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
