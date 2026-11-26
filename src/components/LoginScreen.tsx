import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Grid2x2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Zap,
} from 'lucide-react';
import type { EmployeeSession, RoleScope } from '../types/sales';
import {
  BRANCHES,
  ROLE_SCOPE_OPTIONS,
  createEmployeeSession,
  validateLoginForm,
} from '../utils/salesMatrix';

interface LoginScreenProps {
  onLogin: (session: EmployeeSession) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  isDark,
  onToggleTheme,
}) => {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [roleScope, setRoleScope] = useState<RoleScope>('All Branches / Admin');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ employeeId?: string; password?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateLoginForm(employeeId, password);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onLogin(createEmployeeSession(employeeId, roleScope, false));
  };

  const handleDemoQuickLogin = () => {
    setErrors({});
    onLogin(createEmployeeSession('EMP-ADMIN-01', 'All Branches / Admin', true));
  };

  const scopeDescription =
    roleScope === 'All Branches / Admin'
      ? 'Full write access across all 4 Madhya Pradesh branch rows (sales[0] to sales[3]).'
      : `Row-level write access restricted strictly to ${roleScope} (sales[${BRANCHES.indexOf(roleScope)}][0..11]).`;

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Left Split: Editorial Architectural Overview of the 2D Array Model */}
      <aside className="relative lg:col-span-6 xl:col-span-7 bg-slate-900 text-slate-100 p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Subtle geometric architectural grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <Grid2x2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap">
              MP Sales Matrix
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            C++ 2D Array Micro-Project
          </span>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-indigo-300 mb-3">
            Madhya Pradesh Regional Analytics · Row &amp; Column Traversal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.65rem] font-bold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
            Sales Analysis System using 2D Arrays in C++
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Inspect and edit a live <code className="font-mono text-indigo-300">double sales[4][12]</code>{' '}
            matrix across Bhopal, Indore, Gwalior, and Jabalpur. Visualize row-major branch performance,
            column-wise seasonal trends, and contiguous RAM indexing in real time.
          </p>

          {/* Compact Schematic Matrix Preview */}
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-3 border-b border-slate-800">
              <span>double sales[4][12]</span>
              <span>4 Branches · 12 Months · 384 Bytes</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2 text-xs font-mono">
              <div className="text-slate-500 py-1.5">Row</div>
              <div className="text-slate-400 py-1.5 text-right">Jan [0]</div>
              <div className="text-slate-400 py-1.5 text-right">Feb [1]</div>
              <div className="text-indigo-300 py-1.5 text-right font-medium">Mar [2]</div>
              <div className="text-slate-400 py-1.5 text-right">... [11]</div>

              {BRANCHES.map((city, idx) => (
                <React.Fragment key={city}>
                  <div className="text-slate-200 py-1.5 truncate">
                    [{idx}] {city}
                  </div>
                  <div className="text-slate-400 py-1.5 text-right tabular-nums">
                    sales[{idx}][0]
                  </div>
                  <div className="text-slate-400 py-1.5 text-right tabular-nums">
                    sales[{idx}][1]
                  </div>
                  <div
                    className={`py-1.5 px-1.5 rounded text-right tabular-nums ${
                      idx === 0
                        ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/40'
                        : 'text-slate-400'
                    }`}
                  >
                    sales[{idx}][2]
                  </div>
                  <div className="text-slate-500 py-1.5 text-right tabular-nums">
                    sales[{idx}][11]
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-6 pt-6 border-t border-slate-800 text-xs">
          <div>
            <p className="font-mono text-emerald-400 font-medium">O(R × C)</p>
            <p className="text-slate-400 mt-1">Row &amp; column loops</p>
          </div>
          <div>
            <p className="font-mono text-indigo-300 font-medium">O(1) Lookup</p>
            <p className="text-slate-400 mt-1">Direct index addressing</p>
          </div>
          <div>
            <p className="font-mono text-slate-200 font-medium">Role Scoped</p>
            <p className="text-slate-400 mt-1">Admin &amp; 4 city tiers</p>
          </div>
        </div>
      </aside>

      {/* Right Split: Employee Sign-In Form */}
      <main className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-white dark:bg-slate-950">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Employee Sign In
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Sign in with your branch credentials to access and update the regional sales matrix.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="employee-id"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Employee ID or Email
              </label>
              <div className="relative">
                <UserCheck
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="employee-id"
                  name="employeeId"
                  type="text"
                  autoComplete="username"
                  value={employeeId}
                  onChange={(e) => {
                    setEmployeeId(e.target.value);
                    if (errors.employeeId) setErrors((prev) => ({ ...prev, employeeId: undefined }));
                  }}
                  placeholder="e.g. EMP-204 or priya.sharma@mpsales.in"
                  aria-invalid={Boolean(errors.employeeId)}
                  aria-describedby={errors.employeeId ? 'employee-id-error' : undefined}
                  className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-colors ${
                    errors.employeeId
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                  }`}
                />
              </div>
              {errors.employeeId && (
                <p id="employee-id-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.employeeId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="employee-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="employee-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder="Enter password (min. 4 chars)"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-colors ${
                    errors.password
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="branch-scope"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Assigned Branch / Role
              </label>
              <div className="relative">
                <Building2
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="branch-scope"
                  name="branchScope"
                  value={roleScope}
                  onChange={(e) => setRoleScope(e.target.value as RoleScope)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
                >
                  {ROLE_SCOPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{scopeDescription}</span>
              </p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 whitespace-nowrap"
            >
              <span>Sign In to Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white dark:bg-slate-950 px-3 text-slate-500 dark:text-slate-400">
                Faculty &amp; Evaluator Access
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDemoQuickLogin}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 whitespace-nowrap"
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>Demo Quick-Login (All Branches / Admin)</span>
          </button>
        </div>

        <footer className="text-xs text-slate-500 dark:text-slate-400 text-center lg:text-left">
          College Micro-Project · Data Structures &amp; C++ 2D Array Matrix Analytics
        </footer>
      </main>
    </div>
  );
};
