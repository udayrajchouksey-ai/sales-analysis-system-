export const CPP_SOURCE_CODE = `#include <iostream>
#include <iomanip>
#include <string>

using namespace std;

const int BRANCHES = 4;
const int MONTHS   = 12;

int main() {
    string branchNames[BRANCHES] = {"Bhopal", "Indore", "Gwalior", "Jabalpur"};
    string monthNames[MONTHS]    = {
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    };

    // 2D Array Declaration: 4 Rows (Cities) x 12 Columns (Months)
    // Stored contiguously in Row-Major order: 4 * 12 * 8 = 384 bytes
    double sales[BRANCHES][MONTHS] = {
        // Row 0: Bhopal (Jan-Jun, Jul-Dec)
        {485000, 512000, 568000, 534000, 590000, 615000,
         578000, 602000, 645000, 760000, 725000, 690000},
        // Row 1: Indore (Jan-Jun, Jul-Dec)
        {620000, 648000, 710000, 685000, 742000, 775000,
         730000, 768000, 815000, 940000, 895000, 860000},
        // Row 2: Gwalior (Jan-Jun, Jul-Dec)
        {340000, 355000, 392000, 378000, 410000, 428000,
         398000, 415000, 448000, 525000, 498000, 472000},
        // Row 3: Jabalpur (Jan-Jun, Jul-Dec)
        {395000, 412000, 458000, 436000, 472000, 495000,
         464000, 488000, 520000, 610000, 582000, 550000}
    };

    int activeMonths = 6; // Toggle between 6 (H1) or 12 (Full Year)
    double grandTotal = 0.0;

    // 1. ROW-MAJOR TRAVERSAL: Branch-Wise Analysis — Time Complexity O(R * C)
    cout << fixed << setprecision(2);
    cout << "=== Row-Wise Branch Performance (INR) ===\\n";
    int topBranchIndex = 0;
    double maxBranchRevenue = -1.0;

    for (int i = 0; i < BRANCHES; i++) {
        double rowSum = 0.0;
        for (int j = 0; j < activeMonths; j++) {
            rowSum += sales[i][j]; // Contiguous cache-friendly access
        }
        double monthlyAvg = rowSum / activeMonths;
        grandTotal += rowSum;

        if (rowSum > maxBranchRevenue) {
            maxBranchRevenue = rowSum;
            topBranchIndex = i;
        }

        cout << left << setw(10) << branchNames[i]
             << " | Total: INR " << setw(12) << rowSum
             << " | Monthly Avg: INR " << monthlyAvg << "\\n";
    }

    // 2. COLUMN-MAJOR TRAVERSAL: Monthly Trend Analysis — Time Complexity O(C * R)
    cout << "\\n=== Column-Wise Monthly Totals (INR) ===\\n";
    int peakMonthIndex = 0;
    double maxMonthRevenue = -1.0;

    for (int j = 0; j < activeMonths; j++) {
        double colSum = 0.0;
        for (int i = 0; i < BRANCHES; i++) {
            colSum += sales[i][j]; // Stride of MONTHS * sizeof(double) bytes
        }

        if (colSum > maxMonthRevenue) {
            maxMonthRevenue = colSum;
            peakMonthIndex = j;
        }

        cout << left << setw(5) << monthNames[j]
             << " | Combined MP Sales: INR " << colSum << "\\n";
    }

    // 3. GRAND TOTAL SUMMARY
    cout << "\\n=== Madhya Pradesh Executive Summary ===\\n";
    cout << "Grand Total Revenue : INR " << grandTotal << "\\n";
    cout << "Monthly MP Average  : INR " << (grandTotal / activeMonths) << "\\n";
    cout << "Top-Performing City : " << branchNames[topBranchIndex] << "\\n";
    cout << "Peak Sales Month    : " << monthNames[peakMonthIndex] << "\\n";

    return 0;
}`;

