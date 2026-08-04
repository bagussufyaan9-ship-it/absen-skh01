'use client';

import { useState } from 'react';

type LeaveItem = {
  id: string;
  type: 'IZIN' | 'SAKIT';
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote?: string | null;
  user?: { name: string; employeeId: string };
};

export function LeaveClient({ initialItems, isAdmin }: { initialItems: LeaveItem[]; isAdmin: boolean }) {
  const [items, setItems] = useState(initialItems);
  const [message, setMessage] = useState('');

  async function reload() {
    const res = await fetch('/api/leave');
    const data = await res.json();
    setItems(data.items);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch('/api/leave', { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || 'Gagal mengirim pengajuan');
    setMessage('Pengajuan berhasil dikirim.');
    e.currentTarget.reset();
    reload();
  }

  async function act(id: string, status: 'APPROVED' | 'REJECTED') {
    const adminNote = prompt('Catatan admin (opsional)') || '';
    const res = await fetch(`/api/leave/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminNote }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    reload();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Form Pengajuan Izin / Sakit</h3>
        <div className="mt-4 space-y-4">
          <select name="type" className="w-full rounded-xl border border-slate-300 px-4 py-3" required>
            <option value="IZIN">Izin</option>
            <option value="SAKIT">Sakit</option>
          </select>
          <input name="title" placeholder="Judul pengajuan" className="w-full rounded-xl border border-slate-300 px-4 py-3" required />
          <textarea name="description" placeholder="Alasan / keterangan" className="min-h-32 w-full rounded-xl border border-slate-300 px-4 py-3" required />
          <div className="grid grid-cols-2 gap-4">
            <input name="startDate" type="date" className="w-full rounded-xl border border-slate-300 px-4 py-3" required />
            <input name="endDate" type="date" className="w-full rounded-xl border border-slate-300 px-4 py-3" required />
          </div>
          <input name="proof" type="file" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
          <button className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white">Kirim Pengajuan</button>
          {message && <p className="text-sm text-slate-600">{message}</p>}
        </div>
      </form>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Daftar Pengajuan</h3>
        <div className="mt-4 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-800">{item.title}</p>
                  <p className="text-sm text-slate-500">{item.type} · {new Date(item.startDate).toLocaleDateString('id-ID')} s/d {new Date(item.endDate).toLocaleDateString('id-ID')}</p>
                  {item.user && <p className="mt-1 text-sm text-slate-500">{item.user.name} · {item.user.employeeId}</p>}
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{item.status}</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">{item.description}</p>
              {item.adminNote && <p className="mt-2 text-sm text-slate-500">Catatan admin: {item.adminNote}</p>}
              {isAdmin && item.status === 'PENDING' && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => act(item.id, 'APPROVED')} className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">Approve</button>
                  <button onClick={() => act(item.id, 'REJECTED')} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Reject</button>
                </div>
              )}
            </div>
          ))}
          {items.length === 0 && <p className="text-sm text-slate-500">Belum ada pengajuan.</p>}
        </div>
      </div>
    </div>
  );
}
