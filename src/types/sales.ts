export type BranchName = 'Bhopal' | 'Indore' | 'Gwalior' | 'Jabalpur';

export type RoleScope = 'All Branches / Admin' | BranchName;

export type MonthName =
  | 'Jan'
  | 'Feb'
  | 'Mar'
  | 'Apr'
  | 'May'
  | 'Jun'
  | 'Jul'
  | 'Aug'
  | 'Sep'
  | 'Oct'
  | 'Nov'
  | 'Dec';

export type MonthSpan = 6 | 12;

export type SalesMatrix = number[][]; // Strictly 4 rows x 12 columns: double sales[4][12]

export type WorkspaceTab = 'overview' | 'matrix' | 'growth' | 'products' | 'cpp';

export type GrowthPeriodMode = 'monthly' | 'yearly';

export interface MonthlyGrowthPoint {
  monthIndex: number;
  month: MonthName;
  revenue: number;
  previousRevenue: number | null;
  growthRate: number | null; // percentage, e.g. 6.42 for +6.42%
  absoluteChange: number;
}

export interface BranchYearlyRecord {
  branch: BranchName;
  fy2024: number;
  fy2025: number;
  fy2026: number; // live 12-month sum from double sales[4][12]
  yoyGrowth2025: number | null;
  yoyGrowth2026: number | null;
}

export interface YearlyGrowthPoint {
  yearLabel: string;
  totalRevenue: number;
  previousRevenue: number | null;
  growthRate: number | null;
  absoluteChange: number;
}

export interface EmployeeSalesRecord {
  id: string;
  name: string;
  branch: BranchName;
  designation: string;
  monthlyTarget: number;
  actualSales: number;
  dealsClosed: number;
  growthPercent: number;
}

export type ProductCategory =
  | 'Power Systems'
  | 'Solar & Energy'
  | 'Commercial Appliances'
  | 'Smart Metering'
  | 'Lighting';

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unitRate: number;
  previousRate: number | null;
  unitsSold: number;
  lastUpdated: string;
}

export interface NewProductDraft {
  sku: string;
  name: string;
  category: ProductCategory;
  unitRate: string;
  unitsSold: string;
}

export interface ProductValidationResult {
  valid: boolean;
  errors: {
    sku?: string;
    name?: string;
    unitRate?: string;
    unitsSold?: string;
  };
}

export interface EmployeeSession {
  employeeId: string;
  name: string;
  email: string;
  roleScope: RoleScope;
  assignedBranchIndex: number | null; // null = Admin (all branches), 0..3 = specific city row
  isDemo: boolean;
}

export interface CellCoord {
  row: number;
  col: number;
}

export interface RowAnalysisItem {
  branchIndex: number;
  branch: BranchName;
  total: number;
  monthlyAverage: number;
  sharePercent: number;
  peakMonth: MonthName;
  peakValue: number;
  isTopPerformer: boolean;
  rank: number;
}

export interface ColumnAnalysisItem {
  monthIndex: number;
  month: MonthName;
  total: number;
  branchAverage: number;
  isPeakMonth: boolean;
  topBranchInMonth: BranchName;
}

export interface DashboardMetrics {
  grandTotal: number;
  overallMonthlyAverage: number;
  topBranch: RowAnalysisItem | null;
  peakMonth: ColumnAnalysisItem | null;
  hasData: boolean;
  rows: RowAnalysisItem[];
  columns: ColumnAnalysisItem[];
}

export interface MemoryAddressInfo {
  expression: string;
  row: number;
  col: number;
  linearIndex: number;
  byteOffset: number;
  hexAddress: string;
  formula: string;
  sizeofDouble: number;
}

export interface LoginValidationResult {
  valid: boolean;
  errors: {
    employeeId?: string;
    password?: string;
  };
}
