import { useState, useMemo } from "react";
import type { TransactionRecord, DailyExpenseRecord, MaintenanceExpenseRecord } from "./types";

interface ReportsViewProps {
  transactions: TransactionRecord[];
  dailyExpenses: DailyExpenseRecord[];
  maintenanceExpenses: MaintenanceExpenseRecord[];
  rupiah: (val: number) => string;
}

export function ReportsView({
  transactions,
  dailyExpenses,
  maintenanceExpenses,
  rupiah,
}: ReportsViewProps) {
  // Period filter states: "Per Hari" | "Per Minggu" | "Per Bulan" | "Rentang Kustom"
  const [periodMode, setPeriodMode] = useState<"Per Hari" | "Per Minggu" | "Per Bulan" | "Rentang Kustom">("Per Hari");
  const [selectedDate, setSelectedDate] = useState<string>("2024-10-21");
  const [selectedWeek, setSelectedWeek] = useState<string>("Minggu 3 (15 - 21 Okt 2024)");
  const [selectedMonth, setSelectedMonth] = useState<string>("Oktober 2024");
  const [startDate, setStartDate] = useState<string>("2024-10-15");
  const [endDate, setEndDate] = useState<string>("2024-10-21");

  // Category view mode: "Semua Kategori" or single category tab
  const [activeCategoryTab, setActiveCategoryTab] = useState<"Semua" | "Lapangan" | "Perlengkapan" | "Pengeluaran Harian" | "Operasional Berkala">("Semua");

  // Filter Status Pembayaran: "Semua" | "Lunas" | "DP" | "Split"
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Lunas" | "DP" | "Split">("Semua");

  // Base Period Filtering
  const allPeriodTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (t.status === "Void") return false; // exclude void transactions from revenue
      if (periodMode === "Per Hari") {
        return t.date.includes("21 Okt") || t.date === selectedDate;
      }
      return true;
    });
  }, [transactions, periodMode, selectedDate]);

  // Breakdown of transactions by status (Lunas, DP, Split)
  const lunasTransactions = useMemo(() => allPeriodTransactions.filter((t) => t.status === "Lunas"), [allPeriodTransactions]);
  const dpTransactions = useMemo(() => allPeriodTransactions.filter((t) => t.status === "DP"), [allPeriodTransactions]);
  const splitTransactions = useMemo(() => allPeriodTransactions.filter((t) => t.status === "Split"), [allPeriodTransactions]);

  const lunasTotal = useMemo(() => lunasTransactions.reduce((acc, t) => acc + t.total, 0), [lunasTransactions]);
  const dpCollectedTotal = useMemo(() => dpTransactions.reduce((acc, t) => acc + (t.dpAmount || Math.round(t.total / 2)), 0), [dpTransactions]);
  const dpRemainingTotal = useMemo(() => dpTransactions.reduce((acc, t) => acc + (t.remainingAmount || Math.round(t.total / 2)), 0), [dpTransactions]);
  
  const splitTotal = useMemo(() => splitTransactions.reduce((acc, t) => acc + t.total, 0), [splitTransactions]);
  const splitCashTotal = useMemo(() => splitTransactions.reduce((acc, t) => acc + (t.splitCashAmount || Math.round(t.total / 2)), 0), [splitTransactions]);
  const splitNonCashTotal = useMemo(() => splitTransactions.reduce((acc, t) => acc + (t.splitNonCashAmount || Math.round(t.total / 2)), 0), [splitTransactions]);

  // Filtering data according to period AND status filter
  const filteredCourtBookings = useMemo(() => {
    return allPeriodTransactions.filter((t) => {
      if (statusFilter !== "Semua" && t.status !== statusFilter) return false;
      return true;
    });
  }, [allPeriodTransactions, statusFilter]);

  const filteredEquipmentRentals = useMemo(() => {
    return allPeriodTransactions.filter((t) => {
      if (statusFilter !== "Semua" && t.status !== statusFilter) return false;
      const hasEquipment = t.shoeStandardCount > 0 || t.shoeProCount > 0 || t.rompiCount > 0;
      return hasEquipment;
    });
  }, [allPeriodTransactions, statusFilter]);

  const filteredDailyExpenses = useMemo(() => {
    return dailyExpenses.filter((e) => {
      if (periodMode === "Per Hari") {
        return e.date.includes("21 Okt") || e.date === selectedDate;
      }
      return true;
    });
  }, [dailyExpenses, periodMode, selectedDate]);

  const filteredMaintenanceExpenses = useMemo(() => {
    return maintenanceExpenses.filter((e) => {
      if (periodMode === "Per Hari") {
        return false; // maintenance is weekly/monthly
      }
      if (periodMode === "Per Minggu") {
        return e.periodType === "Mingguan";
      }
      return true;
    });
  }, [maintenanceExpenses, periodMode]);

  // Totals calculations
  const totalCourtRevenue = filteredCourtBookings.reduce((sum, t) => sum + t.courtFee, 0);
  const totalEquipmentRevenue = filteredEquipmentRentals.reduce(
    (sum, t) => sum + (t.shoeStandardFee + t.shoeProFee + t.rompiFee),
    0
  );
  const totalGrossRevenue = totalCourtRevenue + totalEquipmentRevenue;

  const totalDailyExpense = filteredDailyExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalMaintenanceExpense = filteredMaintenanceExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = totalDailyExpense + totalMaintenanceExpense;

  const netProfit = totalGrossRevenue - totalExpenses;
  const profitMargin = totalGrossRevenue > 0 ? ((netProfit / totalGrossRevenue) * 100).toFixed(1) : "0";

  // Export report to CSV
  const handleExportCSV = () => {
    let csvContent = `LAPORAN KEUANGAN VIVA LA VIDA MINI SOCCER\n`;
    csvContent += `Periode: ${periodMode} (${periodMode === "Per Hari" ? selectedDate : periodMode === "Per Minggu" ? selectedWeek : selectedMonth})\n`;
    csvContent += `Filter Status Pembayaran: ${statusFilter}\n\n`;

    csvContent += `1. KATEGORI SEWA LAPANGAN\n`;
    csvContent += `ID Booking,Pelanggan,Jadwal,Durasi,Tarif Lapangan,Metode,Status,Detail DP/Split\n`;
    filteredCourtBookings.forEach((b) => {
      let detail = "-";
      if (b.status === "DP") {
        detail = `DP: ${b.dpAmount || b.courtFee / 2} | Sisa: ${b.remainingAmount || b.courtFee / 2}`;
      } else if (b.status === "Split") {
        detail = `Cash: ${b.splitCashAmount || b.courtFee / 2} | Non-Cash: ${b.splitNonCashAmount || b.courtFee / 2} (${b.splitNonCashMethod || "Digital"})`;
      }
      csvContent += `"${b.id}","${b.customer}","${b.schedule}","${b.durationHours} Jam","${b.courtFee}","${b.paymentMethod}","${b.status}","${detail}"\n`;
    });
    csvContent += `Subtotal Sewa Lapangan: ${totalCourtRevenue}\n\n`;

    csvContent += `2. KATEGORI SEWA PERLENGKAPAN (SEPATU & ROMPI BERBAYAR)\n`;
    csvContent += `ID Transaksi,Pelanggan,Sepatu Standar (10k),Sepatu Pro (15k),Rompi Tim (10k),Total Sewa Perlengkapan,Status\n`;
    filteredEquipmentRentals.forEach((r) => {
      csvContent += `"${r.id}","${r.customer}","${r.shoeStandardCount} psg (${r.shoeStandardFee})","${r.shoeProCount} psg (${r.shoeProFee})","${r.rompiCount} set (${r.rompiFee})","${r.shoeStandardFee + r.shoeProFee + r.rompiFee}","${r.status}"\n`;
    });
    csvContent += `Subtotal Sewa Perlengkapan: ${totalEquipmentRevenue}\n\n`;

    csvContent += `3. KATEGORI PENGELUARAN HARIAN (KAS KECIL)\n`;
    csvContent += `Jam,Uraian,Kategori,PIC Kasir,Nominal,Status\n`;
    filteredDailyExpenses.forEach((e) => {
      csvContent += `"${e.time}","${e.desc}","${e.category}","${e.pic}","${e.amount}","${e.receiptStatus}"\n`;
    });
    csvContent += `Subtotal Pengeluaran Kas Kecil: ${totalDailyExpense}\n\n`;

    csvContent += `4. REKAP STATUS TRANSAKSI\n`;
    csvContent += `Status,Jumlah Nota,Total Nominal,Keterangan\n`;
    csvContent += `"Lunas","${lunasTransactions.length}","${lunasTotal}","Uang masuk penuh"\n`;
    csvContent += `"DP (Uang Muka)","${dpTransactions.length}","Masuk: ${dpCollectedTotal}","Sisa piutang: ${dpRemainingTotal}"\n`;
    csvContent += `"Split Bill","${splitTransactions.length}","Total: ${splitTotal}","Tunai: ${splitCashTotal} + Non-Tunai: ${splitNonCashTotal}"\n\n`;

    csvContent += `5. REKONSILIASI AKHIR\n`;
    csvContent += `Total Pemasukan Kotor: ${totalGrossRevenue}\n`;
    csvContent += `Total Pengeluaran: ${totalExpenses}\n`;
    csvContent += `Laba Bersih Operasional: ${netProfit}\n`;

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-keuangan-vivalavida-${periodMode.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Laporan Keuangan Fleksibel</div>
          <div className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Rekap transaksi booking, sewa alat, operasional dengan fitur status Lunas, DP, & Split Bill
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Flexible Period Selector */}
          <div className="flex rounded-xl bg-slate-100 p-1">
            {(["Per Hari", "Per Minggu", "Per Bulan", "Rentang Kustom"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPeriodMode(tab)}
                className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-bold transition ${
                  periodMode === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>
            Excel / CSV
          </button>
        </div>
      </div>

      {/* Sub-header Filter Date Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 font-bold">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Filter Waktu Fleksibel Terpilih:
            </div>
            <div className="text-sm sm:text-base font-extrabold text-slate-900">
              {periodMode === "Per Hari" && `Laporan Harian · ${selectedDate === "2024-10-21" ? "Senin, 21 Oktober 2024" : selectedDate}`}
              {periodMode === "Per Minggu" && `Laporan Mingguan · ${selectedWeek}`}
              {periodMode === "Per Bulan" && `Laporan Bulanan · ${selectedMonth}`}
              {periodMode === "Rentang Kustom" && `Rentang Tanggal: ${startDate} s.d. ${endDate}`}
            </div>
          </div>
        </div>

        {/* Date control inputs */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {periodMode === "Per Hari" && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold">Pilih Tanggal:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-800"
              />
            </div>
          )}

          {periodMode === "Per Minggu" && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold">Pilih Minggu:</span>
              <select
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-800"
              >
                <option value="Minggu 3 (15 - 21 Okt 2024)">Minggu 3 (15 - 21 Okt 2024)</option>
                <option value="Minggu 2 (8 - 14 Okt 2024)">Minggu 2 (8 - 14 Okt 2024)</option>
                <option value="Minggu 1 (1 - 7 Okt 2024)">Minggu 1 (1 - 7 Okt 2024)</option>
              </select>
            </div>
          )}

          {periodMode === "Per Bulan" && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold">Pilih Bulan:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-800"
              >
                <option value="Oktober 2024">Oktober 2024</option>
                <option value="September 2024">September 2024</option>
                <option value="Agustus 2024">Agustus 2024</option>
              </select>
            </div>
          )}

          {periodMode === "Rentang Kustom" && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold text-slate-800"
              />
              <span className="text-slate-400 font-bold">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold text-slate-800"
              />
            </div>
          )}
        </div>
      </div>

      {/* FITUR BARU: STATISTIK STATUS PEMBAYARAN (DP, LUNAS, SPLIT BILL) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-slate-400">
              Klasifikasi Status Pembayaran
            </div>
            <div className="text-sm font-bold text-slate-800">
              Pemisahan Transaksi Lunas Penuh, Uang Muka (DP), dan Pembayaran Gabungan (Split Bill)
            </div>
          </div>

          {/* Status Filter Buttons */}
          <div className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1">
            {(["Semua", "Lunas", "DP", "Split"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === s
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {s === "Semua" ? "Semua Status" : s === "Lunas" ? "🟢 Lunas" : s === "DP" ? "🟡 DP" : "🔵 Split"}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Card Lunas */}
          <div
            onClick={() => setStatusFilter("Lunas")}
            className={`cursor-pointer rounded-2xl border p-4 transition ${
              statusFilter === "Lunas"
                ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-400/20"
                : "border-emerald-100 bg-emerald-50/30 hover:bg-emerald-50/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-800">
                🟢 LUNAS PENUH
              </span>
              <span className="text-xs font-bold text-emerald-700">{lunasTransactions.length} Transaksi</span>
            </div>
            <div className="mt-2 text-xl font-black text-slate-900">{rupiah(lunasTotal)}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              Pembayaran selesai 100% via Cash, QRIS BCA, atau Transfer Bank.
            </div>
          </div>

          {/* Card DP */}
          <div
            onClick={() => setStatusFilter("DP")}
            className={`cursor-pointer rounded-2xl border p-4 transition ${
              statusFilter === "DP"
                ? "border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/20"
                : "border-amber-100 bg-amber-50/30 hover:bg-amber-50/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-800">
                🟡 UANG MUKA (DP)
              </span>
              <span className="text-xs font-bold text-amber-700">{dpTransactions.length} Transaksi</span>
            </div>
            <div className="mt-2 text-xl font-black text-slate-900">{rupiah(dpCollectedTotal)}</div>
            <div className="mt-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Sisa Piutang Pelunasan:</span>
              <span className="font-bold text-amber-800">{rupiah(dpRemainingTotal)}</span>
            </div>
          </div>

          {/* Card Split Bill */}
          <div
            onClick={() => setStatusFilter("Split")}
            className={`cursor-pointer rounded-2xl border p-4 transition ${
              statusFilter === "Split"
                ? "border-blue-500 bg-blue-50/70 ring-2 ring-blue-400/20"
                : "border-blue-100 bg-blue-50/30 hover:bg-blue-50/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 px-2.5 py-0.5 text-xs font-black text-blue-800">
                🔵 SPLIT BILL (GABUNGAN)
              </span>
              <span className="text-xs font-bold text-blue-700">{splitTransactions.length} Transaksi</span>
            </div>
            <div className="mt-2 text-xl font-black text-slate-900">{rupiah(splitTotal)}</div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Tunai: <strong className="text-slate-700">{rupiah(splitCashTotal)}</strong></span>
              <span>•</span>
              <span>Non-Tunai: <strong className="text-slate-700">{rupiah(splitNonCashTotal)}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* REKAPITULASI KAS & LABA BERSIH (5 KPI CARDS) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">1. Sewa Lapangan</div>
          <div className="mt-1 text-lg sm:text-xl font-black text-slate-900">{rupiah(totalCourtRevenue)}</div>
          <div className="mt-1 text-[11px] text-emerald-600 font-semibold">{filteredCourtBookings.length} booking lapangan</div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">2. Sepatu & Rompi</div>
          <div className="mt-1 text-lg sm:text-xl font-black text-slate-900">{rupiah(totalEquipmentRevenue)}</div>
          <div className="mt-1 text-[11px] text-teal-600 font-semibold">{filteredEquipmentRentals.length} sewa add-on</div>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-white p-4 shadow-sm border-l-4 border-l-rose-500">
          <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">3. Pengeluaran Harian</div>
          <div className="mt-1 text-lg sm:text-xl font-black text-rose-600">{rupiah(totalDailyExpense)}</div>
          <div className="mt-1 text-[11px] text-slate-400">{filteredDailyExpenses.length} pos belanja kasir</div>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-white p-4 shadow-sm border-l-4 border-l-sky-500">
          <div className="text-[11px] font-bold text-sky-700 uppercase tracking-wider">4. Biaya Pemeliharaan</div>
          <div className="mt-1 text-lg sm:text-xl font-black text-sky-700">{rupiah(totalMaintenanceExpense)}</div>
          <div className="mt-1 text-[11px] text-slate-400">{filteredMaintenanceExpenses.length} pos operasional</div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl border-0 bg-[#071a17] p-4 text-white shadow-sm">
          <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Laba Bersih Akhir</div>
          <div className="mt-1 text-lg sm:text-xl font-black text-white">{rupiah(netProfit)}</div>
          <div className="mt-1 text-[11px] text-emerald-300 font-semibold">Margin Laba: {profitMargin}%</div>
        </div>
      </div>

      {/* CATEGORY SWITCHER / TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500 mr-1">Tampilan Tabel:</span>
          {[
            { id: "Semua", label: "Tampilkan Semua Kategori (Tabel Terpisah)" },
            { id: "Lapangan", label: "⚽ Tabel Sewa Lapang" },
            { id: "Perlengkapan", label: "👟 Tabel Sepatu & Rompi" },
            { id: "Pengeluaran Harian", label: "🛒 Tabel Pengeluaran Harian" },
            { id: "Operasional Berkala", label: "🛠️ Tabel Biaya Operasional" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategoryTab(cat.id as any)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeCategoryTab === cat.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {statusFilter !== "Semua" && (
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
              Filter Aktif: {statusFilter}
            </span>
            <button
              onClick={() => setStatusFilter("Semua")}
              className="text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* TABEL KATEGORI 1: SEWA LAPANGAN */}
      {/* ======================================================== */}
      {(activeCategoryTab === "Semua" || activeCategoryTab === "Lapangan") && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 p-4 sm:p-5 bg-gradient-to-r from-emerald-50/50 to-white gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500 text-white font-bold text-sm">
                ⚽
              </span>
              <div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Tabel Kategori 1: Pemasukan Sewa Lapangan Utama
                </div>
                <div className="text-xs text-slate-500">
                  Perhitungan tarif multi-jam dinamis (07:00–23:00) dengan rincian status DP, Lunas, dan Split
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-emerald-100/70 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                Subtotal: {rupiah(totalCourtRevenue)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID Booking</th>
                  <th className="px-5 py-3 font-semibold">Nama Tim / Pelanggan</th>
                  <th className="px-5 py-3 font-semibold">Jadwal & Jam Main</th>
                  <th className="px-5 py-3 font-semibold">Durasi</th>
                  <th className="px-5 py-3 font-semibold">Metode Bayar</th>
                  <th className="px-5 py-3 font-semibold">Total Sewa</th>
                  <th className="px-5 py-3 font-semibold">Status & Rincian Pembayaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCourtBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-800">{b.id}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">{b.customer}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{b.schedule}</span>
                      <span className="text-[10px] text-slate-400 block">{b.date}</span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 font-medium">{b.durationHours} Jam</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{b.paymentMethod}</td>
                    <td className="px-5 py-3.5 font-black text-emerald-700">{rupiah(b.courtFee)}</td>
                    <td className="px-5 py-3.5">
                      {b.status === "Lunas" && (
                        <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/10">
                          🟢 Lunas
                        </span>
                      )}
                      {b.status === "DP" && (
                        <div>
                          <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-600/20">
                            🟡 DP: {rupiah(b.dpAmount || Math.round(b.courtFee / 2))}
                          </span>
                          <span className="block text-[10px] text-amber-800 mt-0.5">
                            Sisa Pelunasan: {rupiah(b.remainingAmount || Math.round(b.courtFee / 2))}
                          </span>
                        </div>
                      )}
                      {b.status === "Split" && (
                        <div>
                          <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 ring-1 ring-blue-600/20">
                            🔵 Split Bill
                          </span>
                          <span className="block text-[10px] text-blue-800 mt-0.5">
                            Cash: {rupiah(b.splitCashAmount || Math.round(b.courtFee / 2))} + {b.splitNonCashMethod || "QRIS"}: {rupiah(b.splitNonCashAmount || Math.round(b.courtFee / 2))}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50/80 font-bold text-slate-900 border-t border-slate-200">
                <tr>
                  <td colSpan={5} className="px-5 py-3.5 text-right text-xs uppercase tracking-wider text-slate-500">
                    Total Kategori Sewa Lapang:
                  </td>
                  <td colSpan={2} className="px-5 py-3.5 font-black text-base text-emerald-700">
                    {rupiah(totalCourtRevenue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TABEL KATEGORI 2: SEWA PERLENGKAPAN (SEPATU & ROMPI) */}
      {/* ======================================================== */}
      {(activeCategoryTab === "Semua" || activeCategoryTab === "Perlengkapan") && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 p-4 sm:p-5 bg-gradient-to-r from-teal-50/50 to-white gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white font-bold text-sm">
                👟
              </span>
              <div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Tabel Kategori 2: Sewa Perlengkapan (Sepatu Mulai 10rb & Rompi Berbayar)
                </div>
                <div className="text-xs text-slate-500">
                  Penyewaan sepatu futsal (Standar 10k, Pro 15k) & rompi tanding (berbayar tanpa opsi warna)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-teal-100/70 px-2.5 py-1 text-xs font-extrabold text-teal-800">
                Subtotal: {rupiah(totalEquipmentRevenue)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID TRX</th>
                  <th className="px-5 py-3 font-semibold">Penyewa / Tim</th>
                  <th className="px-5 py-3 font-semibold">Sewa Sepatu Standar (@10rb)</th>
                  <th className="px-5 py-3 font-semibold">Sewa Sepatu Pro (@15rb)</th>
                  <th className="px-5 py-3 font-semibold">Sewa Rompi Tim (@10rb)</th>
                  <th className="px-5 py-3 font-semibold">Total Pendapatan Alat</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEquipmentRentals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-6 text-center text-xs text-slate-400">
                      Tidak ada penyewaan perlengkapan pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredEquipmentRentals.map((r) => {
                    const equipmentSubtotal = r.shoeStandardFee + r.shoeProFee + r.rompiFee;
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-800">{r.id}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-900">{r.customer}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-700">
                          {r.shoeStandardCount > 0 ? (
                            <span className="font-semibold text-slate-800">
                              {r.shoeStandardCount} pasang ({rupiah(r.shoeStandardFee)})
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-700">
                          {r.shoeProCount > 0 ? (
                            <span className="font-semibold text-slate-800">
                              {r.shoeProCount} pasang ({rupiah(r.shoeProFee)})
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-700">
                          {r.rompiCount > 0 ? (
                            <span className="font-semibold text-slate-800">
                              {r.rompiCount} set ({rupiah(r.rompiFee)})
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-black text-teal-700">{rupiah(equipmentSubtotal)}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                              r.status === "Lunas"
                                ? "bg-emerald-50 text-emerald-700"
                                : r.status === "DP"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-slate-50/80 font-bold text-slate-900 border-t border-slate-200">
                <tr>
                  <td colSpan={5} className="px-5 py-3.5 text-right text-xs uppercase tracking-wider text-slate-500">
                    Total Kategori Sewa Perlengkapan:
                  </td>
                  <td colSpan={2} className="px-5 py-3.5 font-black text-base text-teal-700">
                    {rupiah(totalEquipmentRevenue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TABEL KATEGORI 3: PENGELUARAN HARIAN (KAS KECIL) */}
      {/* ======================================================== */}
      {(activeCategoryTab === "Semua" || activeCategoryTab === "Pengeluaran Harian") && (
        <div className="overflow-hidden rounded-2xl border border-rose-200/80 bg-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-rose-100 p-4 sm:p-5 bg-gradient-to-r from-rose-50/50 to-white gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500 text-white font-bold text-sm">
                🛒
              </span>
              <div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Tabel Kategori 3: Pengeluaran Kas Kecil Harian (Operasional Kasir)
                </div>
                <div className="text-xs text-slate-500">
                  Pembelian konsumsi kasir, air mineral dispenser galon, pembersih rumput, dan kantong kresek
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-rose-100/70 px-2.5 py-1 text-xs font-extrabold text-rose-800">
                Subtotal: {rupiah(totalDailyExpense)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Waktu & Tanggal</th>
                  <th className="px-5 py-3 font-semibold">Deskripsi / Uraian</th>
                  <th className="px-5 py-3 font-semibold">Kategori Kas</th>
                  <th className="px-5 py-3 font-semibold">PIC Kasir</th>
                  <th className="px-5 py-3 font-semibold">Status Nota</th>
                  <th className="px-5 py-3 font-semibold text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDailyExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-6 text-center text-xs text-slate-400">
                      Tidak ada pengeluaran kas kecil pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredDailyExpenses.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5 text-xs text-slate-600 font-mono">
                        <span className="font-bold text-slate-800">{e.time}</span>
                        <span className="text-[10px] text-slate-400 block">{e.date}</span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {e.desc}
                        <span className="block text-[11px] font-normal text-slate-400">{e.note}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                          {e.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{e.pic}</td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>
                          {e.receiptStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-black text-rose-600 text-right">{rupiah(e.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-slate-50/80 font-bold text-slate-900 border-t border-slate-200">
                <tr>
                  <td colSpan={5} className="px-5 py-3.5 text-right text-xs uppercase tracking-wider text-slate-500">
                    Total Pengeluaran Kas Kecil Harian:
                  </td>
                  <td className="px-5 py-3.5 font-black text-base text-rose-600 text-right">
                    {rupiah(totalDailyExpense)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TABEL KATEGORI 4: BIAYA PEMELIHARAAN (BERKALA) */}
      {/* ======================================================== */}
      {(activeCategoryTab === "Semua" || activeCategoryTab === "Operasional Berkala") && (
        <div className="overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-sky-100 p-4 sm:p-5 bg-gradient-to-r from-sky-50/50 to-white gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-600 text-white font-bold text-sm">
                🛠️
              </span>
              <div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Tabel Kategori 4: Biaya Pemeliharaan & Operasional Berkala
                </div>
                <div className="text-xs text-slate-500">
                  Pemeliharaan rumput sintetis, laundry rompi, tagihan listrik lampu lapangan, dan gaji
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-sky-100/70 px-2.5 py-1 text-xs font-extrabold text-sky-800">
                Subtotal: {rupiah(totalMaintenanceExpense)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tanggal</th>
                  <th className="px-5 py-3 font-semibold">Pos Beban & Kegiatan</th>
                  <th className="px-5 py-3 font-semibold">Kategori</th>
                  <th className="px-5 py-3 font-semibold">Vendor / Pihak Ketiga</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Biaya</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMaintenanceExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-6 text-center text-xs text-slate-400">
                      Tidak ada biaya berkala untuk filter ini (operasional berkala dihitung mingguan/bulanan).
                    </td>
                  </tr>
                ) : (
                  filteredMaintenanceExpenses.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5 text-xs text-slate-600 font-mono">{m.date}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {m.title}
                        <span className="block text-[11px] font-normal text-slate-400">{m.note}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="rounded-md bg-sky-50 text-sky-700 px-2 py-0.5 font-semibold">
                          {m.category} ({m.periodType})
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{m.vendor}</td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {m.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-black text-sky-800 text-right">{rupiah(m.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-slate-50/80 font-bold text-slate-900 border-t border-slate-200">
                <tr>
                  <td colSpan={5} className="px-5 py-3.5 text-right text-xs uppercase tracking-wider text-slate-500">
                    Total Biaya Pemeliharaan & Operasional:
                  </td>
                  <td className="px-5 py-3.5 font-black text-base text-sky-800 text-right">
                    {rupiah(totalMaintenanceExpense)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* SUMMARY RECONCILIATION CARD AT BOTTOM */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="font-extrabold text-slate-900 text-sm sm:text-base">
              Ringkasan Rekonsiliasi Arus Kas Keseluruhan
            </div>
            <div className="text-xs text-slate-500">
              Perhitungan total pemasukan seluruh kategori dikurangi pengeluaran operasional
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
            {periodMode}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="space-y-2 rounded-2xl bg-emerald-50/50 p-4 border border-emerald-100">
            <div className="font-extrabold text-emerald-900 uppercase tracking-wider text-[11px]">
              (+) Arus Kas Masuk (Pemasukan)
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Sewa Lapangan ({filteredCourtBookings.length} booking):</span>
              <span className="font-bold">{rupiah(totalCourtRevenue)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Sewa Sepatu & Rompi ({filteredEquipmentRentals.length} sewa):</span>
              <span className="font-bold">{rupiah(totalEquipmentRevenue)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-emerald-200 text-sm font-black text-emerald-800">
              <span>Total Pemasukan Kotor:</span>
              <span>{rupiah(totalGrossRevenue)}</span>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl bg-rose-50/50 p-4 border border-rose-100">
            <div className="font-extrabold text-rose-900 uppercase tracking-wider text-[11px]">
              (-) Arus Kas Keluar (Pengeluaran)
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Pengeluaran Harian Kas Kecil:</span>
              <span className="font-bold">{rupiah(totalDailyExpense)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Biaya Pemeliharaan & Operasional:</span>
              <span className="font-bold">{rupiah(totalMaintenanceExpense)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-rose-200 text-sm font-black text-rose-800">
              <span>Total Pengeluaran Kas:</span>
              <span>{rupiah(totalExpenses)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between rounded-2xl bg-[#0b2721] p-4 sm:p-5 text-white gap-3">
          <div>
            <div className="text-xs text-emerald-300 font-bold uppercase tracking-wider">
              Laba Bersih Operasional Bersih (Net Cash Flow)
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Siap disetorkan ke rekening pemilik Viva La Vida Mini Soccer
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {rupiah(netProfit)}
          </div>
        </div>
      </div>
    </div>
  );
}
