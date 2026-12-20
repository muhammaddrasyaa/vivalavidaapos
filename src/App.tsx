import { useMemo, useState, useEffect, type ReactNode } from "react";
import { AuditLogView, VoidRefundModal } from "./AuditLogView";
import { ReportsView } from "./ReportsView";
import { ShiftView } from "./ShiftView";
import type {
  UserProfile,
  IconName,
  TransactionRecord,
  AuditLogRecord,
  DailyExpenseRecord,
  MaintenanceExpenseRecord,
  TransactionStatus,
  ShiftRecord,
} from "./types";
import {
  initialTransactions,
  initialAuditLogs,
  initialDailyExpenses,
  initialMaintenanceExpenses,
  initialShifts,
} from "./mockData";

export const userProfiles: UserProfile[] = [
  { id: "owner", name: "Owner Viva La Vida", role: "Admin", initials: "Viva", avatar: "/viva-logo.jpg", shift: "Akses penuh" },
  { id: "eka", name: "Eka", role: "Cashier", initials: "EKA", shift: "Shift Pagi · 07:00–23:00" },
];

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    cart: <><path d="M3 4h2l2.2 10.3a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
    box: <><path d="m21 8-9 5-9-5 9-5 9 5Z"/><path d="m3 8 9 5 9-5v9l-9 5-9-5V8Z"/><path d="M12 13v9"/></>,
    wallet: <><path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"/><path d="M16 13h2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    chart: <><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    arrow: <><path d="m9 18 6-6-6-6"/></>,
    trend: <><path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    field: <><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16"/><circle cx="12" cy="12" r="3"/><path d="M2 9h4v6H2M22 9h-4v6h4"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    upload: <><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/></>,
    receipt: <><path d="M6 3h12v19l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/></>,
    whatsapp: <><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"/><path d="M8.5 8.5c.5 3 2.5 5 5.5 5.5"/></>,
    shirt: <><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.5a2 2 0 0 0 1.77 1.67L6 11v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-9l1.37-.14a2 2 0 0 0 1.77-1.67l.58-3.5a2 2 0 0 0-1.34-2.23z"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></>,
    moon: <><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,
    history: <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></>,
    alert: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export const nav = [
  { label: "Dashboard", icon: "grid" as IconName },
  { label: "Transaksi POS", icon: "cart" as IconName },
  { label: "Laporan Shift", icon: "history" as IconName },
  { label: "Kelola Aset", icon: "box" as IconName },
  { label: "Biaya Operasional", icon: "wallet" as IconName },
  { label: "Absensi Staf", icon: "users" as IconName },
  { label: "Laporan Keuangan", icon: "chart" as IconName },
  { label: "Audit Log", icon: "clock" as IconName },
  { label: "Pengaturan", icon: "settings" as IconName },
  { label: "Panduan Sistem", icon: "receipt" as IconName },
];

export const rupiah = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

// Helper: Tarif Lapangan per jam berdasarkan aturan jam operasional 07:00 – 23:00 (Jam 11 Malam):
// - 07:00 - 15:00 (jam 7 pagi sampai jam 3 sore/15:00): Rp 250.000 / jam
// - 15:00 - 17:00 (jam 3 sore sampai jam 5 sore/17:00): Rp 300.000 / jam
// - 17:00 - 23:00 (jam 5 sore sampai jam 11 malam tutup): Rp 350.000 / jam
export function getHourRate(hour: number): number {
  if (hour >= 7 && hour < 15) return 250000;
  if (hour >= 15 && hour < 17) return 300000;
  if (hour >= 17 && hour < 23) return 350000;
  return 250000;
}

export function calculateCourtRental(startHour: number, durationHours: number) {
  // Jam operasional tutup pada jam 23:00 (11 malam)
  const maxAllowed = Math.max(1, Math.min(durationHours, 23 - startHour));
  const breakdown: { hourStart: number; hourEnd: number; label: string; rate: number; tier: string }[] = [];
  let total = 0;
  for (let i = 0; i < maxAllowed; i++) {
    const h = startHour + i;
    const rate = getHourRate(h);
    const tier = h >= 7 && h < 15 ? "Pagi–Siang (Rp 250rb)" : h >= 15 && h < 17 ? "Sore (Rp 300rb)" : "Malam (Rp 350rb)";
    breakdown.push({
      hourStart: h,
      hourEnd: h + 1,
      label: `${String(h).padStart(2, "0")}:00 – ${String(h + 1).padStart(2, "0")}:00`,
      rate,
      tier,
    });
    total += rate;
  }
  const startStr = `${String(startHour).padStart(2, "0")}:00`;
  const endStr = `${String(startHour + maxAllowed).padStart(2, "0")}:00`;
  return { total, breakdown, timeRange: `${startStr} – ${endStr}`, duration: maxAllowed };
}

export function Button({ children, variant = "primary", onClick, className = "", type = "button" }: { children: ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger"; onClick?: () => void; className?: string; type?: "button" | "submit" | "reset" }) {
  const style = {
    primary: "bg-emerald-500 text-white hover:bg-emerald-600 shadow-[0_8px_20px_rgba(16,185,129,.18)]",
    secondary: "bg-white border border-slate-200 text-slate-700 hover:border-slate-300",
    ghost: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    danger: "bg-rose-50 text-rose-600 hover:bg-rose-100",
  }[variant];
  return <button type={type} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${style} ${className}`}>{children}</button>;
}

export function Badge({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "yellow" | "red" | "blue" | "gray" | "purple" }) {
  const style = {
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    yellow: "bg-amber-50 text-amber-700 ring-amber-600/10",
    red: "bg-rose-50 text-rose-700 ring-rose-600/10",
    blue: "bg-sky-50 text-sky-700 ring-sky-600/10",
    gray: "bg-slate-100 text-slate-600 ring-slate-500/10",
    purple: "bg-purple-50 text-purple-700 ring-purple-600/10",
  }[tone];
  return <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>{children}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,.04)] ${className}`}>{children}</section>;
}

function Login({ onLogin }: { onLogin: (profile: UserProfile) => void }) {
  const [selected, setSelected] = useState<UserProfile | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (selected.role === "Admin" && pin !== "1234") {
      setError(true);
      return;
    }
    if (selected.role === "Cashier" && pin !== "0000") {
      setError(true);
      return;
    }
    onLogin(selected);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#071a17] p-4 text-slate-900">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-br from-[#0b2721] to-[#071a17] p-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white p-3 shadow-xl ring-4 ring-emerald-400/20">
            <img src="/logo-black.png" alt="Viva La Vida Logo" className="h-full w-full object-contain" />
          </div>
          <div className="text-xl font-extrabold tracking-wide">VIVA LA VIDA</div>
          <div className="text-xs font-semibold tracking-[.25em] text-emerald-400">MINI SOCCER & POS</div>
          <div className="mt-2 text-xs text-slate-400">Jam Operasional: 07:00 – 23:00 WIB</div>
        </div>

        <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Pilih Profil Pengguna</label>
            <div className="grid grid-cols-2 gap-2.5">
              {userProfiles.map((p) => {
                const isSelected = selected?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { setSelected(p); setError(false); }}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-400/30"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500 text-xs font-bold text-white">
                        {p.initials}
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">{p.name}</div>
                        <div className="text-[10px] font-semibold text-emerald-700">{p.role}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selected && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  PIN Keamanan ({selected.role === "Admin" ? "PIN: 1234" : "PIN: 0000"})
                </label>
              </div>
              <input
                type="password"
                maxLength={6}
                value={pin}
                onChange={(e) => { setPin(e.target.value); setError(false); }}
                placeholder="Masukkan PIN"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-lg font-black tracking-widest text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
              {error && <div className="text-xs font-bold text-rose-600 text-center">PIN tidak valid! Silakan cek petunjuk.</div>}
            </div>
          )}

          <Button type="submit" className="w-full !py-3 text-sm font-bold" onClick={() => {}}>
            Masuk ke Sistem
          </Button>
        </form>
      </div>
    </div>
  );
}

function Sidebar({ active, setActive, open, setOpen, role }: { active: string; setActive: (v: string) => void; open: boolean; setOpen: (v: boolean) => void; role: string }) {
  const visibleNav = role === "Cashier"
    ? nav.filter((item) => ["Transaksi POS", "Laporan Shift", "Kelola Aset", "Absensi Staf", "Audit Log", "Panduan Sistem"].includes(item.label))
    : nav;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#071a17] text-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-white/8 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md shadow-emerald-950/40 ring-2 ring-emerald-400/20">
              <img src="/logo-black.png" alt="Viva La Vida Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white">VIVA LA VIDA</div>
              <div className="text-[10px] font-bold tracking-[.2em] text-emerald-400">MINI SOCCER</div>
            </div>
          </div>
          <button className="text-slate-400 lg:hidden" onClick={() => setOpen(false)}><Icon name="close"/></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Menu utama</div>
          {visibleNav.map((item) => (
            <button key={item.label} onClick={() => { setActive(item.label); setOpen(false); }} className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${active === item.label ? "bg-emerald-500 text-white shadow-lg shadow-black/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <Icon name={item.icon} size={19}/><span className="flex-1">{item.label}</span>{active === item.label && <Icon name="arrow" size={15}/>}
            </button>
          ))}
        </nav>
        <div className="m-4 rounded-2xl border border-white/8 bg-white/5 p-4">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-emerald-400"><span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"/> Jam Operasional</div>
          <div className="text-xs leading-relaxed text-slate-300 font-bold">07:00 – 23:00 WIB<br/><span className="text-[10px] font-normal text-slate-400">Tutup jam 11 malam</span></div>
        </div>
      </aside>
    </>
  );
}

function Header({ active, user, onLogout, setOpen }: { active: string; user: UserProfile; onLogout: () => void; setOpen: (v: boolean) => void }) {
  const [unread, setUnread] = useState(3);
  const [pop, setPop] = useState(false);

  const notifications = [
    { id: 1, title: "Pembayaran DP diterima", description: "Rajawali United membayar DP Rp 250.000 via QRIS.", time: "2 menit lalu", tone: "green" },
    { id: 2, title: "Stok aset rompi tersedia", description: "Rompi Pertandingan siap digunakan (berbayar 10k/set).", time: "15 menit lalu", tone: "green" },
    { id: 3, title: "Sewa sepatu futsal", description: "Sepatu standar tersedia mulai 10rb/pasang.", time: "25 menit lalu", tone: "yellow" },
    { id: 4, title: "Jam tutup operasional", description: "Pukul 23:00 venue persiapan penutupan shift malam.", time: "1 jam lalu", tone: "red" },
  ];

  return (
    <header className="sticky top-0 z-20 flex h-16 sm:h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button onClick={() => setOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden" aria-label="Buka menu"><Icon name="menu"/></button>
        <div><div className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">{active}</div><div className="hidden text-xs text-slate-500 sm:block">Viva La Vida Mini Soccer Venue System</div></div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative">
          <button
            onClick={() => setPop(!pop)}
            className="relative grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
            aria-label="Notifikasi"
          >
            <Icon name="bell"/>
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                {unread}
              </span>
            )}
          </button>

          {pop && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setPop(false)} />
              <div className="absolute right-0 top-12 z-50 w-[320px] sm:w-96 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl">
                {/* Notification Header */}
                <div className="flex items-center justify-between bg-white border-b border-slate-100 px-4 py-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">Notifikasi</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{unread} pembaruan belum dibaca</div>
                  </div>
                  <button
                    onClick={() => setUnread(0)}
                    className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition"
                  >
                    Tandai semua dibaca
                  </button>
                </div>

                {/* Notification List */}
                <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => setUnread((prev) => Math.max(0, prev - 1))}
                      className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition"
                    >
                      <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        notif.tone === "green" ? "bg-emerald-500" : notif.tone === "yellow" ? "bg-amber-400" : "bg-rose-500"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-800 leading-snug">{notif.title}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">{notif.description}</div>
                        <div className="mt-1 text-[10px] text-slate-400 font-medium">{notif.time}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Footer */}
                <div className="border-t border-slate-100 px-4 py-2.5">
                  <button
                    onClick={() => setPop(false)}
                    className="w-full text-center text-[11px] font-bold text-slate-500 hover:text-slate-700 transition"
                  >
                    Tutup Notifikasi
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl overflow-hidden bg-gradient-to-br from-emerald-400 to-emerald-700 text-sm font-bold text-white">
            {user.avatar ? <img src={user.avatar} alt={user.name} className="h-full w-full object-cover"/> : user.initials}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold text-slate-800">{user.name}</div>
            <div className="text-xs text-slate-500">{user.role}</div>
          </div>
          <button onClick={onLogout} className="hidden rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 md:block">Keluar</button>
          <button onClick={onLogout} aria-label="Keluar" className="rounded-lg bg-slate-100 p-2 text-slate-500 md:hidden"><Icon name="close" size={16}/></button>
        </div>
      </div>
    </header>
  );
}

