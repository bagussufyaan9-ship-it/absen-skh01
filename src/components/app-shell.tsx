'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, Users, FileSpreadsheet, ClipboardCheck, CalendarClock } from 'lucide-react';

const adminNav = [
  { href: '/admin', label: 'Dashboard Admin', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Kelola User', icon: Users },
  { href: '/admin/reports', label: 'Laporan', icon: FileSpreadsheet },
  { href: '/leave', label: 'Izin/Sakit', icon: CalendarClock },
];

const userNav = [
  { href: '/dashboard', label: 'Dashboard Saya', icon: ClipboardCheck },
  { href: '/leave', label: 'Izin/Sakit', icon: CalendarClock },
];

export function AppShell({
  children,
  role,
  name,
}: {
  children: React.ReactNode;
  role: 'ADMIN' | 'USER';
  name: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const menus = role === 'ADMIN' ? adminNav : userNav;

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto grid min-h-screen max-w-7xl md:grid-cols-[260px_1fr]">
        <aside className="border-r border-slate-200 bg-white p-5">
          <div className="mb-8 rounded-2xl bg-blue-600 p-5 text-white shadow-lg shadow-blue-200">
            <p className="text-sm opacity-80">Blue Attendance</p>
            <h1 className="mt-1 text-2xl font-bold">{name}</h1>
            <p className="mt-2 rounded-full bg-white/20 px-3 py-1 text-xs inline-block">{role}</p>
          </div>
          <nav className="space-y-2">
            {menus.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={logout}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            <LogOut size={18} /> Logout
          </button>
        </aside>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
