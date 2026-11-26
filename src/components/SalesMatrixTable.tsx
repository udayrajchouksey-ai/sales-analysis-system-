import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Database,
  Lock,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import type {
  CellCoord,
  DashboardMetrics,
  EmployeeSession,
  MonthSpan,
  SalesMatrix,
} from '../types/sales';
import {
  BRANCHES,
  MONTHS,
  canEditBranch,
  computeMemoryAddress,
  formatINR,
} from '../utils/salesMatrix';

interface SalesMatrixTableProps {
  matrix: SalesMatrix;
  metrics: DashboardMetrics;
  activeMonths: MonthSpan;
  onChangeMonths: (span: MonthSpan) => void;
  session: EmployeeSession;
  selectedCell: CellCoord;
  onSelectCell: (coord: CellCoord) => void;
  onUpdateCell: (row: number, col: number, value: number) => void;
  onLoadSample: () => void;
  onResetMatrix: () => void;
  expandedMode?: boolean;
}

export const SalesMatrixTable: React.FC<SalesMatrixTableProps> = ({
  matrix,
  metrics,
  activeMonths,
  onChangeMonths,
  session,
  selectedCell,
  onSelectCell,
  onUpdateCell,
  onLoadSample,
  onResetMatrix,
  expandedMode = false,
}) => {
  const [hoveredCell, setHoveredCell] = useState<CellCoord | null>(null);
  const [editingCell, setEditingCell] = useState<CellCoord | null>(null);
  const [draftValue, setDraftValue] = useState<string>('');
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingCell]);

  // Ensure selected/hovered cell stays inside activeMonths range when toggling 12 -> 6
  const activeCoord = hoveredCell ?? selectedCell;
  const clampedCoord: CellCoord = {
    row: activeCoord.row,
    col: Math.min(activeCoord.col, activeMonths - 1),
  };

  const memoryInfo = computeMemoryAddress(clampedCoord.row, clampedCoord.col);
  const inspectedValue = matrix[clampedCoord.row]?.[clampedCoord.col] ?? 0;
  const inspectedEditable = canEditBranch(session, clampedCoord.row);

  const startEditing = (row: number, col: number) => {
    onSelectCell({ row, col });
    if (!canEditBranch(session, row)) {
      setLockedNotice(
        `sales[${row}][${col}] (${BRANCHES[row]}) is read-only for your ${session.roleScope} role.`
      );
      return;
    }
    setLockedNotice(null);
    setEditingCell({ row, col });
    setDraftValue(String(matrix[row][col]));
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const cleaned = draftValue.replace(/[^0-9.]/g, '');
    const parsed = cleaned === '' ? 0 : Number(cleaned);
    onUpdateCell(editingCell.row, editingCell.col, Number.isFinite(parsed) ? parsed : 0);
    setEditingCell(null);
  };

  const cancelEdit = () => {
    setEditingCell(null);
  };

  const visibleMonths = MONTHS.slice(0, activeMonths);

  return (
    <section
      aria-label="2D Sales Matrix Editor"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header & Matrix Controls */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              2D Array Sales Matrix
            </h2>
            <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
              double sales[4][{activeMonths}]
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Hover or click any cell to inspect its C++ index and RAM offset. Click an unlocked cell to edit inline.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          {/* 6 / 12 Months Segmented Control */}
          <div
            role="group"
            aria-label="Active month columns"
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-700/70 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeMonths(6)}
              aria-pressed={activeMonths === 6}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeMonths === 6
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              6 Months (Jan–Jun)
            </button>
            <button
              type="button"
              onClick={() => onChangeMonths(12)}
              aria-pressed={activeMonths === 12}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeMonths === 12
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              12 Months (Jan–Dec)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setLockedNotice(null);
              setEditingCell(null);
              onLoadSample();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLockedNotice(null);
              setEditingCell(null);
              onResetMatrix();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:hover:border-red-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Matrix</span>
          </button>
        </div>
      </div>

      {/* Live C++ Index & Memory Address Inspector Bar */}
      <div
        data-testid="cpp-cell-inspector"
        className="px-5 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">Active Index:</span>
            <code
              data-testid="active-cpp-index"
              className="px-2 py-0.5 rounded bg-indigo-600 text-white font-mono font-semibold text-xs"
            >
              {memoryInfo.expression}
            </code>
          </div>
          <span className="text-slate-700 dark:text-slate-200 font-medium">
            {BRANCHES[clampedCoord.row]} · {MONTHS[clampedCoord.col]}
          </span>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
            {formatINR(inspectedValue)}
          </span>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span
            className={
              inspectedEditable
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : 'text-amber-700 dark:text-amber-400 font-medium inline-flex items-center gap-1'
            }
          >
            {!inspectedEditable && <Lock className="w-3 h-3" aria-hidden="true" />}
            {inspectedEditable ? 'Editable Cell' : 'Read-Only Row'}
          </span>
        </div>

        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          RAM Offset: <span className="text-slate-800 dark:text-slate-200">{memoryInfo.hexAddress}</span>{' '}
          <span className="hidden md:inline">({memoryInfo.formula})</span>
        </div>
      </div>

      {/* Inline RBAC notice when clicking a locked branch row */}
      {lockedNotice && (
        <div
          role="status"
          className="px-5 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {lockedNotice}
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            className="text-xs font-medium underline hover:no-underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2D Matrix Table */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
              <th
                scope="col"
                className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-900 py-3 px-4 font-semibold text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 whitespace-nowrap min-w-[168px]"
              >
                Branch [Row i]
              </th>
              {visibleMonths.map((month, colIdx) => {
                const isColHighlighted = clampedCoord.col === colIdx;
                return (
                  <th
                    key={month}
                    scope="col"
                    className={`py-3 px-3 text-right font-medium whitespace-nowrap transition-colors ${
                      isColHighlighted
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                        : ''
                    }`}
                  >
                    <div>{month}</div>
                    <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      col [{colIdx}]
                    </div>
                  </th>
                );
              })}
              <th
                scope="col"
                className="py-3 px-4 text-right font-semibold text-slate-700 dark:text-slate-200 border-l border-slate-200 dark:border-slate-800 whitespace-nowrap"
              >
                Row Sum
              </th>
              <th
                scope="col"
                className="py-3 px-4 text-right font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                Monthly Avg
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            {BRANCHES.map((branch, rowIdx) => {
              const rowStats = metrics.rows[rowIdx];
              const isEditableRow = canEditBranch(session, rowIdx);
              const isRowHighlighted = clampedCoord.row === rowIdx;

              return (
                <tr
                  key={branch}
                  className={`transition-colors ${
                    isRowHighlighted
                      ? 'bg-indigo-50/30 dark:bg-indigo-950/20'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }`}
                >
                  {/* Sticky Branch Label Column */}
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 py-3 px-4 border-r border-slate-200 dark:border-slate-800 font-medium whitespace-nowrap ${
                      isRowHighlighted
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                          [{rowIdx}]
                        </span>
                        <span>{branch}</span>
                        {rowStats?.isTopPerformer && (
                          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            #1
                          </span>
                        )}
                      </div>
                      {isEditableRow ? (
                        <Pencil
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                          aria-label={`${branch} row editable`}
                        />
                      ) : (
                        <Lock
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                          aria-label={`${branch} row locked`}
                        />
                      )}
                    </div>
                  </th>

                  {/* Sales Cells sales[rowIdx][colIdx] */}
                  {visibleMonths.map((month, colIdx) => {
                    const val = matrix[rowIdx][colIdx];
                    const isEditing =
                      editingCell?.row === rowIdx && editingCell?.col === colIdx;
                    const isActive =
                      clampedCoord.row === rowIdx && clampedCoord.col === colIdx;

                    return (
                      <td
                        key={`${rowIdx}-${colIdx}`}
                        onMouseEnter={() => setHoveredCell({ row: rowIdx, col: colIdx })}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`p-1.5 text-right align-middle transition-colors ${
                          isActive
                            ? 'bg-indigo-100/80 dark:bg-indigo-900/45'
                            : clampedCoord.col === colIdx
                              ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                              : ''
                        }`}
                      >
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1">
                            <input
                              ref={inputRef}
                              type="number"
                              min={0}
                              step={1000}
                              aria-label={`Edit value for sales[${rowIdx}][${colIdx}] (${branch} ${month})`}
                              value={draftValue}
                              onChange={(e) => setDraftValue(e.target.value)}
                              onBlur={commitEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitEdit();
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  cancelEdit();
                                }
                              }}
                              className="w-28 px-2 py-1 text-right font-mono text-xs rounded-md border border-indigo-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 tabular-nums"
                            />
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                commitEdit();
                              }}
                              aria-label="Save cell value"
                              className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing(rowIdx, colIdx)}
                            onFocus={() => onSelectCell({ row: rowIdx, col: colIdx })}
                            data-testid={`cell-${rowIdx}-${colIdx}`}
                            aria-label={`${
                              isEditableRow ? 'Edit' : 'Inspect read-only'
                            } sales[${rowIdx}][${colIdx}] ${branch} ${month}, ${formatINR(val)}`}
                            className={`w-full px-2.5 py-2 rounded-md text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                              isEditableRow
                                ? 'cursor-pointer hover:bg-white dark:hover:bg-slate-800'
                                : 'cursor-not-allowed opacity-85'
                            } ${
                              isActive
                                ? 'ring-1 ring-indigo-500/60 bg-white/90 dark:bg-slate-900/90'
                                : ''
                            }`}
                          >
                            <div className="font-mono text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                              {formatINR(val)}
                            </div>
                            {(expandedMode || isActive) && (
                              <div className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400 mt-0.5 whitespace-nowrap">
                                sales[{rowIdx}][{colIdx}]
                              </div>
                            )}
                          </button>
                        )}
                      </td>
                    );
                  })}

                  {/* Row Sum & Row Monthly Avg */}
                  <td className="py-3 px-4 text-right font-mono text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white border-l border-slate-200 dark:border-slate-800 tabular-nums whitespace-nowrap">
                    {formatINR(rowStats?.total ?? 0)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {formatINR(rowStats?.monthlyAverage ?? 0)}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* Column-Wise Totals Footer */}
          <tfoot>
            <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 font-mono text-xs sm:text-[13px]">
              <th
                scope="row"
                className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-950 py-3.5 px-4 font-sans font-semibold text-slate-800 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 whitespace-nowrap"
              >
                Column Sum (MP)
              </th>
              {metrics.columns.map((colStats) => (
                <td
                  key={colStats.month}
                  className={`py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                    colStats.isPeakMonth
                      ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {formatINR(colStats.total)}
                </td>
              ))}
              <td className="py-3.5 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400 border-l border-slate-200 dark:border-slate-800 tabular-nums whitespace-nowrap">
                {formatINR(metrics.grandTotal)}
              </td>
              <td className="py-3.5 px-4 text-right font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                {formatINR(metrics.overallMonthlyAverage)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};
