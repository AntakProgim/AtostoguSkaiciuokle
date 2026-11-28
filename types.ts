
export interface Balance {
  id: string;
  type: string;
  periodStart: string; // ISO Date string YYYY-MM-DD
  periodEnd: string;   // ISO Date string YYYY-MM-DD
  totalDays: number;
}

export interface VacationRequest {
  id: string;
  type: string; // e.g., "Kasmetinės", "Nemokamos"
  startDate: string; // ISO Date string YYYY-MM-DD
  endDate: string;   // ISO Date string YYYY-MM-DD
  workDays?: number;
  reminderDate?: string; // ISO Date string YYYY-MM-DD
}

export interface ConsumptionLog {
  requestId: string;
  requestType: string;
  balanceId: string;
  daysDeducted: number;
  requestPeriod: { start: string; end: string };
  balancePeriod: { start: string; end: string };
  balanceType: string;
}

export interface BalanceSummary {
  balanceId: string;
  originalTotal: number;
  remaining: number;
  periodStart: string;
  periodEnd: string;
  type: string;
  isExpired?: boolean;
  warning?: string;
}

export interface CalculationResult {
  logs: ConsumptionLog[];
  balanceSummaries: BalanceSummary[];
  totalUsed: number;
  totalRemaining: number;
  unpaidDays: number; // Days requested but no balance available
  expiredDays?: number;
  nemokamosExcessDays?: number;
}

