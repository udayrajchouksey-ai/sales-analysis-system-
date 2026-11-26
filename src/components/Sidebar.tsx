import React from 'react';
import {
  BarChart3,
  Code2,
  Grid2x2,
  Package,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import type { EmployeeSession, WorkspaceTab } from '../types/sales';
import { BRANCHES } from '../utils/salesMatrix';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  session: EmployeeSession;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    id: 'overview',
    label: 'Analytics Dashboard',
    description: 'KPIs, matrix & charts',
    icon: BarChart3,
  },
  {
    id: 'matrix',
    label: '2D Matrix Studio',
    description: 'sales[4][12] & memory',
    icon: Table2,
  },
  {
    id: 'growth',
    label: 'Growth & Employees',
    description: 'MoM/YoY & rep sales',
    icon: TrendingUp,
  },
  {
    id: 'products',
    label: 'Products & Rates',
    description: 'Add SKUs & unit rates',
    icon: Package,
  },
  {
    id: 'cpp',
    label: 'C++ Code & Viva',
    description: 'Source & O(R×C) guide',
    icon: Code2,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  session,
  mobileOpen,
  onCloseMobile,
}) => {
  const accessSummary =
    session.assignedBranchIndex === null
      ? 'All 4 rows unlocked (sales[0..3])'
      : `Row ${session.assignedBranchIndex} editable (${BRANCHES[session.assignedBranchIndex]})`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-64">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Grid2x2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
            MP Sales Matrix
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Main Navigation" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <div className="min-w-0">
                <div className="text-sm leading-tight whitespace-nowrap truncate">{item.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate mt-0.5">
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs space-y-2.5">
        <div>
          <p className="font-mono text-slate-900 dark:text-slate-100 font-medium">
            double sales[4][12]
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">
            48 doubles · 384 bytes RAM
          </p>
        </div>
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800">
          <p className="text-slate-500 dark:text-slate-400">Write Permission</p>
          <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
            {accessSummary}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
