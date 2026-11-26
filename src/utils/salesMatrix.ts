import type {
  BranchName,
  ColumnAnalysisItem,
  DashboardMetrics,
  EmployeeSession,
  LoginValidationResult,
  MemoryAddressInfo,
  MonthName,
  MonthSpan,
  RoleScope,
  RowAnalysisItem,
  SalesMatrix,
} from '../types/sales';

export const ROWS = 4;
export const COLS = 12;
export const SIZEOF_DOUBLE = 8;
export const DEFAULT_BASE_ADDRESS = 0x1000;

export const BRANCHES: readonly BranchName[] = [
  'Bhopal',
  'Indore',
  'Gwalior',
  'Jabalpur',
] as const;

export const MONTHS: readonly MonthName[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const ROLE_SCOPE_OPTIONS: readonly RoleScope[] = [
  'All Branches / Admin',
  'Bhopal',
  'Indore',
  'Gwalior',
  'Jabalpur',
] as const;

/**
 * Realistic Madhya Pradesh regional monthly sales in INR (₹)
 * Modeled strictly as double sales[4][12]
 */
const SAMPLE_SALES_DATA: readonly (readonly number[])[] = [
  // Row 0: Bhopal
  [485000, 512000, 568000, 534000, 590000, 615000, 578000, 602000, 645000, 760000, 725000, 690000],
  // Row 1: Indore
  [620000, 648000, 710000, 685000, 742000, 775000, 730000, 768000, 815000, 940000, 895000, 860000],
  // Row 2: Gwalior
  [340000, 355000, 392000, 378000, 410000, 428000, 398000, 415000, 448000, 525000, 498000, 472000],
  // Row 3: Jabalpur
  [395000, 412000, 458000, 436000, 472000, 495000, 464000, 488000, 520000, 610000, 582000, 550000],
] as const;

export function cloneSampleMatrix(): SalesMatrix {
  return SAMPLE_SALES_DATA.map((row) => [...row]);
}

export function createEmptyMatrix(): SalesMatrix {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 0));
}

export function isValidMatrixShape(matrix: unknown): matrix is SalesMatrix {
  if (!Array.isArray(matrix) || matrix.length !== ROWS) return false;
  return matrix.every(
    (row) =>
      Array.isArray(row) &&
      row.length === COLS &&
      row.every((cell) => typeof cell === 'number' && Number.isFinite(cell) && cell >= 0)
  );
}

export function updateCellValue(
  matrix: SalesMatrix,
  row: number,
  col: number,
  rawValue: number
): SalesMatrix {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
    return matrix;
  }
  const safeValue = Number.isFinite(rawValue) && rawValue >= 0 ? Math.round(rawValue) : 0;
  return matrix.map((r, rIdx) =>
    rIdx === row ? r.map((val, cIdx) => (cIdx === col ? safeValue : val)) : [...r]
  );
}

export function getBranchIndexForScope(scope: RoleScope): number | null {
  if (scope === 'All Branches / Admin') return null;
  const idx = BRANCHES.indexOf(scope);
  return idx >= 0 ? idx : null;
}

export function canEditBranch(session: EmployeeSession, branchIndex: number): boolean {
  if (session.assignedBranchIndex === null) return true;
  return session.assignedBranchIndex === branchIndex;
}

export function computeDashboardMetrics(
  matrix: SalesMatrix,
  activeMonths: MonthSpan
): DashboardMetrics {
  // Row-major traversal for row totals & grand total: O(R * C)
  let grandTotal = 0;
  const rawRowTotals: number[] = [];
  const rowPeakInfo: { month: MonthName; value: number }[] = [];

  for (let i = 0; i < ROWS; i++) {
    let rowSum = 0;
    let peakVal = -1;
    let peakMonthIdx = 0;

    for (let j = 0; j < activeMonths; j++) {
      const val = matrix[i]?.[j] ?? 0;
      rowSum += val;
      if (val > peakVal) {
        peakVal = val;
        peakMonthIdx = j;
      }
    }

    rawRowTotals.push(rowSum);
    rowPeakInfo.push({ month: MONTHS[peakMonthIdx], value: Math.max(0, peakVal) });
    grandTotal += rowSum;
  }

  const hasData = grandTotal > 0;
  const maxRowTotal = Math.max(...rawRowTotals, 0);

  // Determine ranks (1 = highest revenue)
  const sortedIndices = rawRowTotals
    .map((total, idx) => ({ idx, total }))
    .sort((a, b) => b.total - a.total);
  const rankMap = new Map<number, number>();
  sortedIndices.forEach((item, orderIdx) => {
    rankMap.set(item.idx, orderIdx + 1);
  });

  const rows: RowAnalysisItem[] = BRANCHES.map((branch, i) => {
    const total = rawRowTotals[i];
    const isTopPerformer = hasData && total === maxRowTotal && rankMap.get(i) === 1;
    return {
      branchIndex: i,
      branch,
      total,
      monthlyAverage: total / activeMonths,
      sharePercent: hasData ? (total / grandTotal) * 100 : 0,
      peakMonth: rowPeakInfo[i].month,
      peakValue: rowPeakInfo[i].value,
      isTopPerformer,
      rank: rankMap.get(i) ?? i + 1,
    };
  });

  // Column-major traversal for monthly totals: O(C * R)
  const rawColTotals: number[] = [];
  const colTopBranch: BranchName[] = [];

  for (let j = 0; j < activeMonths; j++) {
    let colSum = 0;
    let maxBranchVal = -1;
    let bestBranchIdx = 0;

    for (let i = 0; i < ROWS; i++) {
      const val = matrix[i]?.[j] ?? 0;
      colSum += val;
      if (val > maxBranchVal) {
        maxBranchVal = val;
        bestBranchIdx = i;
      }
    }

    rawColTotals.push(colSum);
    colTopBranch.push(BRANCHES[bestBranchIdx]);
  }

  const maxColTotal = Math.max(...rawColTotals, 0);
  let peakMonthAssigned = false;

  const columns: ColumnAnalysisItem[] = Array.from({ length: activeMonths }, (_, j) => {
    const total = rawColTotals[j];
    const isPeak = hasData && !peakMonthAssigned && total === maxColTotal;
    if (isPeak) peakMonthAssigned = true;

    return {
      monthIndex: j,
      month: MONTHS[j],
      total,
      branchAverage: total / ROWS,
      isPeakMonth: isPeak,
      topBranchInMonth: colTopBranch[j],
    };
  });

  const topBranch = hasData ? rows.find((r) => r.isTopPerformer) ?? null : null;
  const peakMonth = hasData ? columns.find((c) => c.isPeakMonth) ?? null : null;

  return {
    grandTotal,
    overallMonthlyAverage: grandTotal / activeMonths,
    topBranch,
    peakMonth,
    hasData,
    rows,
    columns,
  };
}

