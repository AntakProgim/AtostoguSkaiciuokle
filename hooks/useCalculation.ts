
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
    const balanceState = sortedBalances.map(b => {
      const today = new Date();
      const periodEnd = new Date(b.periodEnd);
      const diffYears = (today.getTime() - periodEnd.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      
      let isExpired = false;
      let warning = '';

      // Rule: Kasmetinės expire after 3 years
      if (b.type === 'Kasmetinės' && diffYears > 3) {
        isExpired = true;
        warning = 'Pasibaigęs galiojimas (seniau nei 3 metai)';
      }

      // Rule: Papildomos only for current calendar year
      // If it's not the current year, it might be expired too
      if (b.type === 'Papildomos' && periodEnd.getFullYear() < today.getFullYear()) {
        isExpired = true;
        warning = 'Papildomos atostogos galioja tik einamaisiais metais';
      }

      return {
        ...b,
        remaining: isExpired ? 0 : b.totalDays,
        isExpired,
        warning,
        originalRemaining: b.totalDays
      };
    });

    const logs: ConsumptionLog[] = [];
    let totalUsed = 0;
    let unpaidDaysTotal = 0;
    let nemokamosExcessTotal = 0;
    let expiredDaysTotal = balanceState.reduce((acc, b) => acc + (b.isExpired ? b.originalRemaining : 0), 0);

    // 3. Process each request
    for (const request of sortedRequests) {
      let daysNeeded = request.workDays ?? calculateWorkingDays(request.startDate, request.endDate);
      
      // Rule: Nemokamos limit 14 days per period
      if (request.type === 'Nemokamos') {
        const paidNemokamosLimit = 14;
        if (daysNeeded > paidNemokamosLimit) {
          const excess = daysNeeded - paidNemokamosLimit;
          daysNeeded = paidNemokamosLimit;
          unpaidDaysTotal += excess;
          nemokamosExcessTotal += excess;
          
          logs.push({
            requestId: request.id,
            requestType: request.type,
            balanceId: 'unpaid',
            daysDeducted: excess,
            requestPeriod: { start: request.startDate, end: request.endDate },
            balancePeriod: { start: 'N/A', end: 'N/A' },
            balanceType: 'Viršytas limitas (>14 d.)'
          });
        }
      }

      // Try to satisfy daysNeeded from balances matching the type
      for (const balance of balanceState) {
        if (daysNeeded <= 0) break;
        if (balance.remaining <= 0) continue;
        if (balance.isExpired) continue;

        if (balance.type !== request.type) {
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
      type: b.type,
      isExpired: b.isExpired,
      warning: b.warning
    }));

    const totalRemaining = balanceSummaries.reduce((acc, cur) => acc + cur.remaining, 0);

    return {
      logs,
      balanceSummaries,
      totalUsed,
      totalRemaining,
      unpaidDays: unpaidDaysTotal,
      expiredDays: expiredDaysTotal,
      nemokamosExcessDays: nemokamosExcessTotal
    };
  }, [balances, requests]);
};
