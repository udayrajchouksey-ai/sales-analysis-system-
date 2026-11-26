import type {
  BranchName,
  BranchYearlyRecord,
  EmployeeSalesRecord,
  MonthSpan,
  MonthlyGrowthPoint,
  NewProductDraft,
  ProductCategory,
  ProductItem,
  ProductValidationResult,
  SalesMatrix,
  YearlyGrowthPoint,
} from '../types/sales';
import { BRANCHES, COLS, MONTHS, ROWS } from './salesMatrix';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  'Power Systems',
  'Solar & Energy',
  'Commercial Appliances',
  'Smart Metering',
  'Lighting',
] as const;

/**
 * Historical annual baseline revenue (INR) per branch for FY 2023–24 & FY 2024–25.
 * FY 2025–26 is computed live from the 12-month sum of double sales[4][12].
 */
export const HISTORICAL_YEARLY_BASELINES: Record<
  BranchName,
  { fy2024: number; fy2025: number }
> = {
  Bhopal: { fy2024: 5820000, fy2025: 6540000 },
  Indore: { fy2024: 7450000, fy2025: 8320000 },
  Gwalior: { fy2024: 4120000, fy2025: 4610000 },
  Jabalpur: { fy2024: 4780000, fy2025: 5340000 },
};

export const INITIAL_EMPLOYEES: readonly EmployeeSalesRecord[] = [
  {
    id: 'EMP-101',
    name: 'Priya Sharma',
    branch: 'Bhopal',
    designation: 'Senior Territory Executive',
    monthlyTarget: 340000,
    actualSales: 382000,
    dealsClosed: 28,
    growthPercent: 11.4,
  },
  {
    id: 'EMP-102',
    name: 'Rohan Tiwari',
    branch: 'Bhopal',
    designation: 'Channel Sales Associate',
    monthlyTarget: 260000,
    actualSales: 233000,
    dealsClosed: 19,
    growthPercent: 4.8,
  },
  {
    id: 'EMP-201',
    name: 'Ananya Verma',
    branch: 'Indore',
    designation: 'Regional Account Lead',
    monthlyTarget: 420000,
    actualSales: 486000,
    dealsClosed: 36,
    growthPercent: 14.9,
  },
  {
    id: 'EMP-202',
    name: 'Siddharth Joshi',
    branch: 'Indore',
    designation: 'Enterprise Sales Executive',
    monthlyTarget: 350000,
    actualSales: 374000,
    dealsClosed: 27,
    growthPercent: 8.6,
  },
  {
    id: 'EMP-301',
    name: 'Vikram Tomar',
    branch: 'Gwalior',
    designation: 'Territory Sales Manager',
    monthlyTarget: 250000,
    actualSales: 268000,
    dealsClosed: 22,
    growthPercent: 7.2,
  },
  {
    id: 'EMP-302',
    name: 'Neha Kushwah',
    branch: 'Gwalior',
    designation: 'Field Sales Representative',
    monthlyTarget: 200000,
    actualSales: 184000,
    dealsClosed: 15,
    growthPercent: -2.4,
  },
  {
    id: 'EMP-401',
    name: 'Devendra Patel',
    branch: 'Jabalpur',
    designation: 'Senior Sales Officer',
    monthlyTarget: 290000,
    actualSales: 318000,
    dealsClosed: 25,
    growthPercent: 9.7,
  },
  {
    id: 'EMP-402',
    name: 'Kavita Dubey',
    branch: 'Jabalpur',
    designation: 'Distribution Sales Rep',
    monthlyTarget: 230000,
    actualSales: 224000,
    dealsClosed: 18,
    growthPercent: 3.1,
  },
] as const;

