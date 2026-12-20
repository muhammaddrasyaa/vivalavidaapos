import type { ReactNode } from "react";

export type IconName =
  | "grid"
  | "cart"
  | "box"
  | "wallet"
  | "users"
  | "chart"
  | "settings"
  | "search"
  | "bell"
  | "calendar"
  | "arrow"
  | "trend"
  | "download"
  | "plus"
  | "clock"
  | "check"
  | "field"
  | "menu"
  | "close"
  | "edit"
  | "upload"
  | "receipt"
  | "whatsapp"
  | "shirt"
  | "sun"
  | "moon"
  | "shield"
  | "history"
  | "alert";

export type UserProfile = {
  id: string;
  name: string;
  role: "Admin" | "Cashier";
  initials: string;
  avatar?: string;
  shift: string;
};

export type TransactionStatus = "Lunas" | "DP" | "Split" | "Void" | "Refund";

export type TransactionRecord = {
  id: string;
  customer: string;
  item: string;
  schedule: string;
  startHour?: number;
  durationHours: number;
  courtFee: number;
  shoeStandardCount: number;
  shoeStandardFee: number;
  shoeProCount: number;
  shoeProFee: number;
  rompiCount: number;
  rompiFee: number;
  total: number;
  status: TransactionStatus;
  paymentMethod: string;
  date: string;
  operator: string;
  // Detail Pembayaran DP / Split
  dpAmount?: number;
  remainingAmount?: number;
  splitCashAmount?: number;
  splitNonCashAmount?: number;
  splitNonCashMethod?: string;
  // Void / Refund metadata
  voidReason?: string;
  voidCode?: string;
  voidTimestamp?: string;
  refundAmount?: number;
  refundMethod?: string;
};

export type AuditActionType =
  | "VOID_TRANSAKSI"
  | "REFUND_DANA"
  | "TUTUP_SHIFT"
  | "BUKA_SHIFT"
  | "GAGAL_OTORISASI"
  | "PENGELUARAN_KAS";

export type AuditLogRecord = {
  id: string;
  timestamp: string;
  date: string;
  actionType: AuditActionType;
  txId?: string;
  actor: string;
  role: string;
  supervisorCodeUsed: string;
  isAuthorized: boolean;
  reason: string;
  financialImpact: number; // positive or negative
  details: string;
  refundMethod?: string;
};

export type DailyExpenseRecord = {
  id: string;
  time: string;
  date: string;
  desc: string;
  category: "Kantin & Minum" | "Konsumsi & Kasir" | "Laundry & Pembersih" | "Lainnya";
  pic: string;
  amount: number;
  note: string;
  receiptStatus: "Nota Terlampir" | "Nota Digital" | "Kas Kecil";
};

export type MaintenanceExpenseRecord = {
  id: string;
  date: string;
  title: string;
  category: "Rumput Sintetis" | "Laundry Rompi" | "Perbaikan Alat" | "Listrik PLN" | "Gaji Staf" | "Air & Sanitasi" | "Internet & IT";
  periodType: "Mingguan" | "Bulanan";
  vendor: string;
  amount: number;
  status: "Lunas" | "Terjadwal" | "Diproses";
  note: string;
};

export type ShiftRecord = {
  id: string;
  cashierName: string;
  outlet: string;
  startTime: string;
  endTime?: string;
  dateLabel: string;
  timeRangeLabel: string;
  shiftType: "Pagi" | "Malam" | "Full";
  status: "Aktif" | "Selesai";

  // Kas / Tunai
  startingCash: number;
  cashPayments: number;
  cashFromInvoice: number;
  cashRefund: number;
  cashInCashOut: number;
  expectedCash: number;
  actualCash?: number;
  difference?: number;

  // Pembayaran Digital
  bcaQrPayments: number;
  otherDigitalPayments?: number;
  digitalRefund: number;
  expectedDigital: number;

  // Total
  totalExpected: number;

  // Statistik Transaksi / Mini Soccer
  itemsSold: number;
  courtBookingsCount: number;
  courtHoursBooked: number;
  shoesRentedCount: number;
  rompiRentedCount: number;
  itemsRefunded: number;
  notes?: string;
};
