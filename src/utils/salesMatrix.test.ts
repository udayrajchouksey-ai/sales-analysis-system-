import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRANCHES,
  COLS,
  ROWS,
  canEditBranch,
  cloneSampleMatrix,
  computeDashboardMetrics,
  computeMemoryAddress,
  createEmployeeSession,
  createEmptyMatrix,
  formatINR,
  formatINRCompact,
  isValidMatrixShape,
  updateCellValue,
  validateLoginForm,
} from './salesMatrix';

test('sample matrix has strict 4x12 C++ double sales[4][12] dimensions', () => {
  const matrix = cloneSampleMatrix();
  assert.equal(matrix.length, ROWS);
  assert.equal(ROWS, 4);
  assert.equal(COLS, 12);
  assert.equal(isValidMatrixShape(matrix), true);
  for (const row of matrix) {
    assert.equal(row.length, 12);
  }
});

test('row-wise, column-wise, and grand total aggregation match in 6-month mode', () => {
  const matrix = cloneSampleMatrix();
  const metrics = computeDashboardMetrics(matrix, 6);

  // Verify row sums equal grand total
  const sumOfRowTotals = metrics.rows.reduce((acc, r) => acc + r.total, 0);
  const sumOfColTotals = metrics.columns.reduce((acc, c) => acc + c.total, 0);

  assert.equal(metrics.grandTotal, sumOfRowTotals);
  assert.equal(metrics.grandTotal, sumOfColTotals);
  assert.equal(metrics.columns.length, 6);

  // Bhopal 6-month total: 485000+512000+568000+534000+590000+615000 = 3304000
  assert.equal(metrics.rows[0].branch, 'Bhopal');
  assert.equal(metrics.rows[0].total, 3304000);
  assert.equal(Math.round(metrics.rows[0].monthlyAverage), Math.round(3304000 / 6));

  // Indore is top performer in sample data
  assert.equal(metrics.topBranch?.branch, 'Indore');
  assert.equal(metrics.peakMonth?.month, 'Jun');
});

test('12-month expansion recalculates grand total and October festive peak', () => {
  const matrix = cloneSampleMatrix();
  const metrics6 = computeDashboardMetrics(matrix, 6);
  const metrics12 = computeDashboardMetrics(matrix, 12);

  assert.equal(metrics12.columns.length, 12);
  assert.ok(metrics12.grandTotal > metrics6.grandTotal);
  assert.equal(metrics12.peakMonth?.month, 'Oct');
  assert.equal(metrics12.topBranch?.branch, 'Indore');
});

test('inline updateCellValue immutably updates sales[r][c] and shifts top branch when exceeded', () => {
  const original = cloneSampleMatrix();
  const updated = updateCellValue(original, 0, 2, 5000000); // sales[0][2] Bhopal - Mar

  // Original remains unchanged
  assert.equal(original[0][2], 568000);
  assert.equal(updated[0][2], 5000000);

  const metrics = computeDashboardMetrics(updated, 6);
  assert.equal(metrics.topBranch?.branch, 'Bhopal');
  assert.equal(metrics.peakMonth?.month, 'Mar');
});

test('reset matrix produces clean zero state without NaN', () => {
  const empty = createEmptyMatrix();
  const metrics = computeDashboardMetrics(empty, 6);

  assert.equal(metrics.hasData, false);
  assert.equal(metrics.grandTotal, 0);
  assert.equal(metrics.overallMonthlyAverage, 0);
  assert.equal(metrics.topBranch, null);
  assert.equal(metrics.peakMonth, null);
  assert.equal(metrics.rows[0].sharePercent, 0);
});

test('C++ row-major memory address calculation matches Base + (r * 12 + c) * 8', () => {
  // sales[0][2] => linearIndex 2, offset 16 bytes => 0x1010
  const cell02 = computeMemoryAddress(0, 2, 0x1000);
  assert.equal(cell02.expression, 'sales[0][2]');
  assert.equal(cell02.linearIndex, 2);
  assert.equal(cell02.byteOffset, 16);
  assert.equal(cell02.hexAddress, '0x1010');

  // sales[2][5] => linearIndex 2*12 + 5 = 29, offset 232 bytes (0xE8) => 0x10E8
  const cell25 = computeMemoryAddress(2, 5, 0x1000);
  assert.equal(cell25.expression, 'sales[2][5]');
  assert.equal(cell25.linearIndex, 29);
  assert.equal(cell25.byteOffset, 232);
  assert.equal(cell25.hexAddress, '0x10E8');
});

test('RBAC restricts branch employees to assigned city and unlocks all 4 for Admin', () => {
  const admin = createEmployeeSession('EMP-ADMIN', 'All Branches / Admin', true);
  const bhopalEmp = createEmployeeSession('EMP-102', 'Bhopal', false);
  const jabalpurEmp = createEmployeeSession('EMP-409', 'Jabalpur', false);

  for (let i = 0; i < BRANCHES.length; i++) {
    assert.equal(canEditBranch(admin, i), true);
  }

  assert.equal(canEditBranch(bhopalEmp, 0), true);
  assert.equal(canEditBranch(bhopalEmp, 1), false);
  assert.equal(canEditBranch(bhopalEmp, 2), false);
  assert.equal(canEditBranch(bhopalEmp, 3), false);

  assert.equal(canEditBranch(jabalpurEmp, 3), true);
  assert.equal(canEditBranch(jabalpurEmp, 0), false);
});

test('login form validation rejects empty or short inputs', () => {
  const empty = validateLoginForm('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.employeeId);
  assert.ok(empty.errors.password);

  const valid = validateLoginForm('EMP-204', 'secret123');
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('INR currency formatters produce clean Indian numbering format', () => {
  assert.equal(formatINR(485000), '₹4,85,000');
  assert.equal(formatINRCompact(940000), '₹9.40L');
  assert.equal(formatINRCompact(25400000), '₹2.54Cr');
});