/**
 * Computes C++ Row-Major contiguous memory layout for double sales[4][12]:
 * Address(sales[i][j]) = Base + (i * COLS + j) * sizeof(double)
 */
export function computeMemoryAddress(
  row: number,
  col: number,
  baseAddress = DEFAULT_BASE_ADDRESS
): MemoryAddressInfo {
  const safeRow = Math.max(0, Math.min(ROWS - 1, row));
  const safeCol = Math.max(0, Math.min(COLS - 1, col));
  const linearIndex = safeRow * COLS + safeCol;
  const byteOffset = linearIndex * SIZEOF_DOUBLE;
  const hexAddress = `0x${(baseAddress + byteOffset).toString(16).toUpperCase()}`;

  return {
    expression: `sales[${safeRow}][${safeCol}]`,
    row: safeRow,
    col: safeCol,
    linearIndex,
    byteOffset,
    hexAddress,
    formula: `0x${baseAddress.toString(16).toUpperCase()} + (${safeRow} × ${COLS} + ${safeCol}) × ${SIZEOF_DOUBLE}`,
    sizeofDouble: SIZEOF_DOUBLE,
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatINRCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10000000) {
    return `₹${(safe / 10000000).toFixed(2)}Cr`;
  }
  if (safe >= 100000) {
    return `₹${(safe / 100000).toFixed(2)}L`;
  }
  if (safe >= 1000) {
    return `₹${(safe / 1000).toFixed(0)}K`;
  }
  return `₹${Math.round(safe)}`;
}

export function validateLoginForm(
  employeeId: string,
  password: string
): LoginValidationResult {
  const errors: LoginValidationResult['errors'] = {};
  const trimmedId = employeeId.trim();
  const trimmedPwd = password.trim();

  if (!trimmedId) {
    errors.employeeId = 'Enter your Employee ID or corporate email.';
  } else if (trimmedId.length < 3) {
    errors.employeeId = 'Employee ID or email must be at least 3 characters.';
  }

  if (!trimmedPwd) {
    errors.password = 'Enter your password to continue.';
  } else if (trimmedPwd.length < 4) {
    errors.password = 'Password must be at least 4 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function deriveEmployeeName(employeeIdOrEmail: string, scope: RoleScope): string {
  const cleaned = employeeIdOrEmail.trim();
  if (cleaned.includes('@')) {
    const localPart = cleaned.split('@')[0];
    const words = localPart
      .replace(/[._-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length > 0) {
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
  }
  if (/^[A-Za-z]+\s+[A-Za-z]+/.test(cleaned)) {
    return cleaned;
  }
  if (scope === 'All Branches / Admin') {
    return `Admin (${cleaned.toUpperCase()})`;
  }
  return `${scope} Manager (${cleaned.toUpperCase()})`;
}

export function createEmployeeSession(
  employeeIdOrEmail: string,
  roleScope: RoleScope,
  isDemo = false
): EmployeeSession {
  const trimmed = employeeIdOrEmail.trim();
  const isEmail = trimmed.includes('@');
  const assignedBranchIndex = getBranchIndexForScope(roleScope);

  return {
    employeeId: isEmail ? trimmed.split('@')[0].toUpperCase() : trimmed.toUpperCase(),
    name: isDemo ? 'Aarav Deshmukh' : deriveEmployeeName(trimmed, roleScope),
    email: isEmail ? trimmed.toLowerCase() : `${trimmed.toLowerCase().replace(/\s+/g, '')}@mpsales.in`,
    roleScope,
    assignedBranchIndex,
    isDemo,
  };
}
