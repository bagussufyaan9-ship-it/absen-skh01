'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatDateTime } from '@/lib/utils';

type Attendance = {
  id: string;
  date: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  selfiePath?: string | null;
};

export function UserAttendancePanel({ initialHistory, initialTodayRecord }: { initialHistory: Attendance[]; initialTodayRecord: Attendance | null }) {
  const [history, setHistory] = useState(initialHistory);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [filterMonth, setFilterMonth] = useState('');
  const [todayRecord, setTodayRecord] = useState<Attendance | null>(initialTodayRecord);
  const [pendingNotice, setPendingNotice] = useState<string>('');

  useEffect(() => {
    fetch('/api/notifications/pending').then(async (res) => {
      const data = await res.json();
      if (data.message) setPendingNotice(data.message);
    }).catch(() => null);
  }, []);

  async function refreshHistory() {
    const params = filterMonth ? `?month=${filterMonth}` : '';
    const res = await fetch(`/api/attendance/history${params}`);
    const data = await res.json();
    setHistory(data.items);
    setTodayRecord(data.todayRecord);
  }

  async function submitAttendance(type: 'check-in' | 'check-out') {
    try {
      setLoading(true);
      setMessage('Mengambil lokasi dan mengirim data...');
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
      });
      const input = document.getElementById(`${type}-selfie`) as HTMLInputElement | null;
      const file = input?.files?.[0];
      if (!file) throw new Error('Foto selfie wajib diunggah.');
      const formData = new FormData();
      formData.append('latitude', String(position.coords.latitude));
      formData.append('longitude', String(position.coords.longitude));
      formData.append('selfie', file);
      const res = await fetch(`/api/attendance/${type}`, { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim absensi');
      setMessage(data.message);
      await refreshHistory();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  const filteredHistory = useMemo(() => history, [history]);

  return (
    <div className="space-y-6">
      {pendingNotice && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{pendingNotice}</div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-6 text-white shadow-xl shadow-blue-200">
          <p className="text-sm opacity-80">Absensi hari ini</p>
          <h2 className="mt-2 text-3xl font-bold">{todayRecord?.status ?? 'Belum absen'}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm opacity-80">Jam Masuk</p>
              <p className="mt-2 text-xl font-semibold">{formatDateTime(todayRecord?.checkInAt).split(', ').slice(-1)[0] || '-'}</p>
              <input id="check-in-selfie" type="file" accept="image/*" capture="user" className="mt-4 block w-full text-sm" />
              <button onClick={() => submitAttendance('check-in')} disabled={loading} className="mt-4 w-full rounded-xl bg-white px-4 py-3 font-semibold text-blue-700 disabled:opacity-50">
                {loading ? 'Memproses...' : 'Absen Masuk'}
              </button>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm opacity-80">Jam Pulang</p>
              <p className="mt-2 text-xl font-semibold">{formatDateTime(todayRecord?.checkOutAt).split(', ').slice(-1)[0] || '-'}</p>
              <input id="check-out-selfie" type="file" accept="image/*" capture="user" className="mt-4 block w-full text-sm" />
              <button onClick={() => submitAttendance('check-out')} disabled={loading} className="mt-4 w-full rounded-xl bg-slate-900/40 px-4 py-3 font-semibold text-white ring-1 ring-white/30 disabled:opacity-50">
                {loading ? 'Memproses...' : 'Absen Pulang'}
              </button>
            </div>
          </div>
          {message && <p className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-sm">{message}</p>}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Filter riwayat</p>
              <h3 className="text-xl font-bold">Riwayat Absensi</h3>
            </div>
            <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button onClick={refreshHistory} className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Terapkan</button>
          <div className="mt-4 max-h-96 space-y-3 overflow-auto pr-1">
            {filteredHistory.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-700">{new Date(item.date).toLocaleDateString('id-ID')}</p>
                    <p className="text-sm text-slate-500">Masuk: {formatDateTime(item.checkInAt)} · Pulang: {formatDateTime(item.checkOutAt)}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{item.status}</span>
                </div>
              </div>
            ))}
            {filteredHistory.length === 0 && <p className="text-sm text-slate-500">Belum ada riwayat.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
