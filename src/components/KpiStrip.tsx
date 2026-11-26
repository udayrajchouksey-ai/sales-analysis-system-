import React from 'react';
import type { DashboardMetrics, MonthSpan } from '../types/sales';
import { formatINR } from '../utils/salesMatrix';

interface KpiStripProps {
  metrics: DashboardMetrics;
  activeMonths: MonthSpan;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ metrics, activeMonths }) => {
  const periodLabel = activeMonths === 6 ? 'Jan – Jun (6 Months)' : 'Jan – Dec (12 Months)';

  return (
    <section aria-label="Key Performance Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* KPI 1: Grand Total Revenue */}
      <div
        data-testid="kpi-grand-total"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
      >
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Total Madhya Pradesh Revenue
        </p>
        <p className="mt-2 font-display text-2xl sm:text-[1.65rem] font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
          {formatINR(metrics.grandTotal)}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          4 branches · {periodLabel}
        </p>
      </div>

      {/* KPI 2: Overall Monthly Average */}
      <div
        data-testid="kpi-monthly-avg"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
      >
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Overall Monthly Average
        </p>
        <p className="mt-2 font-display text-2xl sm:text-[1.65rem] font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
          {formatINR(metrics.overallMonthlyAverage)}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Grand total ÷ {activeMonths} active columns
        </p>
      </div>

      {/* KPI 3: Top-Performing Branch */}
      <div
        data-testid="kpi-top-branch"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Top-Performing Branch
          </p>
          {metrics.topBranch && (
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400">
              Row [{metrics.topBranch.branchIndex}]
            </span>
          )}
        </div>
        <p className="mt-2 font-display text-2xl sm:text-[1.65rem] font-bold tracking-tight text-slate-900 dark:text-white truncate">
          {metrics.topBranch ? metrics.topBranch.branch : 'No Sales Data'}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {metrics.topBranch
            ? `${formatINR(metrics.topBranch.total)} · ${metrics.topBranch.sharePercent.toFixed(1)}% share`
            : 'Enter values or load sample data'}
        </p>
      </div>

      {/* KPI 4: Peak Sales Month */}
      <div
        data-testid="kpi-peak-month"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Peak Sales Month
          </p>
          {metrics.peakMonth && (
            <span className="text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400">
              Col [{metrics.peakMonth.monthIndex}]
            </span>
          )}
        </div>
        <p className="mt-2 font-display text-2xl sm:text-[1.65rem] font-bold tracking-tight text-slate-900 dark:text-white">
          {metrics.peakMonth ? metrics.peakMonth.month : 'No Sales Data'}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {metrics.peakMonth
            ? `${formatINR(metrics.peakMonth.total)} · Led by ${metrics.peakMonth.topBranchInMonth}`
            : 'Awaiting monthly entries'}
        </p>
      </div>
    </section>
  );
};