function KpiCard({ title, value, trend, icon, dark, subtitle = "dibanding periode sebelumnya" }: { title: string; value: string; trend: string; icon: IconName; dark?: boolean; subtitle?: string }) {
  return (
    <Card className={`relative overflow-hidden p-5 ${dark ? "!border-0 bg-[#0b2721] text-white" : ""}`}>
      {dark && <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-emerald-400/10"/>}
      <div className="mb-5 flex items-center justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl ${dark ? "bg-emerald-400/15 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}><Icon name={icon} size={20}/></div><span className={`flex items-center gap-1 text-xs font-bold ${trend.startsWith("+") ? "text-emerald-500" : trend.startsWith("-") ? "text-rose-500" : "text-emerald-400"}`}><Icon name="trend" size={14}/>{trend}</span></div>
      <div className={`mb-1 text-xs font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>{title}</div>
      <div className="text-2xl font-extrabold tracking-tight">{value}</div>
      <div className={`mt-2 text-[11px] ${dark ? "text-slate-500" : "text-slate-400"}`}>{subtitle}</div>
    </Card>
  );
}

function RevenueChart() {
  const [period, setPeriod] = useState<"Per Hari" | "Per Minggu" | "Per Bulan">("Per Hari");

  const chartConfig = {
    "Per Hari": {
      title: "Tren Pendapatan Hari Ini (Per Jam)",
      subtitle: "Distribusi transaksi booking dari jam 07:00 pagi s.d. 23:00 malam",
      yLabels: ["1.5jt", "1.2jt", "900rb", "600rb", "0"],
      xLabels: ["07:00", "09:00", "11:00", "13:00", "15:00", "17:00", "19:00", "21:00", "23:00"],
      pathD: "M0,170 C70,165 90,140 140,140 S210,135 280,120 S350,110 420,95 S490,40 560,25 S630,30 700,70",
      areaD: "M0,170 C70,165 90,140 140,140 S210,135 280,120 S350,110 420,95 S490,40 560,25 S630,30 700,70 L700,210 L0,210Z",
      points: [["0","170"], ["140","140"], ["280","120"], ["420","95"], ["560","25"], ["700","70"]],
      stats: "Puncak jam malam (19:00–22:00) menyumbang 48% total pendapatan harian.",
    },
    "Per Minggu": {
      title: "Tren Pendapatan Mingguan",
      subtitle: "Performa pendapatan 7 hari terakhir (Senin s.d. Minggu)",
      yLabels: ["12jt", "9jt", "6jt", "3jt", "0"],
      xLabels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
      pathD: "M0,170 C60,155 70,105 120,120 S190,155 230,110 S300,60 350,85 S420,125 470,68 S540,24 585,45 S650,90 700,18",
      areaD: "M0,170 C60,155 70,105 120,120 S190,155 230,110 S300,60 350,85 S420,125 470,68 S540,24 585,45 S650,90 700,18 L700,210 L0,210Z",
      points: [["0","170"],["120","120"],["230","110"],["350","85"],["470","68"],["585","45"],["700","18"]],
      stats: "Akhir pekan (Sabtu-Minggu) okupansi lapangan mencapai 94%.",
    },
    "Per Bulan": {
      title: "Tren Pendapatan Bulanan",
      subtitle: "Performa pendapatan per minggu sepanjang bulan Oktober",
      yLabels: ["15jt", "12jt", "9jt", "6jt", "0"],
      xLabels: ["Mgg 1", "Mgg 2", "Mgg 3", "Mgg 4"],
      pathD: "M0,130 C120,115 180,85 240,75 S400,65 480,45 S600,30 700,20",
      areaD: "M0,130 C120,115 180,85 240,75 S400,65 480,45 S600,30 700,20 L700,210 L0,210Z",
      points: [["0","130"],["240","75"],["480","45"],["700","20"]],
      stats: "Pertumbuhan omzet bulan ini naik +14,2% dibanding bulan lalu.",
    },
  }[period];

  return (
    <Card className="p-5 lg:col-span-2">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-slate-900">{chartConfig.title}</div>
          <div className="text-xs text-slate-500">{chartConfig.subtitle}</div>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {(["Per Hari", "Per Minggu", "Per Bulan"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === p ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-64">
        <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-slate-400">
          {chartConfig.yLabels.map((v) => (
            <div key={v} className="flex items-center gap-3">
              <span className="w-8">{v}</span>
              <span className="h-px flex-1 bg-slate-100" />
            </div>
          ))}
        </div>
        <svg className="absolute inset-x-10 bottom-5 top-1 h-[calc(100%-24px)] w-[calc(100%-48px)] overflow-visible" viewBox="0 0 700 210" preserveAspectRatio="none">
          <defs>
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity=".28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={chartConfig.areaD} fill="url(#area-grad)" />
          <path d={chartConfig.pathD} fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
          {chartConfig.points.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="white" stroke="#10b981" strokeWidth="3" />
          ))}
        </svg>
        <div className="absolute inset-x-10 bottom-0 flex justify-between text-[10px] font-medium text-slate-400">
          {chartConfig.xLabels.map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500"/> {chartConfig.stats}</span>
        <span className="font-semibold text-emerald-700">Filter Aktif: {period}</span>
      </div>
    </Card>
  );
}

function Breakdown() {
  return (
    <Card className="p-5">
      <div className="mb-5"><div className="font-bold text-slate-900">Sumber Pendapatan</div><div className="text-xs text-slate-500">Bulan Oktober 2024</div></div>
      <div className="relative mx-auto my-5 h-40 w-40 rounded-full" style={{ background: "conic-gradient(#10b981 0 68%, #0f766e 68% 85%, #fbbf24 85% 100%)" }}>
        <div className="absolute inset-4 rounded-full bg-white shadow-inner flex flex-col items-center justify-center">
          <div className="text-xs text-slate-400">Total Omzet</div>
          <div className="text-base font-black text-slate-900">Rp 48,7jt</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {[["bg-emerald-500","Sewa Lapangan (250k-350k/jam)","68%","Rp 33,1jt"],["bg-teal-700","Sewa Sepatu (mulai 10k) & Rompi","17%","Rp 8,3jt"],["bg-amber-400","Kantin & Fasilitas Lain","15%","Rp 7,3jt"]].map(([c,label,pct,val]) => (
          <div key={label} className="flex items-center justify-between"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${c}`}/><span className="text-slate-600">{label}</span></div><span className="font-bold text-slate-800">{pct} ({val})</span></div>
        ))}
      </div>
    </Card>
  );
}