export const INITIAL_PRODUCTS: readonly ProductItem[] = [
  {
    id: 'prd-1',
    sku: 'MP-PWR-5K',
    name: 'Industrial Inverter 5kVA',
    category: 'Power Systems',
    unitRate: 42500,
    previousRate: 40000,
    unitsSold: 142,
    lastUpdated: 'Nov 2026',
  },
  {
    id: 'prd-2',
    sku: 'MP-SOL-540',
    name: 'Mono-PERC Solar Panel 540W',
    category: 'Solar & Energy',
    unitRate: 15800,
    previousRate: 16500,
    unitsSold: 385,
    lastUpdated: 'Nov 2026',
  },
  {
    id: 'prd-3',
    sku: 'MP-WTR-100',
    name: 'Commercial RO Purifier 100 LPH',
    category: 'Commercial Appliances',
    unitRate: 28900,
    previousRate: 27500,
    unitsSold: 118,
    lastUpdated: 'Oct 2026',
  },
  {
    id: 'prd-4',
    sku: 'MP-MTR-3P',
    name: 'Smart Energy Meter 3-Phase',
    category: 'Smart Metering',
    unitRate: 6450,
    previousRate: null,
    unitsSold: 620,
    lastUpdated: 'Oct 2026',
  },
  {
    id: 'prd-5',
    sku: 'MP-LED-120',
    name: 'LED Streetlight Array 120W',
    category: 'Lighting',
    unitRate: 4850,
    previousRate: 4600,
    unitsSold: 540,
    lastUpdated: 'Sep 2026',
  },
  {
    id: 'prd-6',
    sku: 'MP-BAT-100',
    name: 'Lithium Backup Pack 100Ah',
    category: 'Power Systems',
    unitRate: 34200,
    previousRate: 32900,
    unitsSold: 165,
    lastUpdated: 'Nov 2026',
  },
] as const;

export function cloneInitialEmployees(): EmployeeSalesRecord[] {
  return INITIAL_EMPLOYEES.map((emp) => ({ ...emp }));
}

export function cloneInitialProducts(): ProductItem[] {
  return INITIAL_PRODUCTS.map((prd) => ({ ...prd }));
}

