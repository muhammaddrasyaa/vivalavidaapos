import type { TransactionRecord, AuditLogRecord, DailyExpenseRecord, MaintenanceExpenseRecord, ShiftRecord } from "./types";

// ========================================================
// DATA AWAL BERSIH UNTUK UJI COBA KLIEN & DATABASE REAL
// Semua array dikosongkan agar siap dipakai secara live
// ========================================================

export const initialTransactions: TransactionRecord[] = [];

export const initialAuditLogs: AuditLogRecord[] = [];

export const initialDailyExpenses: DailyExpenseRecord[] = [];

export const initialMaintenanceExpenses: MaintenanceExpenseRecord[] = [];

export const initialShifts: ShiftRecord[] = [];