export type CppTokenType =
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'preprocessor'
  | 'identifier'
  | 'plain';

export interface CppToken {
  type: CppTokenType;
  value: string;
}

const KEYWORDS = new Set([
  'using',
  'namespace',
  'const',
  'for',
  'if',
  'else',
  'return',
  'std',
  'cout',
  'cin',
  'endl',
  'fixed',
  'setprecision',
  'setw',
  'left',
]);

const TYPES = new Set(['int', 'double', 'float', 'string', 'void', 'bool', 'char']);

/**
 * Lightweight safe C++ line tokenizer for syntax highlighting without dangerouslySetInnerHTML
 */
export function tokenizeCppLine(line: string): CppToken[] {
  const tokens: CppToken[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // Preprocessor directive
    if (i === 0 && line.trimStart().startsWith('#')) {
      tokens.push({ type: 'preprocessor', value: line });
      break;
    }

    // String literal
    if (line[i] === '"') {
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === '\\' && end + 1 < line.length) {
          end += 2;
          continue;
        }
        if (line[end] === '"') {
          end++;
          break;
        }
        end++;
      }
      tokens.push({ type: 'string', value: line.slice(i, end) });
      i = end;
      continue;
    }

    // Number literal
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let end = i + 1;
      while (end < line.length && /[0-9.]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'number', value: line.slice(i, end) });
      i = end;
      continue;
    }

    // Word / identifier
    if (/[A-Za-z_]/.test(line[i])) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
        end++;
      }
      const word = line.slice(i, end);
      if (TYPES.has(word)) {
        tokens.push({ type: 'type', value: word });
      } else if (KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', value: word });
      } else {
        tokens.push({ type: 'identifier', value: word });
      }
      i = end;
      continue;
    }

    // Plain punctuation or whitespace
    let end = i + 1;
    while (
      end < line.length &&
      !/[A-Za-z0-9_"]/.test(line[end]) &&
      !(line[end] === '/' && line[end + 1] === '/')
    ) {
      end++;
    }
    tokens.push({ type: 'plain', value: line.slice(i, end) });
    i = end;
  }

  return tokens;
}

export interface VivaNote {
  id: string;
  question: string;
  answer: string;
  keyFormula: string;
}

export const VIVA_NOTES: readonly VivaNote[] = [
  {
    id: 'time-complexity',
    question: 'What is the time complexity of row-wise and column-wise aggregation?',
    answer:
      'Both traversals visit every active cell exactly once using nested for loops. With R = 4 branches and C = 6 or 12 months, total operations scale linearly with matrix elements.',
    keyFormula: 'Time: O(R × C)   |   Space: O(R × C)',
  },
  {
    id: 'memory-layout',
    question: 'How does C++ store double sales[4][12] in RAM?',
    answer:
      'C++ uses contiguous Row-Major Order. Row 0 (Bhopal, 12 doubles) occupies the first 96 bytes, immediately followed by Row 1 (Indore), Row 2 (Gwalior), and Row 3 (Jabalpur) for 384 bytes total.',
    keyFormula: 'Addr(sales[i][j]) = Base + (i × 12 + j) × sizeof(double)',
  },
  {
    id: 'cache-locality',
    question: 'Why is Row-Major traversal faster than Column-Major in C++?',
    answer:
      'Row-major loops (outer i, inner j) read adjacent memory addresses sequentially, maximizing CPU L1/L2 cache line hits. Column-major loops jump 96 bytes (12 × 8B) per iteration.',
    keyFormula: 'Row stride: +8 bytes  vs  Column stride: +96 bytes',
  },
  {
    id: 'random-access',
    question: 'Why is updating or querying a specific cell sales[i][j] instant?',
    answer:
      'Because the base address and fixed row width (12 columns) are known at compile time, the CPU computes the exact memory pointer with one multiplication and addition in constant time.',
    keyFormula: 'Direct Cell Lookup / Update: O(1)',
  },
] as const;
