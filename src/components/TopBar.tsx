import React from 'react';
import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import type { EmployeeSession, WorkspaceTab } from '../types/sales';

interface TopBarProps {
  activeTab: WorkspaceTab;
  session: EmployeeSession;
  isDark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: 'Analytics Dashboard',
  matrix: '2D Matrix Studio',
  growth: 'Growth Rate & Employee Sales',
  products: 'Products & Rate Management',
  cpp: 'C++ Code & Viva Explorer',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  session,
  isDark,
  onToggleTheme,
  onLogout,
  onOpenMobileMenu,
}) => {
  const isAdmin = session.assignedBranchIndex === null;

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      {/* Left: Mobile hamburger + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
            MP Regional Sales
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      {/* Right: Employee Name, Assigned Branch Badge, Theme Toggle, Logout */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        <div className="flex items-center gap-2.5 text-right">
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {session.name}
            </p>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {session.employeeId}
            </p>
          </div>
          <span
            data-testid="assigned-branch-badge"
            className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${
              isAdmin
                ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
            }`}
          >
            {isAdmin ? 'Admin · All Branches' : `Branch · ${session.roleScope}`}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};
