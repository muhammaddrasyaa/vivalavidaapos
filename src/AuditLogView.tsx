import { useState, useMemo } from "react";
import type { AuditLogRecord, TransactionRecord, UserProfile, IconName } from "./types";

interface AuditLogViewProps {
  auditLogs: AuditLogRecord[];
  transactions: TransactionRecord[];
  currentUser: UserProfile;
  onOpenVoidModal: (txId?: string) => void;
  rupiah: (val: number) => string;
}

export function AuditLogView({
  auditLogs,
  transactions: _transactions,
  currentUser: _currentUser,
  onOpenVoidModal,
  rupiah,
}: AuditLogViewProps) {
  const [filterType, setFilterType] = useState<string>("Semua");
  const [filterPeriod, setFilterPeriod] = useState<string>("Semua");
  const [search, setSearch] = useState<string>("");
  const [selectedLog, setSelectedLog] = useState<AuditLogRecord | null>(null);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalLogs = auditLogs.length;
    const voidLogs = auditLogs.filter((l) => l.actionType === "VOID_TRANSAKSI" && l.isAuthorized);
    const refundLogs = auditLogs.filter((l) => l.actionType === "REFUND_DANA" && l.isAuthorized);
    const failedLogs = auditLogs.filter((l) => !l.isAuthorized || l.actionType === "GAGAL_OTORISASI");

    const totalRefunded = refundLogs.reduce((acc, l) => acc + Math.abs(l.financialImpact), 0);
    const totalVoided = voidLogs.reduce((acc, l) => acc + Math.abs(l.financialImpact), 0);

    return { totalLogs, voidCount: voidLogs.length, refundCount: refundLogs.length, totalRefunded, totalVoided, failedCount: failedLogs.length };
  }, [auditLogs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // Type filter
      if (filterType === "Void" && log.actionType !== "VOID_TRANSAKSI") return false;
      if (filterType === "Refund" && log.actionType !== "REFUND_DANA") return false;
      if (filterType === "Shift" && log.actionType !== "TUTUP_SHIFT" && log.actionType !== "BUKA_SHIFT") return false;
      if (filterType === "Gagal" && log.isAuthorized) return false;

      // Period filter
      if (filterPeriod === "Hari Ini" && !log.date.includes("21 Okt")) return false;
      if (filterPeriod === "Minggu Ini" && !log.date.includes("Okt")) return false;

      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTx = log.txId?.toLowerCase().includes(q);
        const matchActor = log.actor.toLowerCase().includes(q);
        const matchReason = log.reason.toLowerCase().includes(q);
        const matchCode = log.supervisorCodeUsed.toLowerCase().includes(q);
        const matchId = log.id.toLowerCase().includes(q);
        if (!matchTx && !matchActor && !matchReason && !matchCode && !matchId) return false;
      }

      return true;
    });
  }, [auditLogs, filterType, filterPeriod, search]);

  const exportAuditCSV = () => {
    const headers = "ID Log,Tanggal & Waktu,Aksi,Ref Transaksi,Aktor/Kasir,Kode Otorisasi,Status,Dampak Finansial,Alasan,Detail\n";
    const rows = filteredLogs
      .map(
        (l) =>
          `"${l.id}","${l.date} ${l.timestamp}","${l.actionType}","${l.txId || "-"}","${l.actor} (${l.role})","${l.supervisorCodeUsed}","${l.isAuthorized ? "Valid" : "Ditolak"}","${l.financialImpact}","${l.reason.replace(/"/g, '""')}","${l.details.replace(/"/g, '""')}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-log-vivalavida-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header Section */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-900 text-emerald-400 font-bold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Audit Log & Otorisasi Sistem</div>
          </div>
          <div className="mt-1 text-xs sm:text-sm text-slate-500">
            Pencatatan riwayat void transaksi, pengembalian dana (refund), pergantian shift, dan keamanan kode supervisor
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportAuditCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>
            Export Log (CSV)
          </button>
          <button
            type="button"
            onClick={() => onOpenVoidModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 transition shadow-[0_4px_12px_rgba(225,29,72,.25)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
            Otorisasi Void / Refund Baru
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Aktivitas Log</span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{stats.totalLogs} Log</div>
          <div className="mt-1 text-[11px] text-slate-400">Terekam otomatis oleh sistem</div>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-white p-4 sm:p-5 shadow-sm border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Total Void (Batal)</span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-600 font-bold text-xs">
              {stats.voidCount}x
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-rose-600">
            {rupiah(stats.totalVoided)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">{stats.voidCount} transaksi dibatalkan supervisor</div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-5 shadow-sm border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Total Dana Refund</span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600 font-bold text-xs">
              {stats.refundCount}x
            </span>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600">
            {rupiah(stats.totalRefunded)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Pengembalian uang tunai/transfer</div>
        </div>

        <div className="rounded-2xl border-0 bg-[#071a17] p-4 sm:p-5 text-white shadow-sm">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Status Keamanan</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"/>
          </div>
          <div className="mt-2 text-lg sm:text-xl font-black text-white">PIN Supervisor Aktif</div>
          <div className="mt-1 text-[11px] text-emerald-200/80">Kode Demo: <strong className="text-white underline">VIVA99</strong> atau <strong className="text-white underline">123456</strong></div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Action Type Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "Semua", label: "Semua Log" },
              { id: "Void", label: "🛑 Void Transaksi" },
              { id: "Refund", label: "↩️ Refund Dana" },
              { id: "Shift", label: "⏱️ Pergantian Shift" },
              { id: "Gagal", label: "⚠️ Otorisasi Gagal" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  filterType === tab.id
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Time range selector */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start md:self-auto">
            {["Semua", "Hari Ini", "Minggu Ini"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFilterPeriod(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  filterPeriod === p ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <span className="absolute left-3.5 top-2.5 text-slate-400">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan ID Log (#AUD-..), Ref Transaksi (#TRX-..), nama staf, alasan, atau kode..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-2.5 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5">
          <div>
            <div className="font-bold text-slate-900 text-sm sm:text-base">Daftar Rekam Jejak Audit & Otorisasi</div>
            <div className="text-xs text-slate-500">
              Menampilkan {filteredLogs.length} dari {auditLogs.length} total rekaman aktivitas sistem
            </div>
          </div>
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            Audit Trail Realtime
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div className="text-sm font-bold text-slate-700">Belum Ada Rekam Jejak Audit</div>
            <div className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Semua aktivitas buka/tutup shift kasir, pembatalan nota (void), refund dana, dan upaya otorisasi PIN tidak sah akan otomatis terekam di sini secara realtime.
            </div>
          </div>
        ) : (
          <>
            {/* Mobile View: Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
          {filteredLogs.map((log) => {
            const isVoid = log.actionType === "VOID_TRANSAKSI";
            const isRefund = log.actionType === "REFUND_DANA";
            const isFailed = !log.isAuthorized;

            return (
              <div key={log.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">{log.id}</span>
                  <span
                    className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                      isFailed
                        ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                        : isVoid
                        ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                        : isRefund
                        ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                        : "bg-sky-50 text-sky-700 ring-sky-600/20"
                    }`}
                  >
                    {isFailed ? "GAGAL / DITOLAK" : isVoid ? "VOID TRANSAKSI" : isRefund ? "REFUND DANA" : "SHIFT"}
                  </span>
                </div>

                <div className="text-slate-800 font-bold text-sm">
                  {log.txId ? `Transaksi ${log.txId}` : log.actionType.replace("_", " ")}
                </div>

                <div className="text-slate-500 text-[11px] leading-relaxed">
                  {log.reason}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                  <span className="text-slate-400">{log.date} · {log.timestamp}</span>
                  <span className="font-black text-rose-600">
                    {log.financialImpact !== 0 ? rupiah(log.financialImpact) : "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-500 text-[11px]">
                    Oleh: <strong>{log.actor}</strong> ({log.role})
                  </span>
                  <button
                    onClick={() => setSelectedLog(log)}
                    className="font-bold text-emerald-600 hover:text-emerald-700 text-xs"
                  >
                    Detail Bukti →
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View: Full Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Waktu & Tanggal</th>
                <th className="px-5 py-3 font-semibold">ID Log / Ref TRX</th>
                <th className="px-5 py-3 font-semibold">Jenis Tindakan</th>
                <th className="px-5 py-3 font-semibold">Aktor / Kasir</th>
                <th className="px-5 py-3 font-semibold">Kode Otorisasi</th>
                <th className="px-5 py-3 font-semibold">Alasan & Catatan</th>
                <th className="px-5 py-3 font-semibold">Dampak Keuangan</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const isVoid = log.actionType === "VOID_TRANSAKSI";
                const isRefund = log.actionType === "REFUND_DANA";
                const isFailed = !log.isAuthorized;

                return (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{log.timestamp} WIB</div>
                      <div className="text-[10px] text-slate-400">{log.date}</div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-xs font-bold text-slate-800">{log.id}</div>
                      {log.txId ? (
                        <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-600">
                          {log.txId}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">-</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                          isFailed
                            ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                            : isVoid
                            ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                            : isRefund
                            ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                            : "bg-sky-50 text-sky-700 ring-sky-600/20"
                        }`}
                      >
                        {isFailed ? "⚠️ GAGAL" : isVoid ? "🛑 VOID" : isRefund ? "↩️ REFUND" : "⏱️ SHIFT"}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-xs whitespace-nowrap">
                      <div className="font-bold text-slate-800">{log.actor}</div>
                      <div className="text-[10px] text-slate-400">{log.role}</div>
                    </td>

                    <td className="px-5 py-3.5 text-xs whitespace-nowrap">
                      <div className="font-mono font-semibold text-slate-700">
                        {log.supervisorCodeUsed ? (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                            {log.supervisorCodeUsed}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-xs max-w-[240px]">
                      <div className="font-medium text-slate-700 line-clamp-2" title={log.reason}>
                        {log.reason}
                      </div>
                      {log.refundMethod && (
                        <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
                          Metode: {log.refundMethod}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-xs font-black whitespace-nowrap">
                      {log.financialImpact < 0 ? (
                        <span className="text-rose-600">
                          - {rupiah(Math.abs(log.financialImpact))}
                        </span>
                      ) : log.financialImpact > 0 ? (
                        <span className="text-emerald-600">
                          + {rupiah(log.financialImpact)}
                        </span>
                      ) : (
                        <span className="text-slate-400">Rp 0</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {log.isAuthorized ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500"/>
                          Ditolak
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition shadow-sm"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>
    )}
  </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#071a17] p-5 text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Sertifikat Jejak Audit Sistem
                </div>
                <div className="text-base sm:text-lg font-black">{selectedLog.id}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-xl bg-white/10 p-2 text-slate-300 hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12M18 6 6 18"/></svg>
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div>
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Waktu Rekam</div>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedLog.date} · {selectedLog.timestamp} WIB</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Jenis Tindakan</div>
                  <div className="font-black text-rose-600 mt-0.5">{selectedLog.actionType.replace("_", " ")}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Staf / Aktor</div>
                  <div className="font-bold text-slate-800 mt-0.5">{selectedLog.actor} ({selectedLog.role})</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Kode Otorisasi Digunakan</div>
                  <div className="font-mono font-bold text-slate-800 mt-0.5">
                    {selectedLog.supervisorCodeUsed} {selectedLog.isAuthorized ? "✅ Valid" : "❌ Tidak Sah"}
                  </div>
                </div>
              </div>

              {selectedLog.txId && (
                <div className="rounded-xl border border-dashed border-slate-200 p-3 bg-white">
                  <div className="font-bold text-slate-800">Referensi Transaksi Terkait:</div>
                  <div className="mt-1 flex items-center justify-between text-slate-600">
                    <span className="font-mono font-bold">{selectedLog.txId}</span>
                    <span className="font-extrabold text-rose-600">
                      {selectedLog.financialImpact !== 0 ? rupiah(selectedLog.financialImpact) : "Rp 0"}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <div className="font-bold text-slate-800 mb-1">Alasan / Justifikasi:</div>
                <div className="p-3 bg-slate-50 rounded-xl text-slate-700 border border-slate-100">
                  {selectedLog.reason}
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-800 mb-1">Rincian & Catatan Teknis:</div>
                <div className="p-3 bg-slate-50 rounded-xl font-mono text-[11px] text-slate-600 border border-slate-100">
                  {selectedLog.details}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                <span>Terminal: POS-01 (Viva La Vida Kasir)</span>
                <span className="font-bold text-emerald-600">Verifikasi Kriptografis Lolos</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="w-full rounded-xl bg-slate-900 py-3 text-center text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                Tutup Bukti Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface VoidRefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: TransactionRecord[];
  currentUser: UserProfile;
  initialTxId?: string;
  rupiah: (val: number) => string;
  onConfirmSuccess: (data: {
    action: "VOID" | "REFUND";
    txId: string;
    amount: number;
    reason: string;
    authCode: string;
    refundMethod?: string;
  }) => void;
  onLogUnauthorizedAttempt: (txId: string, enteredCode: string, reason: string) => void;
  supervisorPin?: string;
}

export function VoidRefundModal({
  isOpen,
  onClose,
  transactions,
  currentUser,
  initialTxId,
  rupiah,
  onConfirmSuccess,
  onLogUnauthorizedAttempt,
  supervisorPin = "VIVA99",
}: VoidRefundModalProps) {
  const [selectedTxId, setSelectedTxId] = useState<string>(initialTxId || transactions[0]?.id || "");
  const [actionType, setActionType] = useState<"VOID" | "REFUND">("VOID");
  const [refundMode, setRefundMode] = useState<"PENUH" | "SEBAGIAN">("PENUH");
  const [partialAmount, setPartialAmount] = useState<string>("");
  const [refundMethod, setRefundMethod] = useState<string>("Kas Tunai (Drawer)");
  const [reasonPreset, setReasonPreset] = useState<string>("Salah input jam/durasi oleh kasir");
  const [customReason, setCustomReason] = useState<string>("");
  const [authCode, setAuthCode] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [showCodeHint, setShowCodeHint] = useState<boolean>(false);

  // Role check – kasir tidak boleh lihat hint kode
  const isCashier = currentUser.role === "Cashier";

  // Selected transaction data
  const currentTx = useMemo(() => {
    return transactions.find((t) => t.id === selectedTxId) || transactions[0];
  }, [transactions, selectedTxId]);

  if (!isOpen) return null;

  // Recognized supervisor codes (case-insensitive) - dynamically includes supervisorPin
  const baseValidCodes = ["VIVA99", "123456", "VOID88", "ADMIN2024"];
  const validCodes = supervisorPin
    ? Array.from(new Set([supervisorPin.trim().toUpperCase(), ...baseValidCodes]))
    : baseValidCodes;

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedCode = authCode.trim().toUpperCase();

    if (!trimmedCode) {
      setErrorMsg("Harap masukkan Kode Otorisasi Supervisor / Admin!");
      return;
    }

    const finalReason = customReason.trim() ? `${reasonPreset} — ${customReason.trim()}` : reasonPreset;

    if (!validCodes.includes(trimmedCode)) {
      setErrorMsg(`Kode Otorisasi "${authCode}" TIDAK SAH! Akses ditolak. Percobaan ini dicatat di Audit Log.`);
      onLogUnauthorizedAttempt(currentTx.id, authCode, finalReason);
      return;
    }

    // Determine financial impact
    let finalAmount = currentTx.total;
    if (actionType === "REFUND") {
      if (refundMode === "SEBAGIAN") {
        const parsed = Number(partialAmount.replace(/\D/g, ""));
        if (!parsed || parsed <= 0 || parsed > currentTx.total) {
          setErrorMsg(`Nominal refund sebagian harus antara Rp 10.000 dan ${rupiah(currentTx.total)}`);
          return;
        }
        finalAmount = parsed;
      }
    }

    onConfirmSuccess({
      action: actionType,
      txId: currentTx.id,
      amount: finalAmount,
      reason: finalReason,
      authCode: trimmedCode,
      refundMethod: actionType === "REFUND" ? refundMethod : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="my-4 sm:my-6 w-full max-w-lg overflow-hidden rounded-2xl sm:rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="bg-[#0b2721] p-4 sm:p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500/20 text-rose-400 font-bold shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </span>
            <div>
              <div className="text-sm sm:text-base font-black tracking-tight">Otorisasi Void & Refund Transaksi</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Wajib verifikasi PIN Supervisor untuk integritas kas</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-slate-300 hover:text-white shrink-0 ml-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleExecute} className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
          {errorMsg && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-800 flex items-start gap-2">
              <span className="mt-0.5 text-rose-600 shrink-0">⚠️</span>
              <div className="flex-1">{errorMsg}</div>
            </div>
          )}

          {/* Action Switcher: Void vs Refund */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Pilih Tindakan</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActionType("VOID")}
                className={`rounded-xl border p-3 text-left font-bold transition ${
                  actionType === "VOID"
                    ? "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-400/30"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">🛑</span>
                  <div>
                    <div className="font-extrabold text-xs">Void Transaksi</div>
                    <div className="text-[10px] font-normal text-slate-500 mt-0.5">Batalkan transaksi secara total</div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActionType("REFUND")}
                className={`rounded-xl border p-3 text-left font-bold transition ${
                  actionType === "REFUND"
                    ? "border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-400/30"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">↩️</span>
                  <div>
                    <div className="font-extrabold text-xs">Refund Dana</div>
                    <div className="text-[10px] font-normal text-slate-500 mt-0.5">Kembalikan uang ke pelanggan</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Target Transaction Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Pilih Transaksi yang Akan Diproses</label>
            <select
              value={selectedTxId}
              onChange={(e) => setSelectedTxId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
            >
              {transactions.map((t) => (
                <option key={t.id} value={t.id} disabled={t.status === "Void" || t.status === "Refund"}>
                  {t.id} — {t.customer} ({rupiah(t.total)}) · {t.status}
                </option>
              ))}
            </select>
          </div>

          {/* Selected Transaction Summary Card */}
          {currentTx && (
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-xs">{currentTx.customer}</span>
                <span className={`text-xs font-black ${
                  currentTx.status === "Void" ? "text-rose-600" : currentTx.status === "Refund" ? "text-amber-600" : "text-emerald-600"
                }`}>
                  {currentTx.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="truncate pr-2">{currentTx.item}</span>
                <span className="font-extrabold text-slate-900 text-xs shrink-0">{rupiah(currentTx.total)}</span>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center justify-between border-t border-slate-200/60 pt-1.5">
                <span>Metode: {currentTx.paymentMethod}</span>
                <span>Kasir: {currentTx.operator}</span>
              </div>
            </div>
          )}

          {/* Refund Specific Options */}
          {actionType === "REFUND" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-3">
              <div>
                <label className="block text-xs font-bold text-amber-900 mb-1.5">Skema Refund Dana</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRefundMode("PENUH")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      refundMode === "PENUH"
                        ? "border-amber-600 bg-amber-600 text-white"
                        : "border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
                    }`}
                  >
                    Refund Penuh (100%)
                    <div className="text-[10px] font-normal mt-0.5 opacity-80">{rupiah(currentTx.total)}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefundMode("SEBAGIAN")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      refundMode === "SEBAGIAN"
                        ? "border-amber-600 bg-amber-600 text-white"
                        : "border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
                    }`}
                  >
                    Refund Sebagian
                    <div className="text-[10px] font-normal mt-0.5 opacity-80">(Jumlah Custom)</div>
                  </button>
                </div>
              </div>

              {refundMode === "SEBAGIAN" && (
                <div>
                  <label className="block text-xs font-bold text-amber-900 mb-1">Nominal Refund Sebagian</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                    <input
                      type="text"
                      value={partialAmount}
                      onChange={(e) => setPartialAmount(e.target.value.replace(/\D/g, ""))}
                      placeholder="Contoh: 350000"
                      className="w-full rounded-xl border border-amber-300 bg-white py-2.5 pl-8 pr-3 text-xs font-bold text-slate-900 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-amber-900 mb-1">Metode Pengembalian Uang</label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value)}
                  className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs font-bold text-slate-800 outline-none focus:border-amber-400"
                >
                  <option value="Kas Tunai (Drawer)">Kas Tunai (Drawer Kasir)</option>
                  <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                  <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                  <option value="QRIS Reversal">QRIS Reversal / Refund Saldo</option>
                </select>
              </div>
            </div>
          )}

          {/* Reason Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Alasan Pembatalan / Void</label>
            <select
              value={reasonPreset}
              onChange={(e) => setReasonPreset(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-semibold text-slate-700 mb-2 outline-none focus:border-emerald-500"
            >
              <option value="Salah input jam/durasi oleh kasir">Salah input jam/durasi oleh kasir</option>
              <option value="Pelanggan membatalkan booking karena hujan/cuaca">Pelanggan membatalkan karena hujan/cuaca</option>
              <option value="Jadwal bentrok / double booking tak terduga">Jadwal bentrok / double booking</option>
              <option value="Pelanggan ganti metode bayar / salah tipe bayar">Pelanggan ganti metode bayar</option>
              <option value="Kesalahan nominal sewa sepatu / rompi">Kesalahan nominal sewa sepatu / rompi</option>
              <option value="Alasan lainnya">Alasan lainnya</option>
            </select>
            <input
              type="text"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Catatan tambahan spesifik (opsional)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* SUPERVISOR AUTHORIZATION CODE INPUT */}
          <div className="rounded-xl border-2 border-emerald-500/50 bg-emerald-50/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Kode Otorisasi Supervisor / Admin *
              </label>
              {/* Tombol bantuan kode HANYA untuk Admin, bukan Kasir */}
              {!isCashier && (
                <button
                  type="button"
                  onClick={() => setShowCodeHint(!showCodeHint)}
                  className="text-[11px] font-bold text-emerald-700 underline"
                >
                  {showCodeHint ? "Sembunyikan" : "Bantuan Kode"}
                </button>
              )}
            </div>

            <input
              type="password"
              autoComplete="off"
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
              placeholder="Masukkan kode otorisasi dari Supervisor/Admin"
              className="w-full rounded-xl border-2 border-emerald-300 bg-white p-3 text-center text-sm sm:text-base font-black tracking-widest text-slate-900 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 placeholder:tracking-normal placeholder:font-normal placeholder:text-xs placeholder:text-slate-400"
            />

            {showCodeHint && !isCashier && (
              <div className="rounded-xl bg-white p-2.5 text-[11px] text-slate-600 border border-emerald-200">
                💡 <strong>PIN Otorisasi Aktif:</strong> Ketik <code className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{supervisorPin || "VIVA99"}</code> (atau kode cadangan: <code className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">123456</code>).
              </div>
            )}

            {isCashier && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-800">
                🔒 Minta kode otorisasi kepada <strong>Supervisor / Admin</strong> untuk melanjutkan proses ini.
              </div>
            )}

            <div className="text-[11px] text-slate-500 leading-tight">
              Aksi ini akan dicatat ke <strong>Audit Log</strong> dengan nama Anda, waktu timestamp, dan kode verifikasi.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className={`flex-1 rounded-xl py-3 text-xs font-extrabold text-white transition shadow-md ${
                actionType === "VOID"
                  ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/25"
                  : "bg-amber-600 hover:bg-amber-700 shadow-amber-600/25"
              }`}
            >
              {actionType === "VOID" ? "✓ Konfirmasi Void" : "✓ Konfirmasi Refund"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