function Dashboard({
  setActive,
  name = "Adit",
  transactions,
  dailyExpenses = [],
  maintenanceExpenses = [],
  onOpenVoidModal,
  rupiah,
}: {
  setActive: (v: string) => void;
  name?: string;
  transactions: TransactionRecord[];
  dailyExpenses?: DailyExpenseRecord[];
  maintenanceExpenses?: MaintenanceExpenseRecord[];
  onOpenVoidModal: (txId?: string) => void;
  rupiah: (val: number) => string;
}) {
  const validTransactions = transactions.filter((t) => t.status !== "Void");
  const incomeToday = validTransactions.reduce((acc, t) => acc + t.total, 0);
  const expenseToday = dailyExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalMonthlyExpense = dailyExpenses.reduce((acc, e) => acc + e.amount, 0) + maintenanceExpenses.reduce((acc, e) => acc + e.amount, 0);
  const netIncomeToday = incomeToday - expenseToday;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">Selamat datang, {name.split(" ")[0]}!</div>
          <div className="mt-0.5 text-xs sm:text-sm text-slate-500">Ringkasan performa venue mini soccer & pembagian keuangan hari ini.</div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="!py-2 !px-3 text-xs sm:text-sm">
            <Icon name="calendar" size={16}/> {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
          </Button>
          <Button onClick={() => setActive("Transaksi POS")} className="!py-2 !px-3.5 text-xs sm:text-sm">
            <Icon name="plus" size={16}/> <span className="hidden xs:inline">Booking</span> Baru
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <KpiCard
          title="Pendapatan Hari Ini"
          value={rupiah(incomeToday)}
          trend={validTransactions.length > 0 ? `${validTransactions.length} transaksi` : "0 transaksi"}
          icon="wallet"
          dark
          subtitle="total sewa lapangan & perlengkapan"
        />
        <KpiCard
          title="Pengeluaran Harian"
          value={rupiah(expenseToday)}
          trend={expenseToday > 0 ? `${dailyExpenses.length} catatan` : "Rp 0"}
          icon="receipt"
          subtitle="es batu, galon & konsumsi staf"
        />
        <KpiCard
          title="Biaya Operasional Bulan Ini"
          value={rupiah(totalMonthlyExpense)}
          trend="Bulan ini"
          icon="chart"
          subtitle="listrik, rumput & gaji staf"
        />
        <KpiCard
          title="Laba Bersih Hari Ini"
          value={rupiah(netIncomeToday)}
          trend={netIncomeToday >= 0 ? "Surplus" : "Defisit"}
          icon="trend"
          subtitle="pendapatan − pengeluaran harian"
        />
      </div>

      {/* Tarif info banner (Revisi jam operasional sampai 23:00) */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
              <Icon name="field" size={20}/>
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900">Struktur Tarif Lapangan Viva La Vida (07:00 – 23:00)</div>
              <div className="text-xs text-slate-600">Jam operasional tutup pukul 23:00 WIB (Jam 11 Malam)</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-bold text-slate-800 shadow-sm border border-emerald-100">
              <span className="text-amber-500">🌅</span> 07:00–14:00: <strong className="text-emerald-700">Rp 250.000/jam</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-bold text-slate-800 shadow-sm border border-emerald-100">
              <span className="text-orange-500">⛅</span> 15:00–16:00: <strong className="text-emerald-700">Rp 300.000/jam</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-bold text-slate-800 shadow-sm border border-emerald-100">
              <span className="text-indigo-500">🌙</span> 17:00–23:00: <strong className="text-emerald-700">Rp 350.000/jam</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RevenueChart/>
        <Breakdown/>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4 sm:p-5">
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-900">Transaksi Terbaru & Otorisasi Void/Refund</div>
            <div className="text-[11px] sm:text-xs text-slate-500">Pembaruan realtime jadwal booking, pembayaran, dan aksi supervisor</div>
          </div>
          <button onClick={() => setActive("Transaksi POS")} className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700">
            Buka Kasir POS <Icon name="arrow" size={14}/>
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 mx-auto mb-3">
              <Icon name="cart" size={24}/>
            </div>
            <div className="text-sm font-bold text-slate-700">Belum Ada Transaksi</div>
            <div className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Data transaksi masih bersih. Silakan input booking baru di kasir POS untuk menguji coba sistem bersama client.
            </div>
            <Button onClick={() => setActive("Transaksi POS")} className="mt-4 !py-2 !px-4 text-xs font-bold mx-auto">
              Buka Kasir POS Sekarang
            </Button>
          </div>
        ) : (
          <>
            {/* Mobile View: Cards */}
            <div className="divide-y divide-slate-100 sm:hidden">
              {transactions.slice(0, 6).map((row) => (
                <div key={row.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{row.customer}</span>
                    <Badge
                      tone={
                        row.status === "Lunas"
                          ? "green"
                          : row.status === "DP"
                          ? "yellow"
                          : row.status === "Void"
                          ? "red"
                          : row.status === "Refund"
                          ? "yellow"
                          : "gray"
                      }
                    >
                      {row.status === "Void" ? "🛑 Void" : row.status === "Refund" ? "↩️ Refund" : row.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Icon name="field" size={14}/> {row.item} ({row.durationHours} Jam)</span>
                    <span className="flex items-center gap-1"><Icon name="clock" size={14}/> {row.schedule}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">{row.id}</span>
                    <span className={`font-extrabold ${row.status === "Void" ? "line-through text-rose-500" : "text-slate-900"}`}>{rupiah(row.total)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop View: Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>{["ID Transaksi","Pelanggan","Lapangan & Durasi","Jadwal","Total","Status"].map(h => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 6).map((row) => (
                    <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5 font-bold text-slate-800 font-mono text-xs">{row.id}</td>
                      <td className="px-5 py-3.5 text-slate-800 font-bold">{row.customer}</td>
                      <td className="px-5 py-3.5 text-slate-600">{row.item} ({row.durationHours} Jam)</td>
                      <td className="px-5 py-3.5 text-slate-600 font-semibold">{row.schedule}</td>
                      <td className={`px-5 py-3.5 font-black ${row.status === "Void" ? "line-through text-rose-500" : "text-slate-900"}`}>
                        {rupiah(row.total)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          tone={
                            row.status === "Lunas"
                              ? "green"
                              : row.status === "DP"
                              ? "yellow"
                              : row.status === "Void"
                              ? "red"
                              : row.status === "Refund"
                              ? "yellow"
                              : "gray"
                          }
                        >
                          {row.status === "Void" ? "🛑 Void (Batal)" : row.status === "Refund" ? "↩️ Refund" : row.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function Counter({ label, price, value, setValue }: { label: string; price: number; value: number; setValue: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600 shadow-sm">
          <Icon name="box" size={20}/>
        </div>
        <div>
          <div className="text-sm font-bold text-slate-800">{label}</div>
          <div className="text-xs text-slate-400">{rupiah(price)} / unit</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setValue(Math.max(0, value - 1))}
          className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
        >
          -
        </button>
        <span className="w-6 text-center text-sm font-bold">{value}</span>
        <button
          type="button"
          onClick={() => setValue(value + 1)}
          className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
        >
          +
        </button>
      </div>
    </div>
  );
}

function POS({
  transactions,
  onAddTransaction,
  onOpenVoidModal,
  onViewShift,
  rupiah,
}: {
  transactions: TransactionRecord[];
  onAddTransaction: (tx: TransactionRecord) => void;
  onOpenVoidModal: (txId?: string) => void;
  onViewShift?: () => void;
  rupiah: (val: number) => string;
}) {
  const [customer, setCustomer] = useState("");
  const [status, setStatus] = useState<"Lunas" | "DP" | "Split">("Lunas");
  const [method, setMethod] = useState("QRIS");
  const [selectedBank, setSelectedBank] = useState("BCA");
  const [customBank, setCustomBank] = useState("");

  // DP state
  const [dpAmountInput, setDpAmountInput] = useState<string>("");

  // Split state (Sebagian Cash, sebagian Non-Cash)
  const [splitCashInput, setSplitCashInput] = useState<string>("");
  const [splitNonCashChannel, setSplitNonCashChannel] = useState<string>("BCA QR");

  // Sewa Sepatu (Harga mulai dari 10 rb)
  const [shoeStandard, setShoeStandard] = useState(0); // Standar: Rp 10.000 / pasang
  const [shoePro, setShoePro] = useState(0); // Pro: Rp 15.000 / pasang

  // Sewa Rompi (Berbayar: Rp 10.000 / set, TANPA opsi warna)
  const [rompiCount, setRompiCount] = useState(0);

  const transferBanks = ["BCA", "Mandiri", "BNI", "BRI", "BTN", "BSI", "CIMB Niaga", "Lainnya"];
  const qrisChannels = ["BCA QR", "GoPay", "OVO", "Dana", "ShopeePay", "Mandiri QR", "BRImo QR", "Lainnya"];

  const getFullMethodName = () => {
    if (method === "Cash") return "Cash (Tunai)";
    const bank = selectedBank === "Lainnya" ? (customBank.trim() || "Bank Lainnya") : selectedBank;
    if (method === "QRIS") return `QRIS (${bank})`;
    if (method === "Transfer") return `Transfer Bank (${bank})`;
    if (method === "Split") return `Split (Cash + ${bank})`;
    return method;
  };

  // Dynamic booking state: jangan auto-isi jam (bisa hanya sewa aset/perlengkapan)
  const [startHour, setStartHour] = useState<number | null>(null);
  const [durationHours, setDurationHours] = useState(2); // default durasi ketika jam dipilih
  const [date, setDate] = useState("2024-10-21");

  const [shiftModal, setShiftModal] = useState(false);
  const [cashActual, setCashActual] = useState("");
  const [message, setMessage] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Court calculation: jika startHour null, berarti tidak sewa lapangan (Rp 0)
  const courtCalc = useMemo(() => {
    if (startHour === null) {
      return { total: 0, breakdown: [], timeRange: "Tanpa Sewa Lapangan", duration: 0 };
    }
    return calculateCourtRental(startHour, durationHours);
  }, [startHour, durationHours]);

  const shoeStandardTotal = shoeStandard * 10000;
  const shoeProTotal = shoePro * 15000;
  const shoeTotal = shoeStandardTotal + shoeProTotal;
  const rompiTotal = rompiCount * 10000;
  const total = courtCalc.total + shoeTotal + rompiTotal;
  const expectedCash = 1850000;
  const difference = Number(cashActual || 0) - expectedCash;

  const handleProcessOrder = () => {
    if (total === 0) {
      setMessage("⚠️ Tagihan masih Rp 0. Silakan pilih jam booking lapangan atau tentukan sewa aset (sepatu / rompi).");
      return;
    }

    const defaultDp = Math.round(total / 2);
    const parsedDp = dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : defaultDp;
    const remainingDp = Math.max(0, total - parsedDp);

    const defaultSplitCash = Math.round(total / 2);
    const parsedSplitCash = splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : defaultSplitCash;
    const remainingSplitNonCash = Math.max(0, total - parsedSplitCash);

    const hasCourt = courtCalc.total > 0;
    const hasAssets = shoeTotal > 0 || rompiTotal > 0;
    const itemLabel = hasCourt && hasAssets ? "Lapangan Utama + Aset" : hasCourt ? "Lapangan Utama" : "Sewa Aset & Perlengkapan";

    const newTxId = `#TRX-${Math.floor(1032 + Math.random() * 50)}`;
    const newTx: TransactionRecord = {
      id: newTxId,
      customer: customer.trim() || (hasCourt ? "Pelanggan Viva" : "Penyewa Aset Lapangan"),
      item: itemLabel,
      schedule: hasCourt ? courtCalc.timeRange : "Hanya Sewa Aset",
      startHour: startHour !== null ? startHour : undefined,
      durationHours: courtCalc.duration,
      courtFee: courtCalc.total,
      shoeStandardCount: shoeStandard,
      shoeStandardFee: shoeStandardTotal,
      shoeProCount: shoePro,
      shoeProFee: shoeProTotal,
      rompiCount,
      rompiFee: rompiTotal,
      total,
      status: status as TransactionStatus,
      paymentMethod:
        status === "Split"
          ? `Split (Cash + ${splitNonCashChannel})`
          : status === "DP"
          ? `DP (${getFullMethodName()})`
          : getFullMethodName(),
      dpAmount: status === "DP" ? parsedDp : undefined,
      remainingAmount: status === "DP" ? remainingDp : undefined,
      splitCashAmount: status === "Split" ? parsedSplitCash : undefined,
      splitNonCashAmount: status === "Split" ? remainingSplitNonCash : undefined,
      splitNonCashMethod: status === "Split" ? splitNonCashChannel : undefined,
      date: "21 Okt 2024",
      operator: "Kasir Eka",
    };
    onAddTransaction(newTx);
    setReceiptOpen(true);
    setMessage(`Transaksi ${newTxId} (${status}) berhasil diproses dan disimpan ke sistem!`);
  };

  const downloadReceipt = () => {
    const hasCourt = courtCalc.total > 0;
    const receipt = `VIVA LA VIDA MINI SOCCER
STRUK DIGITAL #TRX-1031
${date} · ${hasCourt ? `${courtCalc.timeRange} (${courtCalc.duration} Jam)` : "Hanya Sewa Aset / Perlengkapan"}

Pelanggan: ${customer.trim() || (hasCourt ? "FC Garuda Muda" : "Penyewa Aset Lapangan")}
${hasCourt ? `Lapangan Viva La Vida:\n${courtCalc.breakdown.map((b) => ` - Slot ${b.label} (${b.tier}): ${rupiah(b.rate)}`).join("\n")}\nSubtotal Lapangan: ${rupiah(courtCalc.total)}\n` : "Sewa Lapangan: Tidak Ada (Hanya Sewa Aset)\n"}${shoeStandard > 0 ? `Sewa Sepatu Futsal Standar (${shoeStandard} pasang x Rp 10.000): ${rupiah(shoeStandardTotal)}\n` : ""}${shoePro > 0 ? `Sewa Sepatu Futsal Pro (${shoePro} pasang x Rp 15.000): ${rupiah(shoeProTotal)}\n` : ""}${rompiCount > 0 ? `Sewa Rompi Tim Pertandingan (${rompiCount} set x Rp 10.000): ${rupiah(rompiTotal)}\n` : ""}${hasCourt ? "Bola Match Standar: Termasuk (Gratis - 2 Bola)\n" : ""}--------------------------------
TOTAL TAGIHAN: ${rupiah(total)}
Status: ${status}
${status === "DP" ? `Nominal DP Dibayar: ${rupiah(dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))}\nSisa Pelunasan di Lokasi: ${rupiah(Math.max(0, total - (dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}\n` : ""}${status === "Split" ? `Porsi Tunai (Cash): ${rupiah(splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))}\nPorsi Non-Tunai (${splitNonCashChannel}): ${rupiah(Math.max(0, total - (splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}\n` : ""}Metode: ${status === "Split" ? `Split (Cash + ${splitNonCashChannel})` : status === "DP" ? `DP (${getFullMethodName()})` : getFullMethodName()}

Jam Operasional: 07:00 – 23:00 WIB
Terima kasih sudah berkunjung ke Viva La Vida Mini Soccer.`;
    const url = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "struk-TRX-1031.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-2xl font-extrabold text-slate-900">Transaksi Baru & Kasir</div>
          <div className="text-sm text-slate-500">Booking lapangan fleksibel multi-jam (07:00–23:00), sepatu mulai 10rb, dan rompi berbayar</div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"/>
          <button onClick={() => onViewShift && onViewShift()} className="text-left hover:opacity-80 transition cursor-pointer">
            <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">SHIFT AKTIF ➔</div>
            <div className="text-xs font-bold text-emerald-800">15:04 – sekarang</div>
          </button>
          <Button className="!px-3 !py-2" variant="secondary" onClick={() => onViewShift ? onViewShift() : setShiftModal(true)}>
            Detail & Laporan Shift
          </Button>
        </div>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <span className="flex items-center gap-2"><Icon name="check" size={18}/>{message}</span>
          <button onClick={() => setMessage("")}><Icon name="close" size={16}/></button>
        </div>
      )}

      {/* Info Tarif Field dengan Jam Operasional Tutup 23:00 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600 font-bold"><Icon name="sun" size={16}/></div>
          <div>
            <div className="text-[11px] font-bold text-slate-500">Pagi – Siang (07:00–14:00)</div>
            <div className="text-sm font-extrabold text-slate-900">Rp 250.000 <span className="text-[10px] font-normal text-slate-400">/ jam</span></div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-orange-50 text-orange-600 font-bold"><Icon name="trend" size={16}/></div>
          <div>
            <div className="text-[11px] font-bold text-slate-500">Sore (15:00–16:00)</div>
            <div className="text-sm font-extrabold text-slate-900">Rp 300.000 <span className="text-[10px] font-normal text-slate-400">/ jam</span></div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600 font-bold"><Icon name="moon" size={16}/></div>
          <div>
            <div className="text-[11px] font-bold text-slate-500">Malam (17:00–23:00)</div>
            <div className="text-sm font-extrabold text-slate-900">Rp 350.000 <span className="text-[10px] font-normal text-slate-400">/ jam (tutup 23:00)</span></div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <div className="space-y-4 sm:space-y-5">
          <Card className="p-4 sm:p-5">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-sm font-black text-emerald-600">1</span>
                <div>
                  <div className="font-bold text-slate-900 text-sm sm:text-base">Detail Booking Lapangan & Waktu Main</div>
                  <div className="text-[11px] text-slate-400">Jam operasional 07:00 s.d. 23:00 (Opsional: Kosongkan jika hanya sewa aset)</div>
                </div>
              </div>
              {startHour !== null ? (
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs font-bold">
                    ✓ {courtCalc.timeRange} ({courtCalc.duration} Jam)
                  </span>
                  <button
                    type="button"
                    onClick={() => setStartHour(null)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
                    title="Batalkan pilihan jam lapangan"
                  >
                    ✕ Hapus Jam
                  </button>
                </div>
              ) : (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                  ⚪ Tanpa Sewa Lapangan (Hanya Aset)
                </span>
              )}
            </div>

            <label className="mb-1.5 block text-xs font-bold text-slate-700">Nama Pelanggan / Tim</label>
            <input
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Contoh: FC Garuda Muda atau Nama Penyewa"
              className="mb-4 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 sm:py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
            />

            <div className="grid gap-3 sm:grid-cols-2 mb-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Tanggal Booking</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm font-medium"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Durasi Main {startHour === null && <span className="text-slate-400 font-normal">(Dipakai saat jam dipilih)</span>}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((d) => {
                    const isDisabled = startHour !== null && startHour + d > 23;
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setDurationHours(d)}
                        className={`rounded-xl border py-2.5 text-xs font-black transition active:scale-95 ${
                          isDisabled
                            ? "border-slate-100 bg-slate-100 text-slate-300 cursor-not-allowed"
                            : durationHours === d
                            ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                        title={isDisabled ? "Melebihi jam tutup 23:00" : `${d} Jam`}
                      >
                        {d} Jam
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700">
                  Pilih Jam Mulai (07:00 – 22:00)
                </label>
                {startHour !== null ? (
                  <span className="text-xs font-bold text-emerald-700">
                    Total: <span className="underline">{courtCalc.timeRange}</span> ({courtCalc.duration} Jam)
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500 italic">
                    Klik jam untuk memilih (opsional)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((h) => {
                  const isSelected = startHour === h;
                  const rate = getHourRate(h);
                  const isMorning = h < 15;
                  const isAfternoon = h >= 15 && h < 17;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setStartHour(null);
                        } else {
                          setStartHour(h);
                          if (h + durationHours > 23) {
                            setDurationHours(Math.max(1, 23 - h));
                          }
                        }
                      }}
                      className={`rounded-xl border p-2 text-left transition active:scale-95 ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/20 ring-2 ring-emerald-400"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className={`text-xs font-black ${isSelected ? "text-white" : "text-slate-900"}`}>
                        {String(h).padStart(2, "0")}:00
                      </div>
                      <div className={`text-[10px] mt-0.5 font-semibold ${isSelected ? "text-emerald-100" : isMorning ? "text-amber-600" : isAfternoon ? "text-orange-600" : "text-emerald-600"}`}>
                        {rate / 1000}rb/j
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rincian Jam yang Dipilih */}
            {startHour !== null ? (
              <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                <div className="text-xs font-bold text-emerald-900 mb-2 flex items-center justify-between">
                  <span>Rincian Tarif Berdasarkan Jam ({courtCalc.duration} Jam Main):</span>
                  <span className="text-xs font-extrabold text-emerald-700">{rupiah(courtCalc.total)}</span>
                </div>
                <div className="space-y-1.5 text-xs text-emerald-800">
                  {courtCalc.breakdown.map((b, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white/70 rounded-lg px-2.5 py-1.5 border border-emerald-100/60">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>
                        <span className="font-semibold">{b.label}</span>
                        <span className="text-[11px] text-slate-500">({b.tier})</span>
                      </span>
                      <span className="font-extrabold text-slate-800">{rupiah(b.rate)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3 text-center text-xs text-slate-500">
                ⚪ <strong>Belum ada jam lapangan yang dipilih.</strong> Biaya sewa lapangan: <strong>Rp 0</strong>.
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Pelanggan hanya menyewa aset (sepatu/rompi)? Cukup tentukan jumlah di bawah tanpa memilih jam.
                </div>
              </div>
            )}
          </Card>

          {/* PERLENGKAPAN: SEPATU MULAI 10RB & ROMPI BERBAYAR TANPA OPSI WARNA */}
          <Card className="p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-sm font-black text-emerald-600">2</span>
                <div>
                  <div className="font-bold text-slate-900 text-sm sm:text-base">Sewa Sepatu & Rompi Pertandingan</div>
                  <div className="text-[11px] text-slate-400">Sepatu mulai 10rb dan rompi pertandingan berbayar</div>
                </div>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                Sepatu Mulai Rp 10.000 / pasang
              </span>
            </div>

            <div className="space-y-3">
              {/* Opsi Sepatu Standar (10k) & Sepatu Pro (15k) */}
              <div className="grid gap-3 sm:grid-cols-2">
                <Counter label="Sepatu Standar" price={10000} value={shoeStandard} setValue={setShoeStandard} />
                <Counter label="Sepatu Pro / Grip" price={15000} value={shoePro} setValue={setShoePro} />
              </div>

              {/* Opsi Rompi Berbayar Tanpa Pilihan Warna */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Icon name="shirt" size={20}/>
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-800">Sewa Rompi Pertandingan</div>
                      <div className="text-xs text-slate-400">Rp 10.000 / set (berisi 12 rompi bernomor)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRompiCount(Math.max(0, rompiCount - 1))}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{rompiCount}</span>
                    <button
                      type="button"
                      onClick={() => setRompiCount(rompiCount + 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-xl">
                  ℹ️ <strong>Ketentuan Rompi:</strong> Rompi bernomor tanding langsung disiapkan oleh petugas lapangan sesuai ketersediaan tanpa opsi warna.
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/70 p-3 text-xs text-emerald-800">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 shadow-sm">
                <Icon name="check" size={18}/>
              </span>
              <div>
                <div className="font-bold text-emerald-950">Bola Match FIFA Gratis</div>
                <div className="text-[11px] text-emerald-700 leading-tight">
                  Bola pertandingan resmi mini soccer disediakan gratis untuk setiap jadwal sewa lapangan Viva La Vida.
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Order Summary */}
        <Card className="h-fit overflow-hidden shadow-md">
          <div className="flex items-center justify-between bg-[#0b2721] p-4 sm:p-5 text-white">
            <div>
              <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-300">Ringkasan Tagihan</div>
              <div className="mt-0.5 text-base sm:text-lg font-black">Booking Kasir</div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md">
              <img src="/logo-black.png" alt="Logo" className="h-full w-full object-contain" />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="space-y-2.5 border-b border-dashed border-slate-200 pb-3.5 text-xs sm:text-sm">
              {courtCalc.total > 0 ? (
                <div className="flex justify-between text-slate-500">
                  <span>Lapangan ({courtCalc.duration} Jam · {courtCalc.timeRange})</span>
                  <span className="font-bold text-slate-800">{rupiah(courtCalc.total)}</span>
                </div>
              ) : (
                <div className="flex justify-between text-slate-400 text-xs italic">
                  <span>Sewa Lapangan</span>
                  <span>Tidak Dipilih (Rp 0)</span>
                </div>
              )}
              {shoeStandard > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Sepatu Standar ({shoeStandard} psg × Rp 10.000)</span>
                  <span className="font-bold text-slate-800">{rupiah(shoeStandardTotal)}</span>
                </div>
              )}
              {shoePro > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Sepatu Pro ({shoePro} psg × Rp 15.000)</span>
                  <span className="font-bold text-slate-800">{rupiah(shoeProTotal)}</span>
                </div>
              )}
              {rompiCount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Sewa Rompi ({rompiCount} set × Rp 10.000)</span>
                  <span className="font-bold text-slate-800">{rupiah(rompiTotal)}</span>
                </div>
              )}
              {courtCalc.total > 0 && (
                <div className="flex justify-between text-emerald-600 text-[11px] font-semibold">
                  <span>Bola Match Standar</span>
                  <span>Gratis (2 Unit)</span>
                </div>
              )}
            </div>

            <div className="flex items-end justify-between py-3.5 sm:py-4">
              <span className="text-xs sm:text-sm font-bold text-slate-600">Total Tagihan</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{rupiah(total)}</span>
            </div>

            <div className="mb-3.5">
              <div className="mb-1.5 text-xs font-bold text-slate-600">Status Pembayaran</div>
              <div className="grid grid-cols-3 gap-2">
                {(["Lunas", "DP", "Split"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setStatus(s);
                      if (s === "Split") setMethod("Split");
                    }}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      status === s
                        ? "border-emerald-500 bg-emerald-500 text-white shadow-sm ring-2 ring-emerald-300"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {s === "Lunas" ? "Lunas" : s === "DP" ? "DP (Uang Muka)" : "Split Bill"}
                  </button>
                ))}
              </div>

              {/* Box Pengaturan DP */}
              {status === "DP" && (
                <div className="mt-3 rounded-2xl bg-amber-50 p-3.5 border border-amber-200/80 space-y-2">
                  <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
                    <span>Pengaturan Uang Muka (DP):</span>
                    <span className="text-[10px] text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-full font-semibold">Wajib Lunas Sebelum Kick-off</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Nominal DP Dibayar Sekarang:
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rp</span>
                      <input
                        type="text"
                        placeholder={(Math.round(total / 2)).toLocaleString("id-ID")}
                        value={dpAmountInput ? Number(dpAmountInput.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                        onChange={(e) => setDpAmountInput(e.target.value.replace(/\D/g, ""))}
                        className="w-full rounded-xl border border-amber-300 bg-white py-1.5 pl-8 pr-3 text-xs font-bold text-slate-900 outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1.5 border-t border-amber-200 font-semibold text-amber-900">
                    <span>Sisa Pelunasan di Lokasi:</span>
                    <span className="font-bold text-amber-800">
                      {rupiah(Math.max(0, total - (dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}
                    </span>
                  </div>
                </div>
              )}

              {/* Box Pengaturan Split Bill */}
              {status === "Split" && (
                <div className="mt-3 rounded-2xl bg-blue-50 p-3.5 border border-blue-200/80 space-y-2.5">
                  <div className="text-xs font-bold text-blue-900 flex items-center justify-between">
                    <span>Pembagian Split Bill:</span>
                    <span className="text-[10px] text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-full font-semibold">Tunai + Non-Tunai</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        1. Porsi Tunai (Cash):
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">Rp</span>
                        <input
                          type="text"
                          placeholder={(Math.round(total / 2)).toLocaleString("id-ID")}
                          value={splitCashInput ? Number(splitCashInput.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                          onChange={(e) => setSplitCashInput(e.target.value.replace(/\D/g, ""))}
                          className="w-full rounded-xl border border-blue-300 bg-white py-1.5 pl-8 pr-2 text-xs font-bold text-slate-900 outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        2. Porsi Non-Tunai:
                      </label>
                      <div className="rounded-xl border border-blue-200 bg-white py-1.5 px-2.5 text-xs font-bold text-blue-800">
                        {rupiah(Math.max(0, total - (splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Metode untuk Pembayaran Non-Tunai:
                    </label>
                    <select
                      value={splitNonCashChannel}
                      onChange={(e) => setSplitNonCashChannel(e.target.value)}
                      className="w-full rounded-xl border border-blue-200 bg-white p-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                      <option value="BCA QR">QRIS BCA (BCA QR)</option>
                      <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                      <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                      <option value="Transfer Bank BRI">Transfer Bank BRI</option>
                      <option value="GoPay">QRIS GoPay</option>
                      <option value="OVO / Dana">QRIS OVO / Dana</option>
                    </select>
                  </div>
                  <div className="rounded-xl bg-blue-100/70 p-2 text-[11px] text-blue-900 font-semibold flex items-center justify-between">
                    <span>Total Pas:</span>
                    <span>
                      Cash {rupiah(splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))} + {splitNonCashChannel} {rupiah(Math.max(0, total - (splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))} = {rupiah(total)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {status !== "Split" && (
              <div className="mb-4">
                <div className="mb-1.5 text-xs font-bold text-slate-600">Metode Pembayaran</div>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {["QRIS", "Cash", "Transfer"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        method === m
                          ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

              {method === "QRIS" && (
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs font-semibold text-slate-700"
                >
                  {qrisChannels.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              )}

              {method === "Transfer" && (
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs font-semibold text-slate-700"
                >
                  {transferBanks.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              )}
            </div>
            )}

            <div className="space-y-2 pt-1">
              <Button className="w-full !py-3 !text-sm sm:!text-base" onClick={handleProcessOrder}>
                <Icon name="receipt" size={18}/> Proses & Buat Struk Digital
              </Button>
              <Button variant="secondary" className="w-full !py-2.5 text-xs sm:text-sm" onClick={() => setMessage("Tautan struk digital siap dibagikan melalui WhatsApp.")}>
                <Icon name="whatsapp" size={18}/> Bagikan via WhatsApp
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* INTERAKTIF VOID / REFUND CARD & DAFTAR TRANSAKSI HARI INI */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="font-bold text-slate-900 text-base">Ada transaksi salah input atau batal?</div>
            <div className="text-xs text-slate-500">
              Kasir dapat mengajukan Void / Refund interaktif dengan verifikasi Kode Otorisasi PIN Supervisor (terekam ke Audit Log).
            </div>
          </div>
          <Button variant="danger" onClick={() => onOpenVoidModal()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Buka Otorisasi Void / Refund
          </Button>
        </div>

        {/* Daftar Cepat Transaksi Kasir Hari Ini */}
        <div className="mt-4 border-t border-slate-100 pt-3">
          <div className="text-xs font-bold text-slate-700 mb-2">Transaksi Shift Hari Ini:</div>
          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {transactions.slice(0, 5).map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800 font-mono">{t.id}</span>
                  <span className="text-slate-500 ml-2">· {t.customer} ({t.schedule})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-bold ${t.status === "Void" ? "line-through text-rose-500" : "text-slate-900"}`}>{rupiah(t.total)}</span>
                  <Badge tone={t.status === "Lunas" ? "green" : t.status === "DP" ? "yellow" : t.status === "Void" ? "red" : "yellow"}>
                    {t.status}
                  </Badge>
                  {t.status !== "Void" && t.status !== "Refund" && (
                    <button
                      type="button"
                      onClick={() => onOpenVoidModal(t.id)}
                      className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                    >
                      Void / Refund
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Modal Shift */}
      {shiftModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <Card className="w-full max-w-md overflow-hidden">
            <div className="bg-[#0b2721] p-5 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold">Selesai Shift Kasir</div>
                  <div className="text-xs text-slate-400">Rekonsiliasi kas sebelum serah terima</div>
                </div>
                <button onClick={() => setShiftModal(false)}><Icon name="close"/></button>
              </div>
            </div>
            <div className="p-5">
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[10px] font-semibold text-slate-400">TRANSAKSI SHIFT</div>
                  <div className="mt-1 text-lg font-extrabold">{transactions.length}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[10px] font-semibold text-slate-400">TUNAI MENURUT SISTEM</div>
                  <div className="mt-1 text-lg font-extrabold">{rupiah(expectedCash)}</div>
                </div>
              </div>
              <label className="block text-xs font-bold text-slate-600">
                Uang tunai aktual di laci
                <input autoFocus value={cashActual} onChange={(event) => setCashActual(event.target.value.replace(/\D/g,""))} placeholder="Masukkan jumlah hasil hitung" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-base font-bold"/>
              </label>
              {cashActual && (
                <div className={`mt-4 rounded-xl p-4 ${difference === 0 ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                  <div className="text-xs font-semibold">Selisih kas</div>
                  <div className="mt-1 text-xl font-extrabold">{difference >= 0 ? "+" : "−"} {rupiah(Math.abs(difference))}</div>
                  <div className="mt-1 text-[11px]">{difference === 0 ? "Kas cocok. Shift siap ditutup." : "Periksa kembali uang tunai sebelum menutup shift."}</div>
                </div>
              )}
              <div className="mt-5 flex gap-2">
                <Button variant="ghost" className="flex-1" onClick={() => setShiftModal(false)}>Batal</Button>
                <Button className="flex-1" onClick={() => { if (cashActual) { setShiftModal(false); setMessage(`Shift ditutup. Selisih kas ${rupiah(difference)} tercatat di audit log.`); } }}>Konfirmasi & Tutup</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Modal Receipt */}
      {receiptOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="my-4 w-full max-w-md">
            <div className="mb-3 flex items-center justify-between text-white">
              <div>
                <div className="font-bold">Struk Digital</div>
                <div className="text-xs text-slate-300">Preview sebelum dibagikan ke pelanggan</div>
              </div>
              <button onClick={() => setReceiptOpen(false)} className="rounded-lg bg-white/10 p-2"><Icon name="close"/></button>
            </div>
            <div className="overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="bg-[#0b2721] p-6 text-center text-white">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-xl ring-2 ring-emerald-400/20">
                  <img src="/logo-black.png" alt="Viva La Vida Logo" className="h-full w-full object-contain" />
                </div>
                <div className="text-base font-extrabold tracking-wide">VIVA LA VIDA</div>
                <div className="text-[10px] font-bold tracking-[.2em] text-emerald-400">MINI SOCCER</div>
                <div className="mt-1 text-[10px] text-slate-300">Jam Operasional: 07:00 – 23:00 WIB</div>
              </div>
              <div className="p-6">
                <div className="mb-5 flex items-start justify-between border-b border-dashed border-slate-200 pb-4">
                  <div>
                    <div className="text-[10px] text-slate-400">NOMOR TRANSAKSI</div>
                    <div className="text-sm font-extrabold">#TRX-1031</div>
                  </div>
                  <div className="text-right">
                    <Badge tone={status === "Lunas" ? "green" : status === "DP" ? "yellow" : "red"}>{status}</Badge>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {date} · {courtCalc.total > 0 ? courtCalc.timeRange : "Hanya Sewa Aset"}
                    </div>
                  </div>
                </div>
                <div className="mb-4">
                  <div className="text-[10px] text-slate-400">PELANGGAN</div>
                  <div className="mt-1 text-sm font-bold">{customer || (courtCalc.total > 0 ? "FC Garuda Muda" : "Penyewa Aset Lapangan")}</div>
                </div>
                <div className="space-y-3 border-b border-dashed border-slate-200 pb-4 text-sm">
                  {courtCalc.total > 0 ? (
                    <div className="flex justify-between">
                      <div>
                        <div className="text-slate-800 font-semibold">Lapangan ({courtCalc.duration} Jam)</div>
                        <div className="text-[11px] text-slate-400">{courtCalc.timeRange}</div>
                      </div>
                      <span className="font-semibold">{rupiah(courtCalc.total)}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-xs text-slate-500 italic">
                      <span>Sewa Lapangan</span>
                      <span>Tidak Ada (Hanya Sewa Aset)</span>
                    </div>
                  )}
                  {shoeStandard > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Sewa Sepatu Standar ({shoeStandard} pasang × Rp 10.000)</span>
                      <span className="font-semibold">{rupiah(shoeStandardTotal)}</span>
                    </div>
                  )}
                  {shoePro > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Sewa Sepatu Pro ({shoePro} pasang × Rp 15.000)</span>
                      <span className="font-semibold">{rupiah(shoeProTotal)}</span>
                    </div>
                  )}
                  {rompiCount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Sewa Rompi Tim ({rompiCount} set × Rp 10.000)</span>
                      <span className="font-semibold">{rupiah(rompiTotal)}</span>
                    </div>
                  )}
                  {courtCalc.total > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                      <span>Bola Match Standar</span>
                      <span>Gratis (2 Bola)</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">Status Pembayaran</span>
                    <span className="font-extrabold text-slate-900">
                      {status === "Lunas" ? "Lunas" : status === "DP" ? "DP (Uang Muka)" : "Split Bill"}
                    </span>
                  </div>
                  {status === "DP" && (
                    <>
                      <div className="flex justify-between text-xs text-amber-800">
                        <span>Nominal DP Dibayar:</span>
                        <span className="font-bold">{rupiah(dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))}</span>
                      </div>
                      <div className="flex justify-between text-xs text-amber-800 font-bold">
                        <span>Sisa Pelunasan di Lokasi:</span>
                        <span>{rupiah(Math.max(0, total - (dpAmountInput ? parseInt(dpAmountInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}</span>
                      </div>
                    </>
                  )}
                  {status === "Split" && (
                    <>
                      <div className="flex justify-between text-xs text-blue-800">
                        <span>Porsi Tunai (Cash):</span>
                        <span className="font-bold">{rupiah(splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))}</span>
                      </div>
                      <div className="flex justify-between text-xs text-blue-800">
                        <span>Porsi {splitNonCashChannel}:</span>
                        <span className="font-bold">{rupiah(Math.max(0, total - (splitCashInput ? parseInt(splitCashInput.replace(/\D/g, "") || "0", 10) : Math.round(total / 2))))}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">Metode</span>
                    <span className="font-semibold text-slate-800">
                      {status === "Split" ? `Split (Cash + ${splitNonCashChannel})` : status === "DP" ? `DP (${getFullMethodName()})` : getFullMethodName()}
                    </span>
                  </div>
                </div>
                <div className="flex items-end justify-between py-4">
                  <span className="text-sm font-bold">TOTAL</span>
                  <span className="text-2xl font-extrabold text-emerald-600">{rupiah(total)}</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="grid h-14 w-14 shrink-0 grid-cols-5 gap-0.5 rounded-lg bg-white p-2 ring-1 ring-slate-200">
                    {Array.from({length:25}).map((_, index) => <span key={index} className={index % 3 === 0 || index % 7 === 0 ? "bg-slate-900" : "bg-white"}/>)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Struk terverifikasi</div>
                    <div className="text-[10px] leading-relaxed text-slate-400">Pindai kode untuk melihat status pembayaran terbaru.</div>
                  </div>
                </div>
                <div className="mt-5 flex gap-2">
                  <Button variant="secondary" className="flex-1" onClick={downloadReceipt}><Icon name="download"/> Unduh</Button>
                  <Button className="flex-1" onClick={() => setReceiptOpen(false)}>Selesai</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Data Aset termasuk Rompi Tim berbayar dan Sepatu mulai 10 rb
const assetsList = [
  { name: "Rompi Tim Hijau Neon (Set)", category: "Rompi", total: "12 pcs", available: "12 pcs", rented: "0", maintenance: "0", price: "Rp 10.000 / set", isFee: true, note: "Rompi tanding bernomor - sewa berbayar" },
  { name: "Rompi Tim Oranye Stabilo (Set)", category: "Rompi", total: "12 pcs", available: "12 pcs", rented: "0", maintenance: "0", price: "Rp 10.000 / set", isFee: true, note: "Rompi tanding bernomor - sewa berbayar" },
  { name: "Rompi Tim Biru Royal (Set)", category: "Rompi", total: "12 pcs", available: "10 pcs", rented: "2 pcs", maintenance: "0", price: "Rp 10.000 / set", isFee: true, note: "Rompi tanding bernomor - sewa berbayar" },
  { name: "Rompi Tim Merah Cabai (Set)", category: "Rompi", total: "12 pcs", available: "12 pcs", rented: "0", maintenance: "0", price: "Rp 10.000 / set", isFee: true, note: "Rompi tanding bernomor - sewa berbayar" },
  { name: "Sepatu Futsal Standar (All-Size)", category: "Sepatu", total: "24 pasang", available: "18 pasang", rented: "4 pasang", maintenance: "2 pasang", price: "Rp 10.000 / pasang", isFee: true, note: "Tarif sewa mulai dari 10 rb (size 38-44)" },
  { name: "Sepatu Futsal Pro / Grip", category: "Sepatu", total: "12 pasang", available: "10 pasang", rented: "2 pasang", maintenance: "0", price: "Rp 15.000 / pasang", isFee: true, note: "Sepatu futsal grip premium (size 39-43)" },
  { name: "Bola Match Standar FIFA", category: "Bola", total: "12 unit", available: "10 unit", rented: "2 unit", maintenance: "0", price: "Termasuk Lapangan", isFee: false, note: "Fasilitas gratis sewa venue (size 5)" },
  { name: "Jaring Gawang Premium", category: "Fasilitas", total: "4 set", available: "3 set", rented: "0", maintenance: "1 set", price: "Fasilitas Tetap", isFee: false, note: "Perlengkapan lapangan utama" },
];

function Assets() {
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState("Semua");
  const [search, setSearch] = useState("");

  const filtered = assetsList.filter((a) => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase());
    if (filter === "Rompi") return matchSearch && a.category === "Rompi";
    if (filter === "Sewa") return matchSearch && a.isFee;
    if (filter === "Gratis") return matchSearch && !a.isFee;
    return matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Kelola Aset & Peralatan</div>
          <div className="mt-0.5 text-xs sm:text-sm text-slate-500">Pantau stok rompi tim berbayar,mulai 10rb, dan inventaris</div>
        </div>
        <Button onClick={() => setModal(true)} className="!py-2.5 text-xs sm:text-sm">
          <Icon name="plus" size={17}/> Tambah Aset
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-4">
        <KpiCard title="Total Rompi Tim" value="48 Pcs" trend="4 Set" icon="shirt" subtitle="sewa berbayar Rp 10.000/set"/>
        <KpiCard title="Sepatu Futsal" value="36 Pasang" trend="28 siap sewa" icon="box" subtitle="tarif mulai Rp 10.000/pasang"/>
        <KpiCard title="Bola Match FIFA" value="12 Bola" trend="10 tersedia" icon="field" subtitle="fasilitas gratis sewa"/>
        <KpiCard title="Perlu Perhatian" value="2 Item" trend="-2,0%" icon="settings" subtitle="maintenance / perbaikan"/>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-3.5 sm:p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 min-w-48">
            <span className="absolute left-3 top-2.5 text-slate-400"><Icon name="search" size={18}/></span>
            <input
              type="text"
              placeholder="Cari aset (rompi, sepatu, bola)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {["Semua", "Rompi", "Sewa", "Gratis"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  filter === f
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f === "Semua" ? "Semua Aset" : f === "Rompi" ? "🎽 Rompi Tim" : f === "Sewa" ? "Aset Sewa Berbayar" : "Fasilitas Gratis"}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 sm:hidden">
          {filtered.map((item) => (
            <div key={item.name} className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  {item.category === "Rompi" && <span className="text-emerald-600"><Icon name="shirt" size={16}/></span>}
                  {item.category === "Sepatu" && <span className="text-emerald-600"><Icon name="box" size={16}/></span>}
                  {item.name}
                </span>
                <Badge tone={item.isFee ? "blue" : "green"}>{item.price}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2 rounded-xl text-[11px]">
                <div><span className="text-slate-400 block">Total</span><span className="font-bold text-slate-800">{item.total}</span></div>
                <div><span className="text-emerald-600 block">Siap</span><span className="font-bold text-emerald-700">{item.available}</span></div>
                <div><span className="text-amber-600 block">Disewa</span><span className="font-bold text-amber-700">{item.rented}</span></div>
              </div>
              <div className="text-[11px] text-slate-400">{item.note}</div>
            </div>
          ))}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {["Nama Aset / Perlengkapan", "Kategori", "Total Stok", "Tersedia", "Sedang Disewa", "Tarif Sewa", "Catatan"].map((h) => (
                  <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.name} className="hover:bg-slate-50/60 transition">
                  <td className="px-5 py-3.5 font-bold text-slate-800 flex items-center gap-2">
                    {r.category === "Rompi" && <span className="text-emerald-600"><Icon name="shirt" size={16}/></span>}
                    {r.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{r.category}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-700">{r.total}</td>
                  <td className="px-5 py-3.5 font-bold text-emerald-600">{r.available}</td>
                  <td className="px-5 py-3.5 font-semibold text-amber-600">{r.rented}</td>
                  <td className="px-5 py-3.5"><Badge tone={r.isFee ? "blue" : "green"}>{r.price}</Badge></td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <Card className="w-full max-w-md overflow-hidden">
            <div className="bg-[#0b2721] p-5 text-white flex justify-between items-center">
              <div><div className="text-lg font-bold">Tambah Aset Baru</div><div className="text-xs text-slate-400">Masukkan detail rompi, perlengkapan, atau aset baru</div></div>
              <button onClick={() => setModal(false)}><Icon name="close"/></button>
            </div>
            <div className="p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Kategori Aset</label>
                <input
                  placeholder="Contoh: Rompi Tim, Sepatu, Bola Match, dst."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-normal text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nama Aset</label>
                <input
                  placeholder="Contoh: Rompi Tim Hitam (Set 12 pcs)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-normal text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Jumlah Total</label>
                  <input
                    placeholder="Contoh: 12 pcs"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-normal text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Tarif Sewa</label>
                  <input
                    placeholder="Contoh: Rp 10.000/set"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-normal text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Catatan (Opsional)</label>
                <input
                  placeholder="Contoh: Rompi tanding bernomor - sewa berbayar"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-normal text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <Button variant="ghost" className="flex-1" onClick={() => setModal(false)}>Batal</Button>
                <Button className="flex-1" onClick={() => setModal(false)}>Simpan Aset</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// Biaya Operasional
const expenseItems = [
  { id: "e1", title: "Es Batu Kristal (Kantin & Kasir)", category: "Operasional Harian", periodType: "Harian", date: "21 Okt 2024", amount: 45000, note: "2 kantong es kristal untuk minum pemain" },
  { id: "e2", title: "Air Galon Minum & Dispenser", category: "Operasional Harian", periodType: "Harian", date: "21 Okt 2024", amount: 40000, note: "2 galon air minum isi ulang" },
  { id: "e3", title: "Konsumsi Staf Shift Pagi", category: "Operasional Harian", periodType: "Harian", date: "21 Okt 2024", amount: 50000, note: "Makan siang 2 orang kasir & kebersihan" },
  { id: "e4", title: "Sabun Cuci Rompi & Pembersih", category: "Operasional Harian", periodType: "Harian", date: "21 Okt 2024", amount: 35000, note: "Deterjen pencucian rompi tim harian" },
  { id: "e5", title: "Kantong Plastik & Kertas Struk", category: "Operasional Harian", periodType: "Harian", date: "21 Okt 2024", amount: 65000, note: "Roll kertas thermal kasir & kantong" },
  { id: "e6", title: "Perawatan & Penyisiran Rumput Sintetis", category: "Maintenance Mingguan", periodType: "Mingguan", date: "19 Okt 2024", amount: 650000, note: "Sikat rumput & perataan rubber infill lapangan" },
  { id: "e7", title: "Laundry Kilat Rompi Tim (4 Set)", category: "Laundry Rompi", periodType: "Mingguan", date: "18 Okt 2024", amount: 120000, note: "Cuci bersih + setrika wangi rompi tim" },
  { id: "e8", title: "Perbaikan Tali Jaring Gawang & Sudut", category: "Perbaikan Alat", periodType: "Mingguan", date: "16 Okt 2024", amount: 250000, note: "Pengencangan kawat seling & jaring" },
  { id: "e9", title: "Token Listrik PLN Lapangan (Lampu Sorot)", category: "Listrik PLN", periodType: "Bulanan", date: "15 Okt 2024", amount: 2500000, note: "Penerangan malam lapangan mini soccer s.d. 23:00" },
  { id: "e10", title: "Gaji Staf & Kasir Periode Oktober", category: "Gaji Staf", periodType: "Bulanan", date: "15 Okt 2024", amount: 4400000, note: "Honor 2 staf operasional dan 1 kasir" },
  { id: "e11", title: "Tagihan Air Bersih & Pembersihan Toilet", category: "Air & Sanitasi", periodType: "Bulanan", date: "10 Okt 2024", amount: 450000, note: "Kamar mandi & shower bilas pemain" },
  { id: "e12", title: "Internet WiFi Venue & Sistem POS", category: "Internet & IT", periodType: "Bulanan", date: "05 Okt 2024", amount: 350000, note: "Koneksi kasir & WiFi pengunjung" },
];

function Expenses() {
  const [activeTab, setActiveTab] = useState<"Semua" | "Harian" | "Mingguan" | "Bulanan">("Semua");
  const [categoryInput, setCategoryInput] = useState("Operasional Harian");
  const [nominal, setNominal] = useState("");
  const [note, setNote] = useState("");
  const [dateInput, setDateInput] = useState("2024-10-21");
  const [msg, setMsg] = useState("");

  const filtered = expenseItems.filter((e) => {
    if (activeTab === "Semua") return true;
    return e.periodType === activeTab;
  });

  const totalHarian = expenseItems.filter(e => e.periodType === "Harian").reduce((acc, c) => acc + c.amount, 0);
  const totalMingguan = expenseItems.filter(e => e.periodType === "Mingguan").reduce((acc, c) => acc + c.amount, 0);
  const totalBulanan = expenseItems.filter(e => e.periodType === "Bulanan").reduce((acc, c) => acc + c.amount, 0);

  const handleSave = () => {
    if (!nominal) return;
    setMsg(`Pengeluaran sebesar ${rupiah(Number(nominal))} berhasil dicatat.`);
    setNominal("");
    setNote("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Biaya Operasional Venue</div>
          <div className="mt-0.5 text-xs sm:text-sm text-slate-500">Pemisahan biaya operasional harian, mingguan, dan bulanan secara teratur</div>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {(["Semua", "Harian", "Mingguan", "Bulanan"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab === "Semua" ? "Semua Biaya" : `Biaya ${tab}`}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
          <span>{msg}</span>
          <button onClick={() => setMsg("")}><Icon name="close" size={16}/></button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5 border-l-4 border-l-emerald-500">
          <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">1. Biaya Harian (Hari Ini)</div>
          <div className="mt-1 text-2xl font-black text-slate-900">{rupiah(totalHarian)}</div>
          <div className="mt-1 text-[11px] text-slate-500">Es kristal, galon, konsumsi & deterjen rompi</div>
        </Card>
        <Card className="p-4 sm:p-5 border-l-4 border-l-sky-500">
          <div className="text-xs font-bold text-sky-700 uppercase tracking-wider">2. Biaya Mingguan</div>
          <div className="mt-1 text-2xl font-black text-slate-900">{rupiah(totalMingguan)}</div>
          <div className="mt-1 text-[11px] text-slate-500">Perawatan rumput sintetis & laundry rompi</div>
        </Card>
        <Card className="p-4 sm:p-5 border-l-4 border-l-purple-500">
          <div className="text-xs font-bold text-purple-700 uppercase tracking-wider">3. Biaya Bulanan</div>
          <div className="mt-1 text-2xl font-black text-slate-900">{rupiah(totalBulanan)}</div>
          <div className="mt-1 text-[11px] text-slate-500">Token PLN lampu malam, gaji staf & WiFi</div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.8fr]">
        <Card className="p-4 sm:p-5 h-fit">
          <div className="font-bold text-slate-900 text-sm sm:text-base mb-1">Input Biaya Operasional</div>
          <div className="text-xs text-slate-500 mb-4">Ketik kategori dan keterangan biaya operasional secara manual</div>
          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Kategori Biaya</label>
              <input
                type="text"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                placeholder="Contoh: Operasional Harian, Listrik PLN, Gaji Staf, dsb."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-medium text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {["Operasional Harian", "Perawatan Rumput", "Laundry Rompi", "Listrik PLN", "Gaji Staf"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryInput(cat)}
                    className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-emerald-100 hover:text-emerald-700 transition"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal</label>
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-medium outline-none focus:border-emerald-500 transition"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nominal Biaya (Rp)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="text"
                  placeholder="Contoh: 150.000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-8 pr-3 font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Keterangan / Keperluan</label>
              <input
                type="text"
                placeholder="Contoh: Beli es batu kristal 2 kantong"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 font-medium text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition"
              />
            </div>
            <Button className="w-full !py-3 mt-2" onClick={handleSave}>
              <Icon name="plus" size={16}/> Simpan Pengeluaran
            </Button>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 text-sm sm:text-base">Riwayat Biaya Operasional</div>
                <div className="text-xs text-slate-500">Klik filter untuk menyaring berdasarkan periode</div>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
                {(["Semua", "Harian", "Mingguan", "Bulanan"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                      activeTab === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {tab === "Semua" ? "Semua" : tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                <div className="text-2xl mb-2">📋</div>
                Tidak ada riwayat biaya {activeTab !== "Semua" ? `untuk periode ${activeTab}` : ""}.
              </div>
            ) : filtered.map((item) => (
              <div key={item.id} className="p-4 flex items-start justify-between gap-3 hover:bg-slate-50/60 transition">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">{item.title}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                    <span>{item.date}</span>
                    <span>•</span>
                    <span>{item.note}</span>
                  </div>
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab(item.periodType as "Harian" | "Mingguan" | "Bulanan")}
                      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold transition hover:opacity-80 ${
                        item.periodType === "Harian" ? "bg-emerald-100 text-emerald-800" : item.periodType === "Mingguan" ? "bg-sky-100 text-sky-800" : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {item.periodType}
                    </button>
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-rose-600 shrink-0">
                  − {rupiah(item.amount)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

type AttendanceStatus = "Hadir Penuh" | "Setengah Hari" | "Hari Libur" | "Izin / Sakit";

type StaffAttendance = {
  id: string;
  name: string;
  role: string;
  status: AttendanceStatus;
  workDays: number;
  note: string;
};

const initialStaff: StaffAttendance[] = [
  { id: "s1", name: "Eka", role: "Kasir", status: "Hadir Penuh", workDays: 1.0, note: "Shift Pagi penuh" },
  { id: "s2", name: "Dodi Haryanto", role: "Petugas Kebersihan & Lapangan", status: "Hadir Penuh", workDays: 1.0, note: "Shift kebersihan pagi & siang" },
  { id: "s3", name: "Rian Maulana", role: "Teknisi Lapangan & Cuci Rompi", status: "Setengah Hari", workDays: 0.5, note: "Tugas 08:00 – 12:00 (½ hari)" },
  { id: "s4", name: "Fikri Ananda", role: "Petugas Malam / Ballboy", status: "Hari Libur", workDays: 0.0, note: "Jadwal Libur Rutin Mingguan" },
  { id: "s5", name: "Bayu Saputra", role: "Kasir Cadangan", status: "Izin / Sakit", workDays: 0.0, note: "Izin sakit (surat dokter)" },
];

function Attendance() {
  const [staffData, setStaffData] = useState<StaffAttendance[]>(initialStaff);
  const [msg, setMsg] = useState("");

  const updateStatus = (id: string, newStatus: AttendanceStatus) => {
    setStaffData((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        let days = 1.0;
        let note = "Hadir Penuh (1 Hari)";
        if (newStatus === "Setengah Hari") {
          days = 0.5;
          note = "Tugas Setengah Hari (0.5 Hari)";
        } else if (newStatus === "Hari Libur") {
          days = 0.0;
          note = "Hari Libur / Off";
        } else if (newStatus === "Izin / Sakit") {
          days = 0.0;
          note = "Izin / Tidak Masuk";
        }
        return { ...s, status: newStatus, workDays: days, note };
      })
    );
    setMsg("Status absensi staf berhasil diperbarui.");
  };

  const totalFull = staffData.filter((s) => s.status === "Hadir Penuh").length;
  const totalHalf = staffData.filter((s) => s.status === "Setengah Hari").length;
  const totalOff = staffData.filter((s) => s.status === "Hari Libur").length;
  const totalDays = staffData.reduce((acc, s) => acc + s.workDays, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Absensi Staf & Karyawan</div>
          <div className="mt-0.5 text-xs sm:text-sm text-slate-500">Pencatatan absensi per hari, setengah hari, dan hari libur venue</div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="!py-2 !px-3 text-xs"><Icon name="calendar" size={15}/> 21 Okt 2024</Button>
        </div>
      </div>

      {msg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <span>{msg}</span>
          <button onClick={() => setMsg("")}><Icon name="close" size={16}/></button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 font-medium">Hadir Penuh (1 Hari)</div>
          <div className="mt-1 text-2xl font-black text-slate-900">{totalFull} Orang</div>
          <div className="mt-1.5"><Badge tone="green">Shift Full</Badge></div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 font-medium">Setengah Hari (0.5)</div>
          <div className="mt-1 text-2xl font-black text-amber-600">{totalHalf} Orang</div>
          <div className="mt-1.5"><Badge tone="yellow">½ Hari Kerja</Badge></div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 font-medium">Hari Libur / Off</div>
          <div className="mt-1 text-2xl font-black text-slate-600">{totalOff} Orang</div>
          <div className="mt-1.5"><Badge tone="gray">Off Jadwal</Badge></div>
        </Card>
        <Card className="p-4 sm:p-5 border-0 bg-[#0b2721] text-white">
          <div className="text-xs text-slate-400 font-medium">Akumulasi Hari Kerja</div>
          <div className="mt-1 text-2xl font-black text-white">{totalDays.toFixed(1)} Hari</div>
          <div className="mt-1.5"><Badge tone="green">Basis Payroll</Badge></div>
        </Card>
      </div>

      <Card>
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="font-bold text-slate-900 text-sm sm:text-base">Daftar Absensi Staf Hari Ini</div>
          <div className="text-xs text-slate-500">Pilih status absensi harian </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {["Nama Staf", "Posisi / Tugas", "Status Kehadiran", "Bobot Kerja", "Catatan"].map((h) => (
                  <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffData.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60 transition">
                  <td className="px-5 py-3.5 font-bold text-slate-800">{s.name}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{s.role}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={s.status}
                      onChange={(e) => updateStatus(s.id, e.target.value as AttendanceStatus)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm outline-none focus:border-emerald-500"
                    >
                      <option value="Hadir Penuh">Hadir Penuh (1 Hari)</option>
                      <option value="Setengah Hari">Setengah Hari (0.5 Hari)</option>
                      <option value="Hari Libur">Hari Libur (Off)</option>
                      <option value="Izin / Sakit">Izin / Sakit (0 Hari)</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5 font-black text-slate-700">{s.workDays} Hari</td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Settings({
  role,
  supervisorPin,
  onUpdatePin,
  onResetAllData,
}: {
  role: string;
  supervisorPin: string;
  onUpdatePin: (newPin: string) => void;
  onResetAllData?: () => void;
}) {
  const [editMode, setEditMode] = useState(false);
  const isAdmin = role === "Admin";

  // PIN settings state
  const [pinInput, setPinInput] = useState(supervisorPin);
  const [showPin, setShowPin] = useState(false);
  const [pinFeedback, setPinFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pinInput.trim().toUpperCase();
    if (!cleanPin) {
      setPinFeedback({ type: "error", text: "PIN otorisasi tidak boleh kosong!" });
      return;
    }
    if (cleanPin.length < 4) {
      setPinFeedback({ type: "error", text: "PIN minimal 4 karakter (angka atau huruf)!" });
      return;
    }
    onUpdatePin(cleanPin);
    setPinFeedback({ type: "success", text: `PIN Otorisasi Supervisor berhasil diperbarui menjadi "${cleanPin}"!` });
    setTimeout(() => setPinFeedback(null), 4000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Pengaturan Venue</div>
          <div className="text-xs sm:text-sm text-slate-500">Atur informasi venue, konfigurasi tarif lapangan, dan identitas brand</div>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              editMode
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            <Icon name={editMode ? "check" : "edit"} size={16}/>
            {editMode ? "Mode Edit Aktif" : "Edit Pengaturan"}
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800">
            <Icon name="shield" size={14}/>
            Hanya Admin yang dapat mengedit pengaturan
          </div>
        )}
      </div>

      {editMode && isAdmin && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <Icon name="check" size={15}/>
          Mode Edit aktif — Perubahan akan tersimpan setelah klik "Simpan Perubahan".
        </div>
      )}

      {/* Keamanan & PIN Otorisasi (Void & Refund) */}
      <Card className="p-4 sm:p-6 border-emerald-200/60 shadow-sm bg-gradient-to-br from-white to-emerald-50/20">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-800 font-bold">
                <Icon name="shield" size={16}/>
              </div>
              <span className="font-bold text-slate-900 text-sm sm:text-base">Keamanan & PIN Otorisasi (Void / Refund)</span>
              {isAdmin ? (
                <Badge tone="green">Aktif & Terlindungi</Badge>
              ) : (
                <Badge tone="gray">Hanya Admin</Badge>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              PIN ini wajib diinput oleh Supervisor / Admin saat menyetujui transaksi Void (batal) atau Refund (kembali dana) di kasir POS.
            </div>
          </div>
        </div>

        {isAdmin ? (
          <form onSubmit={handleSavePin} className="space-y-4">
            <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 space-y-1.5">
                  <div className="text-xs font-bold text-slate-700">
                    PIN / Kode Otorisasi Supervisor
                  </div>
                  <div className="text-[11px] text-slate-500 leading-relaxed">
                    Ketik PIN baru (minimal 4 karakter angka/huruf), lalu klik <strong>"Simpan PIN Baru"</strong>. Kasir tidak akan diberitahu PIN ini.
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1 sm:max-w-xs">
                      <input
                        type={showPin ? "text" : "password"}
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          setPinFeedback(null);
                        }}
                        maxLength={16}
                        placeholder="Contoh: VIVA99 atau 123456"
                        className="w-full rounded-xl border-2 border-emerald-300 bg-emerald-50/20 px-3.5 py-2.5 text-center sm:text-left text-sm sm:text-base font-black tracking-widest text-slate-900 outline-none focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin(!showPin)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-emerald-700 px-1 py-0.5 rounded"
                      >
                        {showPin ? "Sembunyikan" : "Lihat"}
                      </button>
                    </div>

                    <Button type="submit" className="text-xs py-2.5 px-4 font-bold shadow-md shadow-emerald-500/20 shrink-0">
                      <Icon name="check" size={15}/> Simpan PIN Baru
                    </Button>
                  </div>
                </div>

                <div className="md:border-l md:border-slate-200 md:pl-5 shrink-0 bg-slate-50 md:bg-transparent p-3 md:p-0 rounded-xl">
                  <div className="text-[11px] font-bold text-slate-500 mb-1">PIN Aktif Saat Ini:</div>
                  <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-100/70 border border-emerald-300 px-3 py-1.5 text-sm font-black text-emerald-900">
                    <Icon name="shield" size={14}/>
                    <span className="tracking-widest">{supervisorPin}</span>
                  </div>
                </div>
              </div>

              {pinFeedback && (
                <div
                  className={`mt-3.5 rounded-xl p-3 text-xs font-semibold flex items-center gap-2 border animate-in fade-in ${
                    pinFeedback.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  <Icon name={pinFeedback.type === "success" ? "check" : "alert"} size={15}/>
                  <span>{pinFeedback.text}</span>
                </div>
              )}
            </div>

            <div className="text-[11px] text-slate-600 bg-amber-50/90 border border-amber-200/80 rounded-xl p-3 flex items-start gap-2.5">
              <span className="text-amber-700 font-bold shrink-0">💡 Keamanan:</span>
              <span className="leading-relaxed">
                Setiap kali PIN ini diubah, transaksi Void & Refund di kasir akan langsung menggunakan PIN baru ini. Jika ada yang mencoba menebak PIN yang salah, sistem otomatis merekam upaya tersebut ke <strong>Audit Log</strong> sebagai <em>Percobaan Ilegal</em>.
              </span>
            </div>
          </form>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <Icon name="shield" size={16}/>
              <span>Akses Dibatasi — Khusus Supervisor / Admin</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Anda sedang login sebagai <strong>Kasir</strong>. PIN otorisasi transaksi void & refund hanya dapat dilihat dan diubah oleh <strong>Admin / Owner</strong> demi mencegah manipulasi transaksi.
            </p>
            <div className="pt-1">
              <input
                type="password"
                disabled
                value="••••••••"
                className="w-48 rounded-xl border border-amber-200 bg-white/70 px-3 py-1.5 text-center text-sm font-black tracking-widest text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>
        )}
      </Card>

      <Card className="p-4 sm:p-6">
        <div className="mb-4 font-bold text-slate-900">Konfigurasi Tarif Lapangan & Jam Operasional</div>
        <div className="space-y-3 text-xs">
          {[
            { label: "Slot Pagi – Siang (07:00 s.d. 15:00)", sub: "Tarif dasar sewa per jam", value: "Rp 250.000 / jam" },
            { label: "Slot Sore (15:00 s.d. 17:00)", sub: "Tarif sewa sore hari per jam", value: "Rp 300.000 / jam" },
            { label: "Slot Malam (17:00 s.d. 23:00)", sub: "Tarif prime-time malam hari (tutup 23:00)", value: "Rp 350.000 / jam" },
          ].map((slot) => (
            <div key={slot.label} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="font-bold text-slate-800">{slot.label}</div>
                <div className="text-slate-400 text-[11px]">{slot.sub}</div>
              </div>
              <div className="font-black text-emerald-700 text-sm">{slot.value}</div>
            </div>
          ))}
        </div>
        {!isAdmin && (
          <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-500 flex items-center gap-1.5">
            <Icon name="shield" size={12}/> Tarif hanya bisa diubah oleh Admin / Owner venue.
          </div>
        )}
      </Card>

      <Card className="p-4 sm:p-6">
        <div className="mb-4 font-bold text-slate-900">Identitas Brand & Logo Venue</div>
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl bg-white p-2.5 sm:p-3 shadow-md border border-slate-200">
            <img src="/logo-black.png" alt="Logo Viva La Vida" className="h-full w-full object-contain" />
          </div>
          <div className="flex-1 space-y-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-base font-extrabold text-slate-900">Viva La Vida</span>
              <Badge tone="green">Logo Aktif</Badge>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Logo resmi diterapkan pada sidebar navigasi, struk kasir digital, dokumen transaksi, dan layar otentikasi PIN.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="font-bold text-slate-900">Informasi Venue</div>
          {!isAdmin && <Badge tone="gray">Hanya Admin</Badge>}
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Nama Venue
            <input
              defaultValue="Viva La Vida Mini Soccer"
              disabled={!editMode || !isAdmin}
              className={`mt-1 w-full rounded-xl border p-2.5 sm:p-3 text-xs sm:text-sm transition ${
                editMode && isAdmin
                  ? "border-emerald-300 bg-white text-slate-900 focus:border-emerald-500 outline-none"
                  : "border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
              }`}
            />
          </label>
          <label className="text-xs font-bold text-slate-700">Nomor WhatsApp
            <input
              defaultValue="+62 812 3456 7890"
              disabled={!editMode || !isAdmin}
              className={`mt-1 w-full rounded-xl border p-2.5 sm:p-3 text-xs sm:text-sm transition ${
                editMode && isAdmin
                  ? "border-emerald-300 bg-white text-slate-900 focus:border-emerald-500 outline-none"
                  : "border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
              }`}
            />
          </label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Alamat Venue
            <textarea
              defaultValue="Jl. Pemuda No. 24, Kota Bandung"
              disabled={!editMode || !isAdmin}
              className={`mt-1 w-full rounded-xl border p-2.5 sm:p-3 text-xs sm:text-sm transition ${
                editMode && isAdmin
                  ? "border-emerald-300 bg-white text-slate-900 focus:border-emerald-500 outline-none"
                  : "border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
              }`}
            />
          </label>
        </div>
        {isAdmin ? (
          <div className="mt-5 flex justify-end">
            <Button
              onClick={() => { if (editMode) setEditMode(false); }}
              className={!editMode ? "opacity-50 cursor-not-allowed" : ""}
            >
              <Icon name="check" size={16}/> Simpan Perubahan
            </Button>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 flex items-center gap-2">
            <Icon name="shield" size={14}/>
            <span>Hanya <strong>Admin / Owner</strong> yang dapat mengubah informasi venue ini.</span>
          </div>
        )}
      </Card>

      {/* Database & Penyimpanan Uji Coba Klien */}
      <Card className="p-4 sm:p-6 border-slate-200 shadow-sm">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm sm:text-base">Penyimpanan Data & Sesi Uji Coba Klien</span>
              <Badge tone="green">Penyimpanan Lokal Aktif</Badge>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Data transaksi, shift, dan biaya operasional tersimpan otomatis dan persisten di browser (LocalStorage) sehingga tidak hilang saat halaman direfresh atau ditutup.
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-800">
                Bersihkan & Reset Data Uji Coba
              </div>
              <div className="text-[11px] text-slate-500 leading-relaxed">
                Gunakan tombol ini jika Anda ingin mengosongkan kembali seluruh nota transaksi kasir, histori shift, dan catatan audit setelah selesai demo atau uji coba bersama klien.
              </div>
            </div>
            {isAdmin && onResetAllData && (
              <button
                type="button"
                onClick={onResetAllData}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 hover:border-rose-300 transition active:scale-95 shadow-xs"
              >
                <Icon name="alert" size={14}/>
                Reset Semua Data Uji Coba
              </button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

function Guide({ setActive, role }: { setActive: (value: string) => void; role: string }) {
  const features = [
    ["Dashboard", "Khusus Admin: ringkasan omzet harian, mingguan, bulanan, biaya operasional terpisah, dan status jam operasional (07:00–23:00).", "grid"],
    ["Transaksi POS", "Kasir booking lapangan multi-jam (07:00–23:00), tarif dinamis (250k–350k/jam), sewa sepatu mulai Rp 10.000, dan rompi berbayar (tanpa opsi warna).", "cart"],
    ["Laporan Shift", "Rekonsiliasi arus kas laci kasir (Tunai vs BCA QR), histori shift harian lampau, dan cetak struk shift thermal.", "history"],
    ["Kelola Aset", "Admin mengatur stok rompi tim 4 set berbayar, sepatu futsal (Standar 10k & Pro 15k), bola match FIFA, dan perlengkapan.", "box"],
    ["Biaya Operasional", "Biaya operasional dipisah: Operasional Harian, Operasional Mingguan, dan Operasional Bulanan.", "wallet"],
    ["Absensi Staf", "Absensi tanpa clock-in/out: status Hadir Penuh (1 hari), Setengah Hari (0.5 hari), Libur, dan Izin.", "users"],
    ["Laporan Keuangan", "Laporan dipisah tiap kategori (Sewa Lapang, Sepatu & Rompi, Pengeluaran Harian, Operasional) dengan filter fleksibel (hari, minggu, bulan, kustom).", "chart"],
    ["Audit Log", "Pencatatan riwayat void transaksi, refund dana interaktif dengan verifikasi kode PIN Supervisor (VIVA99), dan deteksi percobaan tidak sah.", "clock"],
    ["Pengaturan", "Admin mengatur informasi venue, jam operasional 07:00–23:00, whatsapp, dan konfigurasi sistem.", "settings"],
  ] as [string, string, IconName][];

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Panduan Sistem & Kebijakan Operasional</div>
        <div className="text-xs sm:text-sm text-slate-500">Kenali hak akses, alur operasional, dan aturan baru Viva La Vida Mini Soccer</div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="bg-[#0b2721] p-4 sm:p-5 text-white">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/15 text-emerald-400"><Icon name="settings"/></div>
            <div className="text-base sm:text-lg font-bold">Admin / Owner</div>
            <div className="text-xs text-slate-400">Kontrol penuh, laporan per kategori, otorisasi PIN supervisor, dan audit log</div>
          </div>
          <div className="p-4 sm:p-5">
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Mengakses laporan keuangan terpisah per kategori (Sewa Lapang, Sepatu/Rompi, Belanja Harian, Operasional).</li>
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Memberikan otorisasi kode PIN (VIVA99) untuk pembatalan transaksi (Void) dan Refund dana.</li>
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Memantau Audit Log lengkap untuk integritas keuangan kasir.</li>
            </ul>
          </div>
        </Card>
        <Card className="overflow-hidden">
          <div className="bg-emerald-500 p-4 sm:p-5 text-white">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Icon name="cart"/></div>
            <div className="text-base sm:text-lg font-bold">Kasir</div>
            <div className="text-xs text-emerald-100">Cepat, ramah, dan fokus transaksi booking pelanggan</div>
          </div>
          <div className="p-4 sm:p-5">
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Jam operasional booking: 07:00 – 23:00 WIB (Slot terakhir jam 22:00–23:00).</li>
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Sewa sepatu mulai dari Rp 10.000 / pasang (Standar 10k, Pro 15k).</li>
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Rompi tanding berbayar Rp 10.000 / set (langsung diberikan tanpa opsi warna).</li>
              <li className="flex gap-2"><span className="text-emerald-500 shrink-0"><Icon name="check" size={15}/></span>Void / Refund interaktif dengan meminta kode PIN supervisor.</li>
            </ul>
          </div>
        </Card>
      </div>

      <Card>
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="font-bold text-slate-900 text-sm sm:text-base">Daftar Modul & Fitur Sistem</div>
          <div className="text-xs text-slate-500">Klik modul untuk langsung membuka halaman terkait</div>
        </div>
        <div className="grid md:grid-cols-2">
          {features.map(([title, description, icon]) => {
            const cashierAllowed = ["Transaksi POS", "Laporan Shift", "Kelola Aset", "Absensi Staf", "Audit Log"].includes(title);
            const canOpen = role === "Admin" || cashierAllowed;
            return (
              <button key={title} onClick={() => canOpen && setActive(title)} className={`flex gap-3 sm:gap-4 border-b border-slate-100 p-4 sm:p-5 text-left transition md:odd:border-r ${canOpen ? "hover:bg-slate-50 active:bg-slate-100" : "cursor-default"}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Icon name={icon} size={19}/></span>
                <span>
                  <span className="flex items-center gap-1 text-xs sm:text-sm font-bold text-slate-800">
                    {title}{canOpen && <Icon name="arrow" size={13}/>} {role === "Cashier" && !cashierAllowed && <Badge tone="gray">Admin</Badge>}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-500">{description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [active, setActive] = useState("Dashboard");
  const [open, setOpen] = useState(false);
  const role = user?.role ?? "Cashier";

  // Shared state with persistent LocalStorage sync (Real Data Ready)
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_transactions");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_audit_logs");
      return saved ? JSON.parse(saved) : initialAuditLogs;
    } catch {
      return initialAuditLogs;
    }
  });

  const [dailyExpenses, setDailyExpenses] = useState<DailyExpenseRecord[]>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_daily_expenses");
      return saved ? JSON.parse(saved) : initialDailyExpenses;
    } catch {
      return initialDailyExpenses;
    }
  });

  const [maintenanceExpenses, setMaintenanceExpenses] = useState<MaintenanceExpenseRecord[]>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_maintenance_expenses");
      return saved ? JSON.parse(saved) : initialMaintenanceExpenses;
    } catch {
      return initialMaintenanceExpenses;
    }
  });

  const [shifts, setShifts] = useState<ShiftRecord[]>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_shifts");
      return saved ? JSON.parse(saved) : initialShifts;
    } catch {
      return initialShifts;
    }
  });

  const [supervisorPin, setSupervisorPin] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("viva_pos_supervisor_pin");
      return saved || "VIVA99";
    } catch {
      return "VIVA99";
    }
  });

  // Sync state to LocalStorage so data never disappears on refresh
  useEffect(() => {
    try { localStorage.setItem("viva_pos_transactions", JSON.stringify(transactions)); } catch {}
  }, [transactions]);

  useEffect(() => {
    try { localStorage.setItem("viva_pos_audit_logs", JSON.stringify(auditLogs)); } catch {}
  }, [auditLogs]);

  useEffect(() => {
    try { localStorage.setItem("viva_pos_daily_expenses", JSON.stringify(dailyExpenses)); } catch {}
  }, [dailyExpenses]);

  useEffect(() => {
    try { localStorage.setItem("viva_pos_maintenance_expenses", JSON.stringify(maintenanceExpenses)); } catch {}
  }, [maintenanceExpenses]);

  useEffect(() => {
    try { localStorage.setItem("viva_pos_shifts", JSON.stringify(shifts)); } catch {}
  }, [shifts]);

  useEffect(() => {
    try { localStorage.setItem("viva_pos_supervisor_pin", supervisorPin); } catch {}
  }, [supervisorPin]);

  const handleResetAllData = () => {
    if (window.confirm("Apakah Anda yakin ingin mengosongkan semua data transaksi, shift, dan log untuk uji coba bersih?")) {
      setTransactions([]);
      setAuditLogs([]);
      setDailyExpenses([]);
      setMaintenanceExpenses([]);
      setShifts([]);
      try {
        localStorage.removeItem("viva_pos_transactions");
        localStorage.removeItem("viva_pos_audit_logs");
        localStorage.removeItem("viva_pos_daily_expenses");
        localStorage.removeItem("viva_pos_maintenance_expenses");
        localStorage.removeItem("viva_pos_shifts");
      } catch {}
      setToastMessage("Semua data transaksi berhasil dibersihkan kembali ke 0!");
    }
  };

  // Void & Refund Modal state
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
  const [targetVoidTxId, setTargetVoidTxId] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string>("");

  const handleOpenVoidModal = (txId?: string) => {
    setTargetVoidTxId(txId);
    setIsVoidModalOpen(true);
  };

  const handleEndShift = (shiftId: string, actualCash: number, note?: string) => {
    const nowTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    const todayLabel = "17 Oktober 2026";
    const activeShift = shifts.find((s) => s.id === shiftId);
    const diff = activeShift ? actualCash - activeShift.expectedCash : 0;

    setShifts((prev) =>
      prev.map((s) => {
        if (s.id === shiftId) {
          return {
            ...s,
            status: "Selesai" as const,
            endTime: `${todayLabel} pada ${nowTime}`,
            timeRangeLabel: `${s.startTime} - ${todayLabel} pada ${nowTime}`,
            actualCash,
            difference: diff,
            notes: note || s.notes,
          };
        }
        return s;
      })
    );

    // Add to Audit Log
    const newAuditId = `#AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newLog: AuditLogRecord = {
      id: newAuditId,
      timestamp: nowTime,
      date: todayLabel,
      actionType: "TUTUP_SHIFT",
      actor: user?.name || "Kasir",
      role: user?.role || "Cashier",
      supervisorCodeUsed: "-",
      isAuthorized: true,
      reason: "Tutup shift kasir & serah terima fisik kas drawer",
      financialImpact: diff,
      details: `Shift ditutup oleh ${user?.name || "Kasir"}. Kas fisik di laci: ${rupiah(actualCash)}, diharapkan: ${rupiah(activeShift?.expectedCash || 0)} (Selisih: ${rupiah(diff)}). ${note ? `Catatan: ${note}` : ""}`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    setToastMessage(`Shift berhasil ditutup! Fisik kas ${rupiah(actualCash)} (Selisih: ${rupiah(diff)}) tersimpan di histori shift dan audit log.`);
  };

  const handleStartShift = (startingCash: number, cashierName: string) => {
    const nowTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    const todayLabel = "17 Oktober 2026";
    const newShiftId = `SHIFT-${Date.now().toString().slice(-6)}`;
    const newShift: ShiftRecord = {
      id: newShiftId,
      cashierName,
      outlet: "VIVA LA VIDA MINI SOCCER",
      startTime: `Sabtu, ${todayLabel} pada ${nowTime}`,
      dateLabel: todayLabel,
      timeRangeLabel: `${todayLabel} pada ${nowTime} - Sekarang`,
      shiftType: "Malam",
      status: "Aktif",
      startingCash,
      cashPayments: 0,
      cashFromInvoice: 0,
      cashRefund: 0,
      cashInCashOut: 0,
      expectedCash: startingCash,
      bcaQrPayments: 0,
      digitalRefund: 0,
      expectedDigital: 0,
      totalExpected: startingCash,
      itemsSold: 0,
      courtBookingsCount: 0,
      courtHoursBooked: 0,
      shoesRentedCount: 0,
      rompiRentedCount: 0,
      itemsRefunded: 0,
      notes: "Shift baru dibuka di venue Viva La Vida Mini Soccer",
    };

    setShifts((prev) => [newShift, ...prev]);

    // Audit log
    const newAuditId = `#AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newLog: AuditLogRecord = {
      id: newAuditId,
      timestamp: nowTime,
      date: todayLabel,
      actionType: "BUKA_SHIFT",
      actor: cashierName,
      role: user?.role || "Cashier",
      supervisorCodeUsed: "-",
      isAuthorized: true,
      reason: `Buka shift kasir (Modal kas drawer ${rupiah(startingCash)})`,
      financialImpact: startingCash,
      details: `Shift baru dibuka oleh ${cashierName} dengan saldo kas awal laci ${rupiah(startingCash)}.`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    setToastMessage(`Shift baru berhasil dibuka oleh ${cashierName} dengan modal awal ${rupiah(startingCash)}.`);
  };

  const handleVoidRefundSuccess = (data: {
    action: "VOID" | "REFUND";
    txId: string;
    amount: number;
    reason: string;
    authCode: string;
    refundMethod?: string;
  }) => {
    // 1. Update Transaction status
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id === data.txId) {
          return {
            ...t,
            status: data.action === "VOID" ? ("Void" as TransactionStatus) : ("Refund" as TransactionStatus),
            voidReason: data.reason,
            voidCode: data.authCode,
            voidTimestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
            refundAmount: data.amount,
            refundMethod: data.refundMethod,
          };
        }
        return t;
      })
    );

    // 2. Add to Audit Log
    const newAuditId = `#AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const newLog: AuditLogRecord = {
      id: newAuditId,
      timestamp: nowTime,
      date: "21 Okt 2024",
      actionType: data.action === "VOID" ? "VOID_TRANSAKSI" : "REFUND_DANA",
      txId: data.txId,
      actor: user?.name || "Kasir",
      role: user?.role || "Cashier",
      supervisorCodeUsed: data.authCode,
      isAuthorized: true,
      reason: data.reason,
      financialImpact: -data.amount,
      details: `${data.action === "VOID" ? "Void transaksi penuh" : "Refund dana"} sebesar ${rupiah(data.amount)} disetujui Supervisor via kode PIN ${data.authCode}.${data.refundMethod ? ` Metode: ${data.refundMethod}.` : ""}`,
      refundMethod: data.refundMethod,
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    setToastMessage(`Sukses! Transaksi ${data.txId} telah berhasil di-${data.action.toLowerCase()} dengan otorisasi kode ${data.authCode}.`);
  };

  const handleLogUnauthorizedAttempt = (txId: string, enteredCode: string, reason: string) => {
    const newAuditId = `#AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const failedLog: AuditLogRecord = {
      id: newAuditId,
      timestamp: nowTime,
      date: "21 Okt 2024",
      actionType: "GAGAL_OTORISASI",
      txId,
      actor: user?.name || "Kasir",
      role: user?.role || "Cashier",
      supervisorCodeUsed: enteredCode,
      isAuthorized: false,
      reason: `Percobaan otorisasi tidak sah: ${reason}`,
      financialImpact: 0,
      details: `Kasir/Pengguna memasukkan kode otorisasi '${enteredCode}' yang tidak terdaftar. Akses diblokir oleh sistem.`,
    };
    setAuditLogs((prev) => [failedLog, ...prev]);
  };

  const content = useMemo(() => {
    switch (active) {
      case "Dashboard":
        return (
          <Dashboard
            setActive={setActive}
            name={user?.name}
            transactions={transactions}
            dailyExpenses={dailyExpenses}
            maintenanceExpenses={maintenanceExpenses}
            onOpenVoidModal={handleOpenVoidModal}
            rupiah={rupiah}
          />
        );
      case "Transaksi POS":
        return (
          <POS
            transactions={transactions}
            onAddTransaction={(newTx) => setTransactions((prev) => [newTx, ...prev])}
            onOpenVoidModal={handleOpenVoidModal}
            onViewShift={() => setActive("Laporan Shift")}
            rupiah={rupiah}
          />
        );
      case "Laporan Shift":
        return (
          <ShiftView
            shifts={shifts}
            onEndShift={handleEndShift}
            onStartShift={handleStartShift}
            currentUser={user!}
            transactions={transactions}
            rupiah={rupiah}
          />
        );
      case "Kelola Aset":
        return <Assets/>;
      case "Biaya Operasional":
        return <Expenses/>;
      case "Absensi Staf":
        return <Attendance/>;
      case "Laporan Keuangan":
        return (
          <ReportsView
            transactions={transactions}
            dailyExpenses={dailyExpenses}
            maintenanceExpenses={maintenanceExpenses}
            rupiah={rupiah}
          />
        );
      case "Audit Log":
        return (
          <AuditLogView
            auditLogs={auditLogs}
            transactions={transactions}
            currentUser={user!}
            onOpenVoidModal={handleOpenVoidModal}
            rupiah={rupiah}
          />
        );
      case "Panduan Sistem":
        return <Guide setActive={setActive} role={role}/>;
      default:
        return (
          <Settings
            role={role}
            supervisorPin={supervisorPin}
            onUpdatePin={(newPin) => {
              setSupervisorPin(newPin);
              setToastMessage(`PIN Otorisasi Supervisor berhasil diubah menjadi "${newPin}"`);
            }}
            onResetAllData={handleResetAllData}
          />
        );
    }
  }, [active, role, user, transactions, auditLogs, dailyExpenses, maintenanceExpenses, shifts, supervisorPin]);

  if (!user) {
    return (
      <Login
        onLogin={(profile) => {
          setUser(profile);
          setActive(profile.role === "Cashier" ? "Transaksi POS" : "Dashboard");
        }}
      />
    );
  }

  // Quick navigation items for mobile bottom bar
  const bottomNavItems = role === "Cashier"
    ? [
        { label: "Transaksi POS", display: "Kasir POS", icon: "cart" as IconName },
        { label: "Laporan Shift", display: "Shift", icon: "history" as IconName },
        { label: "Kelola Aset", display: "Aset", icon: "box" as IconName },
        { label: "Audit Log", display: "Audit Log", icon: "clock" as IconName },
      ]
    : [
        { label: "Dashboard", display: "Beranda", icon: "grid" as IconName },
        { label: "Transaksi POS", display: "Kasir POS", icon: "cart" as IconName },
        { label: "Laporan Shift", display: "Shift", icon: "history" as IconName },
        { label: "Laporan Keuangan", display: "Laporan", icon: "chart" as IconName },
      ];

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-white p-4 text-xs sm:text-sm font-bold text-emerald-900 shadow-2xl animate-in slide-in-from-top-3">
          <span className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-100 text-emerald-700">✓</span>
            {toastMessage}
          </span>
          <button onClick={() => setToastMessage("")} className="text-slate-400 hover:text-slate-600">
            <Icon name="close" size={16}/>
          </button>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar active={active} setActive={setActive} open={open} setOpen={setOpen} role={role}/>

      {/* Main Body */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header active={active} user={user} onLogout={() => { setUser(null); setActive("Dashboard"); }} setOpen={setOpen}/>
        <main className="flex-1 p-3.5 sm:p-5 lg:p-7 pb-24 lg:pb-8 max-w-7xl mx-auto w-full">
          {content}
        </main>
      </div>

      {/* Void and Refund Interactive Modal */}
      <VoidRefundModal
        isOpen={isVoidModalOpen}
        onClose={() => setIsVoidModalOpen(false)}
        transactions={transactions}
        currentUser={user}
        initialTxId={targetVoidTxId}
        rupiah={rupiah}
        onConfirmSuccess={handleVoidRefundSuccess}
        onLogUnauthorizedAttempt={handleLogUnauthorizedAttempt}
        supervisorPin={supervisorPin}
      />

      {/* Mobile Bottom Navigation Bar */}
      <nav aria-label="Mobile Navigation" className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-slate-200/90 bg-white/95 backdrop-blur-xl px-1 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        {bottomNavItems.map((item) => {
          const isActive = active === item.label;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActive(item.label)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 transition-all active:scale-95 ${
                isActive ? "text-emerald-600 font-bold" : "text-slate-400 hover:text-slate-600 font-medium"
              }`}
            >
              <div className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${
                isActive ? "bg-emerald-100 text-emerald-700" : "text-slate-500"
              }`}>
                <Icon name={item.icon} size={19} />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.display}</span>
            </button>
          );
        })}

        {/* Menu Drawer Toggle Button */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-slate-400 hover:text-slate-600 font-medium active:scale-95 transition-all"
        >
          <div className="grid h-8 w-12 place-items-center rounded-full text-slate-500">
            <Icon name="menu" size={19} />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Semua Menu</span>
        </button>
      </nav>
    </div>
  );
}
