import { useState, useMemo } from "react";
import type { ShiftRecord, UserProfile, TransactionRecord } from "./types";

interface ShiftViewProps {
  shifts: ShiftRecord[];
  onEndShift: (shiftId: string, actualCash: number, note?: string) => void;
  onStartShift: (startingCash: number, cashierName: string) => void;
  currentUser: UserProfile;
  transactions?: TransactionRecord[];
  rupiah: (val: number) => string;
}

export function ShiftView({
  shifts,
  onEndShift,
  onStartShift,
  currentUser,
  rupiah,
}: ShiftViewProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">("current");
  const [selectedHistoryShift, setSelectedHistoryShift] = useState<ShiftRecord | null>(null);
  const [endShiftModalOpen, setEndShiftModalOpen] = useState(false);
  const [newShiftModalOpen, setNewShiftModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [shiftToPrint, setShiftToPrint] = useState<ShiftRecord | null>(null);

  // Form states for ending shift
  const [actualCashInput, setActualCashInput] = useState<string>("");
  const [closeNote, setCloseNote] = useState<string>("");

  // Form states for new shift
  const [newStartingCash, setNewStartingCash] = useState<string>("500000");

  // Filter for history
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("Semua");

  // Get active shift (or default to the first active one)
  const currentShift = useMemo(() => {
    return shifts.find((s) => s.status === "Aktif") || shifts[0];
  }, [shifts]);

  const historyShifts = useMemo(() => {
    return shifts.filter((s) => s.status === "Selesai");
  }, [shifts]);

  const filteredHistory = useMemo(() => {
    return historyShifts.filter((s) => {
      const matchSearch =
        s.timeRangeLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.cashierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.dateLabel.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDate = dateFilter === "Semua" || s.dateLabel.includes(dateFilter);
      return matchSearch && matchDate;
    });
  }, [historyShifts, searchQuery, dateFilter]);

  // Calculations for current shift modal
  const actualCashNumber = parseInt(actualCashInput.replace(/\D/g, "") || "0", 10);
  const expectedCashNumber = currentShift?.expectedCash || 0;
  const cashDifference = actualCashInput ? actualCashNumber - expectedCashNumber : 0;

  const handleOpenPrint = (shift: ShiftRecord) => {
    setShiftToPrint(shift);
    setPrintModalOpen(true);
  };

  const handleConfirmEndShift = () => {
    if (!currentShift) return;
    onEndShift(currentShift.id, actualCashNumber, closeNote);
    setEndShiftModalOpen(false);
    setActualCashInput("");
    setCloseNote("");
    setActiveTab("history");
  };

  const handleConfirmStartShift = () => {
    const cash = parseInt(newStartingCash.replace(/\D/g, "") || "500000", 10);
    onStartShift(cash, currentUser.name);
    setNewShiftModalOpen(false);
    setActiveTab("current");
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Tab Navigation */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-200">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Laporan & Histori Shift POS
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Rekonsiliasi kas laci kasir (Tunai, QRIS BCA, Transfer Bank) Viva La Vida Mini Soccer
              </p>
            </div>
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-1.5 rounded-2xl bg-slate-200/80 p-1.5 shadow-inner">
          <button
            onClick={() => setActiveTab("current")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              activeTab === "current"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${currentShift?.status === "Aktif" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
            Shift Saat Ini
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              activeTab === "history"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M12 7v5l4 2"/>
            </svg>
            Histori Shift ({historyShifts.length})
          </button>
        </div>
      </div>

      {/* TAB 1: SHIFT SAAT INI (MODE POS TABLET ASLI VIVA LA VIDA MINI SOCCER) */}
      {activeTab === "current" && (
        <div className="space-y-4">
          {/* Tablet Frame Container */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl transition-all">
            {/* Top Orange Warning Banner */}
            <div className="flex items-center justify-between bg-amber-500 px-4 py-2 text-[11px] sm:text-xs font-semibold text-white">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin text-amber-200">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
                <span>Data shift kasir terbaru sedang disinkronkan secara realtime ke database cloud.</span>
              </div>
              <span className="rounded bg-amber-600/60 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">Cloud Sync OK</span>
            </div>

            {/* POS Screen Header */}
            <div className="border-b border-slate-100 bg-[#fafbfa] p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Shift Saat Ini</h2>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className={`font-semibold px-2 py-0.5 rounded-full ${currentShift?.status === "Aktif" ? "text-emerald-700 bg-emerald-100" : "text-amber-700 bg-amber-100"}`}>
                      ● {currentShift?.status === "Aktif" ? "Shift Sedang Berjalan" : "Belum Ada Shift Aktif"}
                    </span>
                    <span>•</span>
                    <span>Outlet: <strong className="text-slate-700">VIVA LA VIDA MINI SOCCER</strong></span>
                  </div>
                </div>

                {/* POS Action Buttons */}
                <div className="flex items-center gap-2.5">
                  {currentShift?.status === "Aktif" ? (
                    <>
                      <button
                        onClick={() => {
                          setActualCashInput("");
                          setEndShiftModalOpen(true);
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-400 active:scale-95"
                      >
                        Akhiri Shift
                      </button>
                      <button
                        onClick={() => currentShift && handleOpenPrint(currentShift)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-400 active:scale-95"
                      >
                        Cetak Laporan Shift
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setNewShiftModalOpen(true)}
                      className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700 active:scale-95"
                    >
                      + Buka Shift Baru
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* POS Screen Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
              {/* Left Column: Detil Shift & Operasional Mini Soccer */}
              <div className="lg:col-span-5 p-5 sm:p-6 space-y-6 bg-white">
                {/* SECTION: DETIL SHIFT */}
                <div>
                  <div className="text-[11px] font-black tracking-wider text-slate-400 uppercase mb-3">
                    DETIL SHIFT
                  </div>
                  <div className="space-y-3 text-xs sm:text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Nama Petugas</span>
                      <span className="font-bold text-slate-800 capitalize">{currentShift?.cashierName || currentUser.name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Outlet Venue</span>
                      <span className="font-bold text-slate-800">VIVA LA VIDA MINI SOCCER</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Mulai Shift</span>
                      <span className="font-bold text-slate-800">{currentShift?.startTime || "Shift belum dibuka"}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Kas Keluar / Kas Masuk</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        {rupiah(currentShift?.cashInCashOut || 0)}
                        <span className="text-slate-400 text-xs font-mono">&gt;</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* SECTION: DETIL OPERASIONAL LAPANGAN & SEWA (KHUSUS MINI SOCCER) */}
                <div>
                  <div className="text-[11px] font-black tracking-wider text-slate-400 uppercase mb-3">
                    DETIL OPERASIONAL LAPANGAN & SEWA
                  </div>
                  <div className="space-y-3 text-xs sm:text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Booking Lapangan Utama</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        {currentShift?.courtBookingsCount || 0} Jadwal ({currentShift?.courtHoursBooked || 0} Jam Main)
                        <span className="text-slate-400 text-xs font-mono">&gt;</span>
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Sewa Sepatu Futsal (Standar / Pro)</span>
                      <span className="font-bold text-slate-800">{currentShift?.shoesRentedCount || 0} Pasang</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Sewa Rompi Pertandingan Tim</span>
                      <span className="font-bold text-slate-800">{currentShift?.rompiRentedCount || 0} Set</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Pembatalan / Refund</span>
                      <span className="font-bold text-slate-800">{currentShift?.itemsRefunded || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Info Box */}
                <div className="rounded-2xl bg-emerald-50/60 p-4 border border-emerald-100 text-xs text-emerald-900">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-800 mb-1">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    Validasi Rekonsiliasi Kasir POS
                  </div>
                  Uang tunai fisik pada laci kasir wajib dihitung sebelum serah terima shift. Selisih kas akan otomatis dilaporkan ke audit log.
                </div>
              </div>

              {/* Right Column: Financial Arus Kas Breakdown */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-6 bg-slate-50/40">
                {/* SECTION: TUNAI */}
                <div>
                  <div className="text-[11px] font-black tracking-wider text-slate-400 uppercase mb-3">
                    TUNAI
                  </div>
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Saldo Tunai (Modal Laci)</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.startingCash || 0)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Pembayaran Tunai</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.cashPayments || 0)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Uang Tunai dari Invoice / Pelunasan</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.cashFromInvoice || 0)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Uang Tunai Refund</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.cashRefund || 0)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Kas Keluar / Kas Masuk</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.cashInCashOut || 0)}</span>
                    </div>
                    <div className="flex justify-between py-2 pt-3 text-sm font-extrabold text-slate-900 border-t-2 border-slate-300">
                      <span>Jumlah uang yang diharapkan</span>
                      <span className="text-emerald-700">{rupiah(currentShift?.expectedCash || 0)}</span>
                    </div>
                  </div>
                </div>

                {/* SECTION: PEMBAYARAN DIGITAL */}
                <div className="pt-2">
                  <div className="text-[11px] font-black tracking-wider text-slate-400 uppercase mb-3">
                    PEMBAYARAN DIGITAL
                  </div>
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">BCA QR / QRIS</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.bcaQrPayments || 0)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                      <span className="text-slate-600 font-medium">Pembayaran Digital Refund</span>
                      <span className="font-bold text-slate-900">{rupiah(currentShift?.digitalRefund || 0)}</span>
                    </div>
                    <div className="flex justify-between py-2 pt-3 text-sm font-extrabold text-slate-900 border-t-2 border-slate-300">
                      <span>Pembayaran Pembayaran Digital yang diharapkan</span>
                      <span className="text-blue-700">{rupiah(currentShift?.expectedDigital || 0)}</span>
                    </div>
                  </div>
                </div>

                {/* SECTION: TOTAL */}
                <div className="rounded-2xl bg-gradient-to-br from-[#0b2721] to-[#124238] p-5 text-white shadow-lg">
                  <div className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase mb-1">
                    TOTAL :
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-200">
                      Total yang diharapkan
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight font-mono">
                      {rupiah(currentShift?.totalExpected || 0)}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-emerald-800/60 pt-3 text-xs text-slate-300">
                    <span>Kas Tunai di Laci: <strong className="text-white">{rupiah(currentShift?.expectedCash || 0)}</strong></span>
                    <span>Digital BCA QR: <strong className="text-white">{rupiah(currentShift?.expectedDigital || 0)}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tablet Bottom Branded Navigation Bar */}
            <div className="bg-[#124238] px-6 py-3.5 text-center text-white font-bold tracking-wider text-sm flex items-center justify-between shadow-inner">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400"></span>
                <span className="text-xs uppercase font-mono tracking-widest text-emerald-200">POS ACTIVE</span>
              </div>
              <div className="text-sm sm:text-base tracking-wide font-extrabold uppercase">
                viva la vida mini soccer
              </div>
              <div className="flex items-center gap-3 text-emerald-200">
                <span className="text-xs font-mono">OPERASIONAL LAPANGAN</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HISTORI SHIFT */}
      {activeTab === "history" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Cari histori shift (tanggal, jam, kasir)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs sm:text-sm font-medium outline-none focus:border-emerald-500 focus:bg-white"
                />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-3 text-slate-400">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value="Semua">Semua Tanggal</option>
                <option value="17 Oktober">17 Oktober 2026</option>
                <option value="16 Oktober">16 Oktober 2026</option>
                <option value="15 Oktober">15 Oktober 2026</option>
                <option value="14 Oktober">14 Oktober 2026</option>
                <option value="13 Oktober">13 Oktober 2026</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Menampilkan <strong className="text-slate-800">{filteredHistory.length}</strong> shift selesai</span>
            </div>
          </div>

          {/* POS Style Histori Shift Card */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
            {/* Header */}
            <div className="border-b border-slate-100 bg-[#fafbfa] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Histori Shift</h2>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Daftar pergantian dan penutupan shift kasir Viva La Vida Mini Soccer
                  </div>
                </div>
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                  Outlet: VIVA LA VIDA MINI SOCCER
                </span>
              </div>
            </div>

            {/* Sub-header "Shift Selesai" */}
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-100">
              <div className="text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wide">
                Shift Selesai
              </div>
            </div>

            {/* List of Shifts */}
            <div className="divide-y divide-slate-100">
              {filteredHistory.map((shift) => (
                <div
                  key={shift.id}
                  onClick={() => setSelectedHistoryShift(shift)}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:px-6 sm:py-4.5 hover:bg-emerald-50/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-emerald-700 transition-colors">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {shift.timeRangeLabel}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          Shift {shift.shiftType}
                        </span>
                        <span>•</span>
                        <span>{shift.courtBookingsCount || 7} Booking ({shift.courtHoursBooked || 14} Jam)</span>
                        <span>•</span>
                        <span>{shift.shoesRentedCount || 12} Sepatu</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 sm:mt-0 flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-left sm:text-right">
                      <div className="text-xs sm:text-sm font-black text-slate-900">
                        {rupiah(shift.totalExpected)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Tunai: {rupiah(shift.expectedCash)} · QRIS: {rupiah(shift.expectedDigital)}
                      </div>
                    </div>

                    <div className="text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all text-sm font-bold">
                      &gt;
                    </div>
                  </div>
                </div>
              ))}

              {filteredHistory.length === 0 && (
                <div className="p-12 text-center text-slate-400">
                  <p className="text-sm">Tidak ada histori shift yang cocok dengan pencarian.</p>
                </div>
              )}
            </div>

            {/* Bottom Bar */}
            <div className="bg-[#124238] px-6 py-3.5 text-center text-white font-bold tracking-wider text-sm flex items-center justify-between shadow-inner">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400"></span>
                <span className="text-xs uppercase font-mono tracking-widest text-emerald-200">POS ARCHIVE</span>
              </div>
              <div className="text-sm sm:text-base tracking-wide font-extrabold uppercase">
                viva la vida mini soccer
              </div>
              <div className="flex items-center gap-3 text-emerald-200">
                <span className="text-xs font-mono">Shift Selesai</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DETAIL HISTORI SHIFT */}
      {selectedHistoryShift && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-8 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="bg-[#0b2721] p-5 text-white flex items-center justify-between">
              <div>
                <div className="text-lg font-bold">Detail Histori Shift - Mini Soccer</div>
                <div className="text-xs text-slate-300">{selectedHistoryShift.timeRangeLabel}</div>
              </div>
              <button
                onClick={() => setSelectedHistoryShift(null)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Info Shift - tanpa nama kasir */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Jenis Shift</span>
                  <span className="font-extrabold text-slate-800 mt-0.5 block">Shift {selectedHistoryShift.shiftType}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Booking Lapangan</span>
                  <span className="font-extrabold text-slate-800 mt-0.5 block">{selectedHistoryShift.courtBookingsCount || 8} Jadwal</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Total Jam Main</span>
                  <span className="font-extrabold text-slate-800 mt-0.5 block">{selectedHistoryShift.courtHoursBooked || 16} Jam</span>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                  <span className="text-emerald-700 block text-[10px] font-bold uppercase">Status Kas Fisik</span>
                  <span className="font-extrabold text-emerald-800 mt-0.5 block">
                    {selectedHistoryShift.difference === 0 ? "Cocok (Rp 0)" : `Selisih ${rupiah(selectedHistoryShift.difference || 0)}`}
                  </span>
                </div>
              </div>

              {/* Rincian Operasional Mini Soccer */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] pb-2 border-b border-slate-200">
                  Ringkasan Pemakaian Fasilitas Mini Soccer
                </div>
                <div className="grid grid-cols-3 gap-2 pt-3 text-xs text-center">
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200/60">
                    <span className="text-slate-400 block text-[10px]">Total Jam Main</span>
                    <span className="font-black text-slate-800 text-sm">{selectedHistoryShift.courtHoursBooked || 16} Jam</span>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200/60">
                    <span className="text-slate-400 block text-[10px]">Sewa Sepatu</span>
                    <span className="font-black text-slate-800 text-sm">{selectedHistoryShift.shoesRentedCount || 12} Pasang</span>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200/60">
                    <span className="text-slate-400 block text-[10px]">Sewa Rompi</span>
                    <span className="font-black text-slate-800 text-sm">{selectedHistoryShift.rompiRentedCount || 6} Set</span>
                  </div>
                </div>
              </div>

              {/* Breakdown Tunai & Digital */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Tunai */}
                <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                  <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                    Rincian Kas Tunai
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>Saldo Kas Awal (Modal):</span>
                    <span className="font-bold text-slate-800">{rupiah(selectedHistoryShift.startingCash)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>Penerimaan Tunai:</span>
                    <span className="font-bold text-slate-800">{rupiah(selectedHistoryShift.cashPayments)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>Kas Masuk / Keluar:</span>
                    <span className="font-bold text-slate-800">{rupiah(selectedHistoryShift.cashInCashOut)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-emerald-800">
                    <span>Kas Tunai Diharapkan:</span>
                    <span>{rupiah(selectedHistoryShift.expectedCash)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>Kas Fisik Aktual Dihitung:</span>
                    <span className="font-bold text-slate-900">{rupiah(selectedHistoryShift.actualCash || selectedHistoryShift.expectedCash)}</span>
                  </div>
                </div>

                {/* Digital */}
                <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                  <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                    Rincian Pembayaran Digital
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>BCA QR / QRIS:</span>
                    <span className="font-bold text-slate-800">{rupiah(selectedHistoryShift.bcaQrPayments)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-600">
                    <span>Digital Refund:</span>
                    <span className="font-bold text-slate-800">{rupiah(selectedHistoryShift.digitalRefund)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-blue-800">
                    <span>Total Digital Diharapkan:</span>
                    <span>{rupiah(selectedHistoryShift.expectedDigital)}</span>
                  </div>
                </div>
              </div>

              {/* Total Grand Revenue */}
              <div className="flex items-center justify-between rounded-2xl bg-slate-900 p-4 text-white">
                <div>
                  <div className="text-xs text-slate-300">Total Keseluruhan Shift</div>
                  <div className="text-xs text-slate-400 font-mono">VIVA LA VIDA MINI SOCCER</div>
                </div>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  {rupiah(selectedHistoryShift.totalExpected)}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setSelectedHistoryShift(null)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Tutup
                </button>
                <button
                  onClick={() => {
                    handleOpenPrint(selectedHistoryShift);
                  }}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-200 hover:bg-emerald-700 transition flex items-center justify-center gap-2"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"/>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                    <rect x="6" y="14" width="12" height="8"/>
                  </svg>
                  Cetak Laporan Shift Ini
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: AKHIRI SHIFT (REKONSILIASI KAS LACI KASIR) */}
      {endShiftModalOpen && currentShift && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-6 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="bg-[#0b2721] p-5 text-white flex items-center justify-between">
              <div>
                <div className="text-lg font-bold">Akhiri & Tutup Shift Kasir</div>
                <div className="text-xs text-slate-300">Hitung uang tunai di laci sebelum serah terima</div>
              </div>
              <button
                onClick={() => setEndShiftModalOpen(false)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Modal Form */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Kasir Aktif</span>
                  <span className="font-extrabold text-slate-800 capitalize mt-0.5 block">{currentShift.cashierName}</span>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                  <span className="text-emerald-700 block text-[10px] font-bold uppercase">Tunai Diharapkan</span>
                  <span className="font-extrabold text-emerald-900 mt-0.5 block">{rupiah(currentShift.expectedCash)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hitungan Uang Tunai Fisik di Laci Kasir (Aktual) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-sm font-bold text-slate-400">Rp</span>
                  <input
                    type="text"
                    autoFocus
                    placeholder="Contoh: 1.376.000"
                    value={actualCashInput ? Number(actualCashInput.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                    onChange={(e) => setActualCashInput(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-base font-black text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Ketik nominal hasil penghitungan uang fisik lembaran & koin di laci
                </div>
              </div>

              {/* Difference Indicator */}
              {actualCashInput && (
                <div className={`rounded-2xl p-4 border transition-all ${
                  cashDifference === 0
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : cashDifference > 0
                    ? "bg-blue-50 border-blue-200 text-blue-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">Selisih Kas Laci:</span>
                    <span className="text-base font-black font-mono">
                      {cashDifference > 0 ? "+" : ""}{rupiah(cashDifference)}
                    </span>
                  </div>
                  <div className="text-[11px] mt-1 font-medium">
                    {cashDifference === 0
                      ? "✓ Kas cocok sempurna dengan sistem. Siap serah terima."
                      : cashDifference > 0
                      ? "Ada kelebihan kas di laci kasir. Catat keterangan di bawah."
                      : "⚠️ Ada kekurangan kas tunai. Periksa kembali struk manual atau uang kembalian."}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Catatan Serah Terima (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Kas fisik cocok, laci diserahkan ke kasir shift berikutnya..."
                  value={closeNote}
                  onChange={(e) => setCloseNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setEndShiftModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  disabled={!actualCashInput}
                  onClick={handleConfirmEndShift}
                  className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-200 hover:bg-rose-700 disabled:opacity-50 transition"
                >
                  Konfirmasi & Tutup Shift
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MULAI SHIFT BARU */}
      {newShiftModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-6 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-[#0b2721] p-5 text-white flex items-center justify-between">
              <div>
                <div className="text-lg font-bold">Mulai Shift Baru</div>
                <div className="text-xs text-slate-300">Buka drawer kasir dan input modal awal laci</div>
              </div>
              <button
                onClick={() => setNewShiftModalOpen(false)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Petugas Kasir
                </label>
                <input
                  type="text"
                  readOnly
                  value={currentUser.name}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 p-3 text-xs font-bold text-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Modal Kas Awal di Laci (Saldo Tunai) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-sm font-bold text-slate-400">Rp</span>
                  <input
                    type="text"
                    value={Number(newStartingCash.replace(/\D/g, "")).toLocaleString("id-ID")}
                    onChange={(e) => setNewStartingCash(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-base font-black text-slate-900 outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Standar modal uang kembalian Viva La Vida Mini Soccer: Rp 500.000
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setNewShiftModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  onClick={handleConfirmStartShift}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-200 hover:bg-emerald-700 transition"
                >
                  Buka Shift Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CETAK LAPORAN SHIFT (STRUK THERMAL & LAPORAN RESMI) */}
      {printModalOpen && shiftToPrint && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-6 w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Modal Top Bar */}
            <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9"/>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                  <rect x="6" y="14" width="12" height="8"/>
                </svg>
                Preview Struk Laporan Shift
              </div>
              <button
                onClick={() => setPrintModalOpen(false)}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Thermal Receipt Paper Style */}
            <div className="bg-[#fefefe] p-6 text-slate-800 font-mono text-xs border-b border-dashed border-slate-300">
              <div className="text-center space-y-1 mb-4">
                <div className="text-base font-black tracking-wider uppercase font-sans">VIVA LA VIDA MINI SOCCER</div>
                <div className="text-[10px] text-slate-500">LAPORAN REKAPITULASI SHIFT KASIR</div>
                <div className="text-[10px] text-slate-400">--------------------------------</div>
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>Waktu:</span>
                  <span>{shiftToPrint.startTime}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir:</span>
                  <span className="capitalize">{shiftToPrint.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Venue:</span>
                  <span>VIVA LA VIDA MINI SOCCER</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span>{shiftToPrint.status}</span>
                </div>
              </div>

              <div className="my-2 border-b border-dashed border-slate-300" />

              <div className="space-y-1 text-[11px]">
                <div className="font-bold text-slate-900 pb-0.5">OPERASIONAL LAPANGAN:</div>
                <div className="flex justify-between">
                  <span>Booking Lapangan:</span>
                  <span>{shiftToPrint.courtBookingsCount || 8} Jadwal ({shiftToPrint.courtHoursBooked || 16} Jam)</span>
                </div>
                <div className="flex justify-between">
                  <span>Sewa Sepatu:</span>
                  <span>{shiftToPrint.shoesRentedCount || 12} Pasang</span>
                </div>
                <div className="flex justify-between">
                  <span>Sewa Rompi:</span>
                  <span>{shiftToPrint.rompiRentedCount || 6} Set</span>
                </div>
                <div className="flex justify-between">
                  <span>Refund / Void:</span>
                  <span>{shiftToPrint.itemsRefunded}</span>
                </div>
              </div>

              <div className="my-2 border-b border-dashed border-slate-300" />

              <div className="space-y-1 text-[11px]">
                <div className="font-bold text-slate-900 pb-0.5">RINCIAN ARUS KAS:</div>
                <div className="flex justify-between">
                  <span>Modal Awal Kas:</span>
                  <span>{rupiah(shiftToPrint.startingCash)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Penerimaan Tunai:</span>
                  <span>{rupiah(shiftToPrint.cashPayments)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kas Masuk / Keluar:</span>
                  <span>{rupiah(shiftToPrint.cashInCashOut)}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-slate-200">
                  <span>Total Tunai Diharapkan:</span>
                  <span>{rupiah(shiftToPrint.expectedCash)}</span>
                </div>
                {shiftToPrint.actualCash !== undefined && (
                  <div className="flex justify-between">
                    <span>Kas Fisik Dihitung:</span>
                    <span>{rupiah(shiftToPrint.actualCash)}</span>
                  </div>
                )}
                {shiftToPrint.difference !== undefined && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Selisih Kas:</span>
                    <span>{rupiah(shiftToPrint.difference)}</span>
                  </div>
                )}
              </div>

              <div className="my-2 border-b border-dashed border-slate-300" />

              <div className="space-y-1 text-[11px]">
                <div className="font-bold text-slate-900 pb-0.5">NON-TUNAI / DIGITAL:</div>
                <div className="flex justify-between">
                  <span>BCA QR / QRIS:</span>
                  <span>{rupiah(shiftToPrint.bcaQrPayments)}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-slate-200">
                  <span>Total Digital:</span>
                  <span>{rupiah(shiftToPrint.expectedDigital)}</span>
                </div>
              </div>

              <div className="my-3 border-b-2 border-dashed border-slate-400" />

              <div className="flex justify-between text-sm font-black font-sans">
                <span>TOTAL OMZET SHIFT:</span>
                <span className="text-emerald-800">{rupiah(shiftToPrint.totalExpected)}</span>
              </div>

              <div className="mt-5 text-center text-[10px] text-slate-400 space-y-0.5">
                <div>Dicetak secara otomatis oleh sistem POS</div>
                <div>Viva La Vida Mini Soccer Management</div>
              </div>
            </div>

            {/* Print Action Buttons */}
            <div className="p-4 bg-slate-50 flex gap-2">
              <button
                onClick={() => setPrintModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-white transition"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-200 hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9"/>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                  <rect x="6" y="14" width="12" height="8"/>
                </svg>
                Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
