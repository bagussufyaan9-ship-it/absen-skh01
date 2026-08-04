'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Login gagal');
    router.push(data.redirectTo);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_#dbeafe,_#eff6ff_40%,_#f8fafc_75%)] px-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/60 bg-white shadow-2xl shadow-blue-100 lg:grid-cols-2">
        <section className="hidden bg-gradient-to-br from-blue-600 to-blue-800 p-10 text-white lg:block">
          <p className="rounded-full bg-white/20 px-4 py-1 text-sm inline-block">SKH NEGERI 01 KOTA SERANG</p>
          <h1 className="mt-6 text-4xl font-bold leading-tight">Absensi modern dengan GPS, selfie, dan rekap real-time.</h1>
          <ul className="mt-8 space-y-4 text-sm text-blue-50">
            <li>• Jam absensi mengikuti waktu server</li>
            <li>• Status hadir, terlambat, izin, sakit, alpha</li>
            <li>• Dashboard admin lengkap dengan grafik</li>
            <li>• Export laporan ke Excel dan PDF</li>
          </ul>
        </section>
        <section className="p-8 md:p-10">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">SKH NEGERI 01 KOTA SERANG</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Masuk ke akun Anda</h2>
            <p className="mt-2 text-sm text-slate-500">Silakan masukkan email dan password Anda.</p>
            <form onSubmit={submit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-2xl border border-slate-300 px-4 py-3" required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-2xl border border-slate-300 px-4 py-3" required />
              </div>
              {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
              <button className="w-full rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-200 disabled:opacity-50" disabled={loading}>
                {loading ? 'Memproses...' : 'Login'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
