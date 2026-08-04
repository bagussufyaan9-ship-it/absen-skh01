'use client';

import { useState } from 'react';

type UserRow = {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  role: 'ADMIN' | 'USER';
  isActive: boolean;
};

export function AdminUsersClient({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ name: '', email: '', employeeId: '', password: '', role: 'USER' });

  // State untuk mode edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', employeeId: '', password: '', role: 'USER' as 'ADMIN' | 'USER' });

  async function reload() {
    const res = await fetch('/api/users');
    const data = await res.json();
    setUsers(data.items);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || 'Gagal menyimpan user');
    setMessage('User berhasil ditambahkan.');
    setForm({ name: '', email: '', employeeId: '', password: '', role: 'USER' });
    reload();
  }

  async function remove(id: string) {
    if (!confirm('Hapus user ini?')) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const data = await res.json();
    setMessage(data.message || data.error);
    reload();
  }

  async function toggle(id: string, isActive: boolean) {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    reload();
  }

  function startEdit(user: UserRow) {
    setEditingId(user.id);
    setEditForm({
      name: user.name,
      email: user.email,
      employeeId: user.employeeId,
      password: '',
      role: user.role,
    });
    setMessage('');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm({ name: '', email: '', employeeId: '', password: '', role: 'USER' });
  }

  async function saveEdit(id: string) {
    // Hanya kirim password kalau diisi (biar tidak reset password kalau dikosongkan)
    const payload: Record<string, unknown> = {
      name: editForm.name,
      email: editForm.email,
      employeeId: editForm.employeeId,
      role: editForm.role,
    };
    if (editForm.password) payload.password = editForm.password;

    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    if (res.ok) {
      cancelEdit();
      reload();
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Tambah User</h3>
        <div className="mt-4 space-y-4">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" className="w-full rounded-xl border border-slate-300 px-4 py-3" required />
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full rounded-xl border border-slate-300 px-4 py-3" type="email" required />
          <input value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} placeholder="NIP/NIS" className="w-full rounded-xl border border-slate-300 px-4 py-3" required />
          <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password awal" className="w-full rounded-xl border border-slate-300 px-4 py-3" type="password" required />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3">
            <option value="USER">Karyawan/Siswa</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white">Simpan User</button>
          {message && <p className="text-sm text-slate-600">{message}</p>}
        </div>
      </form>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Daftar User</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3">Nama</th>
                <th className="py-3">Email</th>
                <th className="py-3">Role</th>
                <th className="py-3">Status</th>
                <th className="py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) =>
                editingId === user.id ? (
                  <tr key={user.id} className="border-b border-slate-100 bg-blue-50/50">
                    <td className="py-3" colSpan={5}>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          placeholder="Nama lengkap"
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        />
                        <input
                          value={editForm.email}
                          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          placeholder="Email"
                          type="email"
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        />
                        <input
                          value={editForm.employeeId}
                          onChange={(e) => setEditForm({ ...editForm, employeeId: e.target.value })}
                          placeholder="NIP/NIS"
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        />
                        <input
                          value={editForm.password}
                          onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                          placeholder="Password baru (kosongkan jika tidak diubah)"
                          type="password"
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        />
                        <select
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value as 'ADMIN' | 'USER' })}
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        >
                          <option value="USER">Karyawan/Siswa</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(user.id)}
                            className="flex-1 rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white"
                          >
                            Simpan
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex-1 rounded-lg bg-slate-100 px-3 py-2"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={user.id} className="border-b border-slate-100">
                    <td className="py-3">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-slate-500">{user.employeeId}</p>
                    </td>
                    <td className="py-3">{user.email}</td>
                    <td className="py-3">{user.role}</td>
                    <td className="py-3">{user.isActive ? 'Aktif' : 'Nonaktif'}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => startEdit(user)} className="rounded-lg bg-blue-50 px-3 py-2 text-blue-600">Edit</button>
                        <button onClick={() => toggle(user.id, user.isActive)} className="rounded-lg bg-slate-100 px-3 py-2">{user.isActive ? 'Nonaktifkan' : 'Aktifkan'}</button>
                        <button onClick={() => remove(user.id)} className="rounded-lg bg-red-50 px-3 py-2 text-red-600">Hapus</button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
