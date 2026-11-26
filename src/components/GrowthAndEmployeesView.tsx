import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Lock,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import type {
  BranchName,
  EmployeeSalesRecord,
  EmployeeSession,
  GrowthPeriodMode,
  MonthSpan,
  SalesMatrix,
} from '../types/sales';
import {
  BRANCHES,
  canEditBranch,
  formatINR,
  formatINRCompact,
} from '../utils/salesMatrix';
import {
  computeMonthlyGrowth,
  computeYearlyGrowth,
  filterAndSortEmployees,
  formatSignedPercent,
  type EmployeeSortKey,
} from '../utils/growthAndProducts';

interface GrowthAndEmployeesViewProps {
  matrix: SalesMatrix;
  activeMonths: MonthSpan;
  onChangeMonths: (span: MonthSpan) => void;
  employees: EmployeeSalesRecord[];
  onUpdateEmployeeSales: (empId: string, newSales: number) => void;
  session: EmployeeSession;
  isDark: boolean;
}

export const GrowthAndEmployeesView: React.FC<GrowthAndEmployeesViewProps> = ({
  matrix,
  activeMonths,
  onChangeMonths,
  employees,
  onUpdateEmployeeSales,
  session,
  isDark,
}) => {
  const [periodMode, setPeriodMode] = useState<GrowthPeriodMode>('monthly');
  const [branchFilter, setBranchFilter] = useState<'All' | BranchName>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<EmployeeSortKey>('sales');
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [draftSales, setDraftSales] = useState('');

  const monthlyGrowth = useMemo(
    () => computeMonthlyGrowth(matrix, activeMonths),
    [matrix, activeMonths]
  );

  const yearlyGrowth = useMemo(() => computeYearlyGrowth(matrix), [matrix]);

  const filteredEmployees = useMemo(
    () => filterAndSortEmployees(employees, branchFilter, searchQuery, sortBy),
    [employees, branchFilter, searchQuery, sortBy]
  );

  const totalTeamSales = useMemo(
    () => employees.reduce((sum, emp) => sum + emp.actualSales, 0),
    [employees]
  );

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

  const monthlyChartData = monthlyGrowth.points.map((pt) => ({
    month: pt.month,
    growthRate: pt.growthRate !== null ? Number(pt.growthRate.toFixed(2)) : 0,
    hasRate: pt.growthRate !== null,
    revenue: pt.revenue,
  }));

  const employeeChartData = filteredEmployees.map((emp) => ({
    name: emp.name.split(' ')[0],
    fullName: emp.name,
    actualSales: emp.actualSales,
    monthlyTarget: emp.monthlyTarget,
  }));

  const startEditEmployee = (emp: EmployeeSalesRecord) => {
    setEditingEmpId(emp.id);
    setDraftSales(String(emp.actualSales));
  };

  const commitEditEmployee = (empId: string) => {
    const cleaned = draftSales.replace(/[^0-9.]/g, '');
    const parsed = cleaned === '' ? 0 : Number(cleaned);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdateEmployeeSales(empId, parsed);
    }
    setEditingEmpId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Growth Mode Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Growth Rate Tracker &amp; Employee Sales
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor month-over-month or year-over-year sales velocity from{' '}
            <code className="font-mono text-indigo-600 dark:text-indigo-400">sales[4][12]</code>{' '}
            alongside territory representative performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Growth tracking timeframe"
            className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              onClick={() => setPeriodMode('monthly')}
              aria-pressed={periodMode === 'monthly'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                periodMode === 'monthly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Monthly (MoM)
            </button>
            <button
              type="button"
              onClick={() => setPeriodMode('yearly')}
              aria-pressed={periodMode === 'yearly'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                periodMode === 'yearly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Yearly (YoY)
            </button>
          </div>

          {periodMode === 'monthly' && (
            <div
              role="group"
              aria-label="Monthly growth window"
              className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              <button
                type="button"
                onClick={() => onChangeMonths(6)}
                aria-pressed={activeMonths === 6}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeMonths === 6
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                6 Mo
              </button>
              <button
                type="button"
                onClick={() => onChangeMonths(12)}
                aria-pressed={activeMonths === 12}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeMonths === 12
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                12 Mo
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Growth KPI Strip */}
      <section aria-label="Growth Rate Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          data-testid="kpi-latest-growth"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {periodMode === 'monthly' ? 'Latest Month-over-Month' : 'Latest Year-over-Year'}
          </p>
          <p
            className={`mt-2 font-display text-2xl font-bold font-mono tabular-nums ${
              ((periodMode === 'monthly' ? monthlyGrowth.latestGrowth : yearlyGrowth.latestYoYGrowth) ?? 0) >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatSignedPercent(
              periodMode === 'monthly'
                ? monthlyGrowth.latestGrowth
                : yearlyGrowth.latestYoYGrowth
            )}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            {periodMode === 'monthly'
              ? `Comparing final active month vs prior`
              : 'FY 2025–26 live matrix vs FY 2024–25'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {periodMode === 'monthly' ? 'Average Monthly Growth' : '2-Year Revenue CAGR'}
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatSignedPercent(
              periodMode === 'monthly'
                ? monthlyGrowth.averageGrowth
                : yearlyGrowth.twoYearCagr
            )}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            {periodMode === 'monthly'
              ? `Across ${activeMonths - 1} monthly intervals`
              : 'Compounded FY 2023–24 to FY 2025–26'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {periodMode === 'monthly' ? 'Strongest Growth Month' : 'Fastest-Growing Branch'}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white truncate">
            {periodMode === 'monthly'
              ? monthlyGrowth.bestGrowthMonth?.month ?? '—'
              : yearlyGrowth.fastestGrowingBranch?.branch ?? '—'}
          </p>
          <p className="mt-2.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            {periodMode === 'monthly'
              ? `${formatSignedPercent(monthlyGrowth.bestGrowthMonth?.growthRate ?? null)} MoM jump`
              : `${formatSignedPercent(yearlyGrowth.fastestGrowingBranch?.yoyGrowth2026 ?? null)} YoY expansion`}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Employee-Attributed Sales
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatINR(totalTeamSales)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            {employees.length} active reps · 4 MP cities
          </p>
        </div>
      </section>

      {/* Growth Chart & Detailed Period Table */}
      <section
        aria-label="Growth Rate Visualization"
        className="grid grid-cols-1 xl:grid-cols-12 gap-6"
      >
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {periodMode === 'monthly'
                  ? `Month-over-Month Growth Rate (${activeMonths} Months)`
                  : 'Annual Revenue & Year-over-Year Expansion'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {periodMode === 'monthly'
                  ? 'Percentage change between consecutive column sums in double sales[4][12]'
                  : '3-year Madhya Pradesh trajectory combining historical baselines with live FY 2025–26 totals'}
              </p>
            </div>
          </div>

          <div className="mt-5 h-64 w-full" data-testid="growth-rate-chart">
            <ResponsiveContainer width="100%" height="100%">
              {periodMode === 'monthly' ? (
                <BarChart
                  data={monthlyChartData}
                  margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val: number) => `${val}%`}
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                  />
                  <ReferenceLine y={0} stroke={isDark ? '#475569' : '#94a3b8'} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [
                      `${Number(value ?? 0) > 0 ? '+' : ''}${Number(value ?? 0).toFixed(1)}%`,
                      'MoM Growth',
                    ]}
                  />
                  <Bar dataKey="growthRate" radius={[5, 5, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                    {monthlyChartData.map((entry) => (
                      <Cell
                        key={entry.month}
                        fill={
                          !entry.hasRate
                            ? isDark
                              ? '#334155'
                              : '#cbd5e1'
                            : entry.growthRate >= 0
                              ? '#10b981'
                              : '#ef4444'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <BarChart
                  data={yearlyGrowth.yearlyPoints}
                  margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="yearLabel"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val: number) => formatINRCompact(val)}
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={68}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [formatINR(Number(value ?? 0)), 'Annual Revenue']}
                  />
                  <Bar dataKey="totalRevenue" radius={[6, 6, 0, 0]} maxBarSize={72} isAnimationActive={false}>
                    {yearlyGrowth.yearlyPoints.map((entry, idx) => (
                      <Cell
                        key={entry.yearLabel}
                        fill={idx === 2 ? '#10b981' : '#6366f1'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Period or Branch Growth Breakdown Table */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 overflow-x-auto">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {periodMode === 'monthly'
              ? 'Monthly Growth Ledger'
              : 'Branch-Wise Yearly Growth (YoY)'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            {periodMode === 'monthly'
              ? 'Exact INR delta and percentage change per column'
              : 'Comparing historical annual performance with live 12-month sales[4][12]'}
          </p>

          {periodMode === 'monthly' ? (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th scope="col" className="pb-2.5 font-medium">Month</th>
                  <th scope="col" className="pb-2.5 font-medium text-right">MP Sales</th>
                  <th scope="col" className="pb-2.5 font-medium text-right">MoM %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {monthlyGrowth.points.map((pt) => {
                  const isPos = (pt.growthRate ?? 0) >= 0;
                  return (
                    <tr key={pt.month}>
                      <td className="py-2 font-medium text-slate-900 dark:text-slate-100">
                        {pt.month}{' '}
                        <span className="font-mono text-[10px] text-slate-400">[{pt.monthIndex}]</span>
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatINR(pt.revenue)}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums font-semibold">
                        {pt.growthRate === null ? (
                          <span className="text-slate-400">Baseline</span>
                        ) : (
                          <span
                            className={`inline-flex items-center justify-end gap-0.5 ${
                              isPos
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {isPos ? (
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {formatSignedPercent(pt.growthRate)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th scope="col" className="pb-2.5 font-medium">Branch</th>
                  <th scope="col" className="pb-2.5 font-medium text-right">FY 24–25</th>
                  <th scope="col" className="pb-2.5 font-medium text-right">FY 25–26</th>
                  <th scope="col" className="pb-2.5 font-medium text-right">YoY %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {yearlyGrowth.branchRecords.map((rec) => {
                  const isPos = (rec.yoyGrowth2026 ?? 0) >= 0;
                  return (
                    <tr key={rec.branch}>
                      <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {rec.branch}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatINRCompact(rec.fy2025)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatINRCompact(rec.fy2026)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold">
                        <span
                          className={
                            isPos
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {formatSignedPercent(rec.yoyGrowth2026)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Employee-Based Sales Data Section */}
      <section
        aria-label="Employee-Based Sales Data"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Employee-Based Sales Performance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Individual sales quotas, deals closed, and monthly growth across Madhya Pradesh branches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search input */}
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search employees"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search employee or ID..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-48"
              />
            </div>

            {/* Branch Filter */}
            <label className="sr-only" htmlFor="emp-branch-filter">
              Filter employees by branch
            </label>
            <select
              id="emp-branch-filter"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value as 'All' | BranchName)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            {/* Sort By */}
            <label className="sr-only" htmlFor="emp-sort-select">
              Sort employees
            </label>
            <select
              id="emp-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as EmployeeSortKey)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="sales">Sort: Highest Sales</option>
              <option value="achievement">Sort: Target Achievement</option>
              <option value="growth">Sort: Growth %</option>
            </select>
          </div>
        </div>

        {/* Employee Sales vs Target Chart */}
        {filteredEmployees.length > 0 && (
          <div className="px-5 sm:px-6 pt-5 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Actual Sales vs Monthly Target (INR)
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Indigo: Actual · Slate: Monthly Target
              </span>
            </div>
            <div className="h-52 w-full" data-testid="employee-sales-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={employeeChartData}
                  margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val: number) => formatINRCompact(val)}
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value, name) => [
                      formatINR(Number(value ?? 0)),
                      name === 'actualSales' ? 'Actual Sales' : 'Monthly Target',
                    ]}
                  />
                  <Bar
                    dataKey="monthlyTarget"
                    fill={isDark ? '#334155' : '#cbd5e1'}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="actualSales"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Employee Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs text-slate-500 dark:text-slate-400">
                <th scope="col" className="py-3 px-5 font-medium whitespace-nowrap">Employee</th>
                <th scope="col" className="py-3 px-4 font-medium whitespace-nowrap">Branch</th>
                <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">Monthly Target</th>
                <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">Actual Sales</th>
                <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">Achievement</th>
                <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">Deals</th>
                <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">Growth %</th>
                <th scope="col" className="py-3 px-5 font-medium text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No employees match the current filter. Clear your search or select All Branches.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const branchIdx = BRANCHES.indexOf(emp.branch);
                  const canEditEmp = canEditBranch(session, branchIdx);
                  const achievement =
                    emp.monthlyTarget > 0 ? (emp.actualSales / emp.monthlyTarget) * 100 : 0;
                  const isEditing = editingEmpId === emp.id;

                  return (
                    <tr
                      key={emp.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="font-medium text-slate-900 dark:text-white whitespace-nowrap">
                          {emp.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          <span className="font-mono">{emp.id}</span> · {emp.designation}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {emp.branch}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatINR(emp.monthlyTarget)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            aria-label={`Edit actual sales for ${emp.name}`}
                            value={draftSales}
                            onChange={(e) => setDraftSales(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEditEmployee(emp.id);
                              if (e.key === 'Escape') setEditingEmpId(null);
                            }}
                            autoFocus
                            className="w-28 px-2 py-1 text-right font-mono text-xs rounded border border-indigo-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                          />
                        ) : (
                          formatINR(emp.actualSales)
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                achievement >= 100
                                  ? 'bg-emerald-500'
                                  : achievement >= 85
                                    ? 'bg-indigo-500'
                                    : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, achievement)}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 w-11 text-right">
                            {achievement.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {emp.dealsClosed}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            emp.growthPercent >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {formatSignedPercent(emp.growthPercent)}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => commitEditEmployee(emp.id)}
                              aria-label={`Save sales for ${emp.name}`}
                              className="p-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingEmpId(null)}
                              aria-label={`Cancel editing ${emp.name}`}
                              className="p-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : canEditEmp ? (
                          <button
                            type="button"
                            onClick={() => startEditEmployee(emp)}
                            aria-label={`Update sales for ${emp.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Update</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            <span>Read-only</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
