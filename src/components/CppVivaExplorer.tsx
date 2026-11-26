import React, { useMemo, useState } from 'react';
import { Check, Copy, Cpu } from 'lucide-react';
import type { CellCoord } from '../types/sales';
import {
  CPP_SOURCE_CODE,
  VIVA_NOTES,
  tokenizeCppLine,
  type CppTokenType,
} from '../utils/cppSource';
import { BRANCHES, COLS, MONTHS, computeMemoryAddress } from '../utils/salesMatrix';

interface CppVivaExplorerProps {
  selectedCell: CellCoord;
  onSelectCell: (coord: CellCoord) => void;
}

const TOKEN_CLASSES: Record<CppTokenType, string> = {
  keyword: 'text-indigo-400 font-medium',
  type: 'text-emerald-400 font-medium',
  string: 'text-amber-300',
  number: 'text-sky-300',
  comment: 'text-slate-500 italic',
  preprocessor: 'text-violet-400',
  identifier: 'text-slate-100',
  plain: 'text-slate-400',
};

export const CppVivaExplorer: React.FC<CppVivaExplorerProps> = ({
  selectedCell,
  onSelectCell,
}) => {
  const [copied, setCopied] = useState(false);

  const codeLines = useMemo(() => {
    return CPP_SOURCE_CODE.split('\n').map((line) => tokenizeCppLine(line));
  }, []);

  const memoryInfo = computeMemoryAddress(selectedCell.row, selectedCell.col);

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(CPP_SOURCE_CODE);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = CPP_SOURCE_CODE;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Syntax-Highlighted C++ Source Code */}
      <section
        aria-label="C++ Source Code Viewer"
        className="xl:col-span-7 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100"
      >
        <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-mono text-sm font-semibold text-white truncate">
              sales_analysis_2d_array.cpp
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              C++17 · double sales[4][12] · Row-Major &amp; Column-Major Nested Loops
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            data-testid="copy-cpp-button"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              copied
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar p-4 sm:p-5">
          <pre className="font-mono text-xs leading-6">
            <code>
              {codeLines.map((tokens, lineIdx) => (
                <div key={lineIdx} className="table-row">
                  <span
                    aria-hidden="true"
                    className="table-cell pr-4 text-right select-none text-slate-600 tabular-nums w-9"
                  >
                    {lineIdx + 1}
                  </span>
                  <span className="table-cell whitespace-pre">
                    {tokens.length === 0
                      ? ' '
                      : tokens.map((tok, tIdx) => (
                          <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                            {tok.value}
                          </span>
                        ))}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      </section>

      {/* Right: Interactive Row-Major Memory Layout & Viva Notes */}
      <div className="xl:col-span-5 space-y-6">
        {/* Interactive Memory Address Calculator */}
        <section
          aria-label="Row-Major Memory Layout Explorer"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Row-Major Memory Layout
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Inspect contiguous 8-byte double slots in RAM
              </p>
            </div>
            <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="viva-row-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Row Index (i)
              </label>
              <select
                id="viva-row-select"
                value={selectedCell.row}
                onChange={(e) =>
                  onSelectCell({ row: Number(e.target.value), col: selectedCell.col })
                }
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {BRANCHES.map((branch, i) => (
                  <option key={branch} value={i}>
                    [{i}] {branch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="viva-col-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Column Index (j)
              </label>
              <select
                id="viva-col-select"
                value={selectedCell.col}
                onChange={(e) =>
                  onSelectCell({ row: selectedCell.row, col: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {MONTHS.map((month, j) => (
                  <option key={month} value={j}>
                    [{j}] {month}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Element</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {memoryInfo.expression} ({BRANCHES[memoryInfo.row]} · {MONTHS[memoryInfo.col]})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Linear Slot</span>
              <span className="text-slate-900 dark:text-slate-100 tabular-nums">
                #{memoryInfo.linearIndex} of 47 (+{memoryInfo.byteOffset} bytes)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">RAM Address</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {memoryInfo.hexAddress}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              {memoryInfo.formula}
            </div>
          </div>

          {/* Contiguous 48-Slot Row-Major Strip */}
          <div className="mt-4">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
              Contiguous RAM Blocks (4 rows × 12 doubles = 384 bytes)
            </p>
            <div className="grid grid-cols-12 gap-1" aria-label="48 contiguous double slots in RAM">
              {Array.from({ length: 48 }, (_, slotIdx) => {
                const r = Math.floor(slotIdx / COLS);
                const c = slotIdx % COLS;
                const isSelectedSlot = r === memoryInfo.row && c === memoryInfo.col;
                const isSameRow = r === memoryInfo.row;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => onSelectCell({ row: r, col: c })}
                    title={`sales[${r}][${c}] (${BRANCHES[r]} ${MONTHS[c]})`}
                    aria-label={`Select RAM slot ${slotIdx}, sales[${r}][${c}]`}
                    className={`h-5 rounded-[3px] text-[9px] font-mono transition-colors ${
                      isSelectedSlot
                        ? 'bg-indigo-600 text-white font-semibold'
                        : isSameRow
                          ? 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {slotIdx}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Viva Quick-Reference Notes */}
        <section
          aria-label="Viva Notes and Complexity Guide"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Viva Quick-Reference Notes
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Key concepts for C++ practical evaluation &amp; viva voce
          </p>

          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {VIVA_NOTES.map((note, idx) => (
              <article key={note.id} className={idx === 0 ? 'pb-4' : 'py-4 last:pb-0'}>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {idx + 1}. {note.question}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {note.answer}
                </p>
                <p className="mt-2 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                  {note.keyFormula}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
