import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Database } from 'lucide-react';
import type { DashboardMetrics, MonthSpan } from '../types/sales';
import { formatINR, formatINRCompact } from '../utils/salesMatrix';

interface AnalyticsChartsProps {
  metrics: DashboardMetrics;
  activeMonths: MonthSpan;
  isDark: boolean;
  onLoadSample: () => void;
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  metrics,
  activeMonths,
  isDark,
  onLoadSample,
}) => {
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle: React.CSSProperties = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '8px',
    fontSize: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
  };

  if (!metrics.hasData) {
    return (
      <section
        aria-label="Analytics Empty State"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Matrix contains all zeros
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Row-wise branch comparisons and column-wise monthly trend charts will render automatically once sales values are entered into{' '}
          <code className="font-mono text-indigo-600 dark:text-indigo-400">sales[4][12]</code>.
        </p>
        <button
          type="button"
          onClick={onLoadSample}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
        >
          <Database className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Load Sample Data</span>
        </button>
      </section>
    );
  }

  const lowestMonth = metrics.columns.reduce(
    (min, col) => (col.total < min.total ? col : min),
    metrics.columns[0]
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Row-Wise Analysis (Branch Performance) */}
      <section
        aria-label="Row-Wise Branch Performance"
        className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                Row-Wise Analysis · Branch Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Horizontal row sums across {activeMonths} months · Inner loop j = 0..{activeMonths - 1}
              </p>
            </div>
            {metrics.topBranch && (
              <div className="text-right shrink-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">#1 Branch</p>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                  {metrics.topBranch.branch}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 h-64 w-full" data-testid="row-wise-bar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.rows}
                margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="branch"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(val: number) => formatINRCompact(val)}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.06)' }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatINR(Number(value ?? 0)), 'Row Sum']}
                  labelFormatter={(label) => `Branch: ${label}`}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                  {metrics.rows.map((entry) => (
                    <Cell
                      key={entry.branch}
                      fill={entry.isTopPerformer ? '#10b981' : '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compact Row Breakdown Table */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th scope="col" className="pb-2 font-medium">Branch</th>
                <th scope="col" className="pb-2 font-medium text-right">Row Sum</th>
                <th scope="col" className="pb-2 font-medium text-right">Monthly Avg</th>
                <th scope="col" className="pb-2 font-medium text-right">MP Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {metrics.rows.map((row) => (
                <tr key={row.branch} className="text-slate-700 dark:text-slate-300">
                  <td className="py-2 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    <span className="font-mono text-slate-400 mr-1.5">[{row.branchIndex}]</span>
                    {row.branch}
                    {row.isTopPerformer && (
                      <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                        #1 Leader
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {formatINR(row.total)}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums whitespace-nowrap">
                    {formatINR(row.monthlyAverage)}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.sharePercent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Column-Wise Analysis (Monthly Trends) */}
      <section
        aria-label="Column-Wise Monthly Trends"
        className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                Column-Wise Analysis · Monthly Trends
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Vertical column sums across 4 cities · Inner loop i = 0..3
              </p>
            </div>
            {metrics.peakMonth && (
              <div className="text-right shrink-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Peak Month</p>
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap font-mono tabular-nums">
                  {metrics.peakMonth.month} · {formatINRCompact(metrics.peakMonth.total)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 h-64 w-full" data-testid="column-wise-line-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={metrics.columns}
                margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(val: number) => formatINRCompact(val)}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatINR(Number(value ?? 0)), 'Column Sum']}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  isAnimationActive={false}
                  dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: isDark ? '#0f172a' : '#ffffff' }}
                  activeDot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: isDark ? '#0f172a' : '#ffffff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Column Seasonal Summary Metrics */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Peak Column</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-white">
              {metrics.peakMonth?.month} <span className="font-mono text-indigo-600 dark:text-indigo-400">[{metrics.peakMonth?.monthIndex}]</span>
            </p>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {formatINR(metrics.peakMonth?.total ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Lowest Column</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-white">
              {lowestMonth.month} <span className="font-mono text-slate-400">[{lowestMonth.monthIndex}]</span>
            </p>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {formatINR(lowestMonth.total)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Seasonal Spread</p>
            <p className="mt-1 font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatINR((metrics.peakMonth?.total ?? 0) - lowestMonth.total)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Peak vs lowest month
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