export function computeGrowthPercent(current: number, previous: number): number | null {
  if (!Number.isFinite(previous) || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/**
 * Computes Month-over-Month (MoM) growth directly from double sales[4][12]
 */
export function computeMonthlyGrowth(
  matrix: SalesMatrix,
  activeMonths: MonthSpan
): {
  points: MonthlyGrowthPoint[];
  latestGrowth: number | null;
  averageGrowth: number | null;
  bestGrowthMonth: MonthlyGrowthPoint | null;
  worstGrowthMonth: MonthlyGrowthPoint | null;
} {
  const colSums: number[] = [];
  for (let j = 0; j < activeMonths; j++) {
    let sum = 0;
    for (let i = 0; i < ROWS; i++) {
      sum += matrix[i]?.[j] ?? 0;
    }
    colSums.push(sum);
  }

  const points: MonthlyGrowthPoint[] = colSums.map((revenue, j) => {
    const previousRevenue = j === 0 ? null : colSums[j - 1];
    const growthRate =
      previousRevenue === null ? null : computeGrowthPercent(revenue, previousRevenue);
    const absoluteChange = previousRevenue === null ? 0 : revenue - previousRevenue;

    return {
      monthIndex: j,
      month: MONTHS[j],
      revenue,
      previousRevenue,
      growthRate,
      absoluteChange,
    };
  });

  const validRates = points.filter((p) => p.growthRate !== null);
  const latestGrowth =
    validRates.length > 0 ? validRates[validRates.length - 1].growthRate : null;
  const averageGrowth =
    validRates.length > 0
      ? validRates.reduce((acc, p) => acc + (p.growthRate ?? 0), 0) / validRates.length
      : null;

  let bestGrowthMonth: MonthlyGrowthPoint | null = null;
  let worstGrowthMonth: MonthlyGrowthPoint | null = null;

  for (const pt of validRates) {
    if (!bestGrowthMonth || (pt.growthRate ?? -Infinity) > (bestGrowthMonth.growthRate ?? -Infinity)) {
      bestGrowthMonth = pt;
    }
    if (!worstGrowthMonth || (pt.growthRate ?? Infinity) < (worstGrowthMonth.growthRate ?? Infinity)) {
      worstGrowthMonth = pt;
    }
  }

  return {
    points,
    latestGrowth,
    averageGrowth,
    bestGrowthMonth,
    worstGrowthMonth,
  };
}

/**
 * Computes Year-over-Year (YoY) growth combining historical baselines with live 12-month sales[4][12] totals
 */
export function computeYearlyGrowth(matrix: SalesMatrix): {
  yearlyPoints: YearlyGrowthPoint[];
  branchRecords: BranchYearlyRecord[];
  latestYoYGrowth: number | null;
  twoYearCagr: number | null;
  fastestGrowingBranch: BranchYearlyRecord | null;
} {
  const branchRecords: BranchYearlyRecord[] = BRANCHES.map((branch, rowIdx) => {
    let fy2026 = 0;
    for (let j = 0; j < COLS; j++) {
      fy2026 += matrix[rowIdx]?.[j] ?? 0;
    }
    const base = HISTORICAL_YEARLY_BASELINES[branch];
    return {
      branch,
      fy2024: base.fy2024,
      fy2025: base.fy2025,
      fy2026,
      yoyGrowth2025: computeGrowthPercent(base.fy2025, base.fy2024),
      yoyGrowth2026: computeGrowthPercent(fy2026, base.fy2025),
    };
  });

  const total2024 = branchRecords.reduce((s, r) => s + r.fy2024, 0);
  const total2025 = branchRecords.reduce((s, r) => s + r.fy2025, 0);
  const total2026 = branchRecords.reduce((s, r) => s + r.fy2026, 0);

  const yearlyPoints: YearlyGrowthPoint[] = [
    {
      yearLabel: 'FY 2023–24',
      totalRevenue: total2024,
      previousRevenue: null,
      growthRate: null,
      absoluteChange: 0,
    },
    {
      yearLabel: 'FY 2024–25',
      totalRevenue: total2025,
      previousRevenue: total2024,
      growthRate: computeGrowthPercent(total2025, total2024),
      absoluteChange: total2025 - total2024,
    },
    {
      yearLabel: 'FY 2025–26 (Live)',
      totalRevenue: total2026,
      previousRevenue: total2025,
      growthRate: computeGrowthPercent(total2026, total2025),
      absoluteChange: total2026 - total2025,
    },
  ];

  const latestYoYGrowth = yearlyPoints[2].growthRate;
  const twoYearCagr =
    total2024 > 0 && total2026 > 0
      ? (Math.pow(total2026 / total2024, 1 / 2) - 1) * 100
      : null;

  let fastestGrowingBranch: BranchYearlyRecord | null = null;
  for (const record of branchRecords) {
    if (record.yoyGrowth2026 === null) continue;
    if (
      !fastestGrowingBranch ||
      record.yoyGrowth2026 > (fastestGrowingBranch.yoyGrowth2026 ?? -Infinity)
    ) {
      fastestGrowingBranch = record;
    }
  }

  return {
    yearlyPoints,
    branchRecords,
    latestYoYGrowth,
    twoYearCagr,
    fastestGrowingBranch,
  };
}

export type EmployeeSortKey = 'sales' | 'achievement' | 'growth';

export function filterAndSortEmployees(
  employees: readonly EmployeeSalesRecord[],
  branchFilter: 'All' | BranchName,
  searchQuery: string,
  sortBy: EmployeeSortKey
): EmployeeSalesRecord[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered = employees.filter((emp) => {
    if (branchFilter !== 'All' && emp.branch !== branchFilter) return false;
    if (!q) return true;
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.id.toLowerCase().includes(q) ||
      emp.branch.toLowerCase().includes(q) ||
      emp.designation.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'achievement') {
      const achA = a.monthlyTarget > 0 ? a.actualSales / a.monthlyTarget : 0;
      const achB = b.monthlyTarget > 0 ? b.actualSales / b.monthlyTarget : 0;
      return achB - achA;
    }
    if (sortBy === 'growth') {
      return b.growthPercent - a.growthPercent;
    }
    return b.actualSales - a.actualSales;
  });
}

export function updateEmployeeSales(
  employees: readonly EmployeeSalesRecord[],
  empId: string,
  newActualSales: number
): EmployeeSalesRecord[] {
  const safeSales = Number.isFinite(newActualSales) && newActualSales >= 0 ? Math.round(newActualSales) : 0;
  return employees.map((emp) => {
    if (emp.id !== empId) return emp;
    const prevSales = emp.actualSales;
    const deltaPct = prevSales > 0 ? Number((((safeSales - prevSales) / prevSales) * 100).toFixed(1)) : emp.growthPercent;
    return {
      ...emp,
      actualSales: safeSales,
      growthPercent: safeSales === prevSales ? emp.growthPercent : deltaPct,
    };
  });
}

export function validateNewProduct(
  draft: NewProductDraft,
  existingProducts: readonly ProductItem[]
): ProductValidationResult {
  const errors: ProductValidationResult['errors'] = {};
  const sku = draft.sku.trim().toUpperCase();
  const name = draft.name.trim();
  const rate = Number(draft.unitRate);
  const units = Number(draft.unitsSold);

  if (!sku) {
    errors.sku = 'Enter a product SKU code (e.g. MP-INV-2K).';
  } else if (sku.length < 3) {
    errors.sku = 'SKU must be at least 3 characters.';
  } else if (existingProducts.some((p) => p.sku.toUpperCase() === sku)) {
    errors.sku = `SKU "${sku}" already exists in the catalog.`;
  }

  if (!name) {
    errors.name = 'Enter a product name.';
  } else if (name.length < 3) {
    errors.name = 'Product name must be at least 3 characters.';
  }

  if (draft.unitRate.trim() === '' || !Number.isFinite(rate) || rate <= 0) {
    errors.unitRate = 'Enter a valid unit rate greater than ₹0.';
  }

  if (draft.unitsSold.trim() === '' || !Number.isFinite(units) || units < 0 || !Number.isInteger(units)) {
    errors.unitsSold = 'Enter whole units sold (0 or greater).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function addProductToCatalog(
  products: readonly ProductItem[],
  draft: NewProductDraft
): ProductItem[] {
  const newItem: ProductItem = {
    id: `prd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    sku: draft.sku.trim().toUpperCase(),
    name: draft.name.trim(),
    category: draft.category,
    unitRate: Math.round(Number(draft.unitRate)),
    previousRate: null,
    unitsSold: Math.round(Number(draft.unitsSold)),
    lastUpdated: 'Nov 2026',
  };
  return [newItem, ...products];
}

export function updateProductRate(
  products: readonly ProductItem[],
  productId: string,
  newRate: number
): ProductItem[] {
  if (!Number.isFinite(newRate) || newRate <= 0) return [...products];
  const rounded = Math.round(newRate);
  return products.map((item) => {
    if (item.id !== productId) return item;
    if (item.unitRate === rounded) return item;
    return {
      ...item,
      previousRate: item.unitRate,
      unitRate: rounded,
      lastUpdated: 'Nov 2026',
    };
  });
}

export function computeCatalogSummary(products: readonly ProductItem[]): {
  totalProducts: number;
  totalUnitsSold: number;
  totalCatalogRevenue: number;
  averageUnitRate: number;
  highestValueProduct: ProductItem | null;
} {
  const totalProducts = products.length;
  const totalUnitsSold = products.reduce((acc, p) => acc + p.unitsSold, 0);
  const totalCatalogRevenue = products.reduce((acc, p) => acc + p.unitRate * p.unitsSold, 0);
  const averageUnitRate =
    totalProducts > 0
      ? products.reduce((acc, p) => acc + p.unitRate, 0) / totalProducts
      : 0;

  let highestValueProduct: ProductItem | null = null;
  for (const p of products) {
    if (
      !highestValueProduct ||
      p.unitRate * p.unitsSold > highestValueProduct.unitRate * highestValueProduct.unitsSold
    ) {
      highestValueProduct = p;
    }
  }

  return {
    totalProducts,
    totalUnitsSold,
    totalCatalogRevenue,
    averageUnitRate,
    highestValueProduct,
  };
}

export function formatSignedPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}
