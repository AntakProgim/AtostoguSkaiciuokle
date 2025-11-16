
import { useMemo } from 'react';
import { Balance, VacationRequest, CalculationResult, ConsumptionLog, BalanceSummary } from '../types';
import { calculateWorkingDays } from '../utils/dateUtils';

export const useCalculation = (
  balances: Balance[],
  requests: VacationRequest[]
): CalculationResult => {
  return useMemo(() => {
    // 1. Sort balances by period start (FIFO priority)
    const sortedBalances = [...balances].sort((a, b) => 
      new Date(a.periodStart).getTime() - new Date(b.periodStart).getTime()
    );

    // 2. Sort requests by start date
    const sortedRequests = [...requests].sort((a, b) => 
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    // Initialize working state for remaining balance days
    const balanceState = sortedBalances.map(b => ({
      ...b,
      remaining: b.totalDays
    }));

    const logs: ConsumptionLog[] = [];
    let totalUsed = 0;
    let unpaidDaysTotal = 0;

    // 3. Process each request
    for (const request of sortedRequests) {
      let daysNeeded = calculateWorkingDays(request.startDate, request.endDate);
      
      // Try to satisfy daysNeeded from balances matching the type
      for (const balance of balanceState) {
        if (daysNeeded <= 0) break;
        if (balance.remaining <= 0) continue;

        // Strict Type Matching
        // "Kasmetinės" requests consume "Kasmetinės" balances
        // "Papildomos" requests consume "Papildomos" balances
        // "Nemokamos" requests usually don't consume balances unless there is a "Nemokamos" balance (unlikely)
        if (balance.type !== request.type) {
          // Optional: Allow "Kasmetinės" to consume "Papildomos" if deemed interchangeable?
          // For now, strict matching ensures better control. 
          // If user wants to use Papildomos, they should log a Papildomos request.
          continue;
        }

        const deduct = Math.min(daysNeeded, balance.remaining);
        
        balance.remaining -= deduct;
        daysNeeded -= deduct;
        totalUsed += deduct;

        logs.push({
          requestId: request.id,
          requestType: request.type,
          balanceId: balance.id,
          daysDeducted: deduct,
          requestPeriod: { start: request.startDate, end: request.endDate },
          balancePeriod: { start: balance.periodStart, end: balance.periodEnd },
          balanceType: balance.type
        });
      }

      // If still days needed after checking all balances
      if (daysNeeded > 0) {
        // For "Nemokamos" requests, this is expected behavior (not really a "shortage" of paid days)
        // But we still log it as "consumed" days that weren't covered by balance.
        unpaidDaysTotal += daysNeeded;
        logs.push({
          requestId: request.id,
          requestType: request.type,
          balanceId: 'unpaid',
          daysDeducted: daysNeeded,
          requestPeriod: { start: request.startDate, end: request.endDate },
          balancePeriod: { start: 'N/A', end: 'N/A' },
          balanceType: request.type === 'Nemokamos' ? 'Nemokamos' : 'Trūkumas'
        });
      }
    }

    // 4. Compile summaries
    const balanceSummaries: BalanceSummary[] = balanceState.map(b => ({
      balanceId: b.id,
      originalTotal: b.totalDays,
      remaining: b.remaining,
      periodStart: b.periodStart,
      periodEnd: b.periodEnd,
      type: b.type
    }));

    const totalRemaining = balanceSummaries.reduce((acc, cur) => acc + cur.remaining, 0);

    return {
      logs,
      balanceSummaries,
      totalUsed,
      totalRemaining,
      unpaidDays: unpaidDaysTotal
    };
  }, [balances, requests]);
};
