/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { CppVivaExplorer } from './components/CppVivaExplorer';
import { GrowthAndEmployeesView } from './components/GrowthAndEmployeesView';
import { KpiStrip } from './components/KpiStrip';
import { LoginScreen } from './components/LoginScreen';
import { ProductsView } from './components/ProductsView';
import { SalesMatrixTable } from './components/SalesMatrixTable';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import type {
  CellCoord,
  EmployeeSalesRecord,
  EmployeeSession,
  MonthSpan,
  NewProductDraft,
  ProductItem,
  SalesMatrix,
  WorkspaceTab,
} from './types/sales';
import {
  BRANCHES,
  cloneSampleMatrix,
  computeDashboardMetrics,
  createEmployeeSession,
  createEmptyMatrix,
  isValidMatrixShape,
  updateCellValue,
} from './utils/salesMatrix';
import {
  addProductToCatalog,
  cloneInitialEmployees,
  cloneInitialProducts,
  updateEmployeeSales,
  updateProductRate,
} from './utils/growthAndProducts';

const MATRIX_STORAGE_KEY = 'mp_sales_matrix_v1';
const EMPLOYEES_STORAGE_KEY = 'mp_sales_employees_v1';
const PRODUCTS_STORAGE_KEY = 'mp_sales_products_v1';
const SESSION_STORAGE_KEY = 'mp_sales_session_v1';
const THEME_STORAGE_KEY = 'mp_sales_theme_v1';

function loadInitialMatrix(): SalesMatrix {
  try {
    const raw = window.localStorage.getItem(MATRIX_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidMatrixShape(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to realistic INR sample matrix
  }
  return cloneSampleMatrix();
}

function loadInitialEmployees(): EmployeeSalesRecord[] {
  try {
    const raw = window.localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as EmployeeSalesRecord[];
      }
    }
  } catch {
    // Fallback to seed roster
  }
  return cloneInitialEmployees();
}

function loadInitialProducts(): ProductItem[] {
  try {
    const raw = window.localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as ProductItem[];
      }
    }
  } catch {
    // Fallback to seed products
  }
  return cloneInitialProducts();
}

function loadInitialSession(): EmployeeSession | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return createEmployeeSession('EMP-ADMIN-01', 'All Branches / Admin', true);
    }
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as EmployeeSession;
    }
  } catch {
    // Start at login screen
  }
  return null;
}

function loadInitialTheme(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Default light slate corporate theme
  }
  return false;
}

export default function App() {
  const [session, setSession] = useState<EmployeeSession | null>(loadInitialSession);
  const [matrix, setMatrix] = useState<SalesMatrix>(loadInitialMatrix);
  const [employees, setEmployees] = useState<EmployeeSalesRecord[]>(loadInitialEmployees);
  const [products, setProducts] = useState<ProductItem[]>(loadInitialProducts);
  const [activeMonths, setActiveMonths] = useState<MonthSpan>(6);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [selectedCell, setSelectedCell] = useState<CellCoord>({ row: 0, col: 2 });
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MATRIX_STORAGE_KEY, JSON.stringify(matrix));
    } catch {
      // Ignore storage errors
    }
  }, [matrix]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Ignore storage errors
    }
  }, [employees]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage errors
    }
  }, [products]);

  const metrics = useMemo(
    () => computeDashboardMetrics(matrix, activeMonths),
    [matrix, activeMonths]
  );

  const handleLogin = (newSession: EmployeeSession) => {
    setSession(newSession);
    setActiveTab('overview');
    if (newSession.assignedBranchIndex !== null) {
      setSelectedCell({ row: newSession.assignedBranchIndex, col: 2 });
    } else {
      setSelectedCell({ row: 0, col: 2 });
    }
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    setSession(null);
    setMobileMenuOpen(false);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleUpdateCell = (row: number, col: number, value: number) => {
    setMatrix((prev) => updateCellValue(prev, row, col, value));
  };

  const handleLoadSample = () => {
    setMatrix(cloneSampleMatrix());
  };

  const handleResetMatrix = () => {
    setMatrix(createEmptyMatrix());
  };

  const handleUpdateEmployeeSales = (empId: string, newSales: number) => {
    setEmployees((prev) => updateEmployeeSales(prev, empId, newSales));
  };

  const handleAddProduct = (draft: NewProductDraft) => {
    setProducts((prev) => addProductToCatalog(prev, draft));
  };

  const handleUpdateProductRate = (productId: string, newRate: number) => {
    setProducts((prev) => updateProductRate(prev, productId, newRate));
  };

  if (!session) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        session={session}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          session={session}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onLogout={handleLogout}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <KpiStrip metrics={metrics} activeMonths={activeMonths} />

              <SalesMatrixTable
                matrix={matrix}
                metrics={metrics}
                activeMonths={activeMonths}
                onChangeMonths={setActiveMonths}
                session={session}
                selectedCell={selectedCell}
                onSelectCell={setSelectedCell}
                onUpdateCell={handleUpdateCell}
                onLoadSample={handleLoadSample}
                onResetMatrix={handleResetMatrix}
              />

              <AnalyticsCharts
                metrics={metrics}
                activeMonths={activeMonths}
                isDark={isDark}
                onLoadSample={handleLoadSample}
              />
            </>
          )}

          {activeTab === 'matrix' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    2D Matrix Studio · Direct Array Inspector
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Full-width editor displaying every <code className="font-mono text-indigo-600 dark:text-indigo-400">sales[i][j]</code> coordinate across Madhya Pradesh branches.
                    {session.assignedBranchIndex !== null && (
                      <>
                        {' '}
                        Your role restricts editing to{' '}
                        <strong className="font-semibold text-slate-700 dark:text-slate-200">
                          {BRANCHES[session.assignedBranchIndex]}
                        </strong>
                        .
                      </>
                    )}
                  </p>
                </div>
              </div>

              <SalesMatrixTable
                matrix={matrix}
                metrics={metrics}
                activeMonths={activeMonths}
                onChangeMonths={setActiveMonths}
                session={session}
                selectedCell={selectedCell}
                onSelectCell={setSelectedCell}
                onUpdateCell={handleUpdateCell}
                onLoadSample={handleLoadSample}
                onResetMatrix={handleResetMatrix}
                expandedMode
              />

              <KpiStrip metrics={metrics} activeMonths={activeMonths} />
            </>
          )}

          {activeTab === 'growth' && (
            <GrowthAndEmployeesView
              matrix={matrix}
              activeMonths={activeMonths}
              onChangeMonths={setActiveMonths}
              employees={employees}
              onUpdateEmployeeSales={handleUpdateEmployeeSales}
              session={session}
              isDark={isDark}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProductRate={handleUpdateProductRate}
            />
          )}

          {activeTab === 'cpp' && (
            <CppVivaExplorer
              selectedCell={selectedCell}
              onSelectCell={setSelectedCell}
            />
          )}
        </main>
      </div>
    </div>
  );
}
