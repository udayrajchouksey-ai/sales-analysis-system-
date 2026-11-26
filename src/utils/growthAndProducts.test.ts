import test from 'node:test';
import assert from 'node:assert/strict';
import { cloneSampleMatrix, createEmptyMatrix } from './salesMatrix';
import {
  addProductToCatalog,
  cloneInitialEmployees,
  cloneInitialProducts,
  computeCatalogSummary,
  computeMonthlyGrowth,
  computeYearlyGrowth,
  filterAndSortEmployees,
  formatSignedPercent,
  updateEmployeeSales,
  updateProductRate,
  validateNewProduct,
} from './growthAndProducts';

test('monthly growth rate computes accurate MoM percentages from 2D sales matrix', () => {
  const matrix = cloneSampleMatrix();
  const mom = computeMonthlyGrowth(matrix, 6);

  assert.equal(mom.points.length, 6);
  assert.equal(mom.points[0].growthRate, null); // Jan has no prior month
  assert.ok((mom.points[1].growthRate ?? 0) > 0); // Feb > Jan
  assert.ok(mom.bestGrowthMonth !== null);
  assert.ok(mom.latestGrowth !== null);
});

test('monthly growth handles zeroed matrix cleanly without NaN', () => {
  const empty = createEmptyMatrix();
  const mom = computeMonthlyGrowth(empty, 6);

  assert.equal(mom.latestGrowth, null);
  assert.equal(mom.averageGrowth, null);
  assert.equal(mom.bestGrowthMonth, null);
});

test('yearly growth rate aggregates 12-month live matrix into FY 2025-26 and computes YoY %', () => {
  const matrix = cloneSampleMatrix();
  const yoy = computeYearlyGrowth(matrix);

  assert.equal(yoy.yearlyPoints.length, 3);
  assert.equal(yoy.branchRecords.length, 4);
  assert.ok((yoy.latestYoYGrowth ?? 0) > 0);
  assert.ok((yoy.twoYearCagr ?? 0) > 0);
  assert.ok(yoy.fastestGrowingBranch !== null);
});

test('employee sales filter, sort, and inline sales update work accurately', () => {
  const emps = cloneInitialEmployees();
  const bhopalOnly = filterAndSortEmployees(emps, 'Bhopal', '', 'sales');
  assert.equal(bhopalOnly.length, 2);
  assert.ok(bhopalOnly[0].actualSales >= bhopalOnly[1].actualSales);

  const updated = updateEmployeeSales(emps, 'EMP-102', 310000);
  const rohan = updated.find((e) => e.id === 'EMP-102');
  assert.equal(rohan?.actualSales, 310000);
  assert.ok((rohan?.growthPercent ?? 0) > 30);
});

test('product validation rejects invalid/duplicate drafts and accepts valid new products', () => {
  const catalog = cloneInitialProducts();
  const bad = validateNewProduct(
    { sku: 'MP-PWR-5K', name: '', category: 'Power Systems', unitRate: '-10', unitsSold: '5.5' },
    catalog
  );
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.sku);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.unitRate);
  assert.ok(bad.errors.unitsSold);

  const goodDraft = {
    sku: 'MP-UPS-3K',
    name: 'Online UPS 3kVA',
    category: 'Power Systems' as const,
    unitRate: '24500',
    unitsSold: '40',
  };
  assert.equal(validateNewProduct(goodDraft, catalog).valid, true);

  const nextCatalog = addProductToCatalog(catalog, goodDraft);
  assert.equal(nextCatalog.length, catalog.length + 1);
  assert.equal(nextCatalog[0].sku, 'MP-UPS-3K');
  assert.equal(nextCatalog[0].unitRate, 24500);
});

test('changing product rate stores previousRate and recalculates catalog revenue', () => {
  const catalog = cloneInitialProducts();
  const beforeSummary = computeCatalogSummary(catalog);

  const updated = updateProductRate(catalog, 'prd-1', 46000);
  const target = updated.find((p) => p.id === 'prd-1');
  assert.equal(target?.previousRate, 42500);
  assert.equal(target?.unitRate, 46000);

  const afterSummary = computeCatalogSummary(updated);
  assert.equal(
    afterSummary.totalCatalogRevenue - beforeSummary.totalCatalogRevenue,
    (46000 - 42500) * (target?.unitsSold ?? 0)
  );
  assert.equal(formatSignedPercent(8.24), '+8.2%');
});
