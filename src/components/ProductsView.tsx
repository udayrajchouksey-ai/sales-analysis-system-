import React, { useMemo, useState } from 'react';
import {
  Check,
  IndianRupee,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type {
  NewProductDraft,
  ProductCategory,
  ProductItem,
} from '../types/sales';
import { formatINR } from '../utils/salesMatrix';
import {
  PRODUCT_CATEGORIES,
  computeCatalogSummary,
  computeGrowthPercent,
  formatSignedPercent,
  validateNewProduct,
} from '../utils/growthAndProducts';

interface ProductsViewProps {
  products: ProductItem[];
  onAddProduct: (draft: NewProductDraft) => void;
  onUpdateProductRate: (productId: string, newRate: number) => void;
}

const EMPTY_DRAFT: NewProductDraft = {
  sku: '',
  name: '',
  category: 'Power Systems',
  unitRate: '',
  unitsSold: '',
};

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onAddProduct,
  onUpdateProductRate,
}) => {
  const [draft, setDraft] = useState<NewProductDraft>(EMPTY_DRAFT);
  const [formErrors, setFormErrors] = useState<{
    sku?: string;
    name?: string;
    unitRate?: string;
    unitsSold?: string;
  }>({});
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [rateInput, setRateInput] = useState('');
  const [rateError, setRateError] = useState<string | null>(null);

  const summary = useMemo(() => computeCatalogSummary(products), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [products, categoryFilter, searchQuery]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewProduct(draft, products);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    setFormErrors({});
    onAddProduct(draft);
    setFeedbackMessage(`Added "${draft.name.trim()}" (${draft.sku.trim().toUpperCase()}) at ${formatINR(Number(draft.unitRate))}.`);
    setDraft(EMPTY_DRAFT);
  };

  const startRateChange = (item: ProductItem) => {
    setEditingRateId(item.id);
    setRateInput(String(item.unitRate));
    setRateError(null);
  };

  const commitRateChange = (item: ProductItem) => {
    const parsed = Number(rateInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setRateError('Rate must be greater than ₹0.');
      return;
    }
    const rounded = Math.round(parsed);
    onUpdateProductRate(item.id, rounded);
    setFeedbackMessage(
      `Updated rate for ${item.name}: ${formatINR(item.unitRate)} → ${formatINR(rounded)}.`
    );
    setEditingRateId(null);
    setRateError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Product Catalog &amp; Rate Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Add new Madhya Pradesh regional SKUs and revise unit pricing with live revenue recalculation.
        </p>
      </div>

      {/* KPI Strip */}
      <section aria-label="Product Catalog Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          data-testid="kpi-total-products"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Product SKUs
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {summary.totalProducts}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Across {PRODUCT_CATEGORIES.length} product categories
          </p>
        </div>

        <div
          data-testid="kpi-catalog-revenue"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Product Revenue
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatINR(summary.totalCatalogRevenue)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Sum of Unit Rate × Units Sold
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Unit Rate
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatINR(summary.averageUnitRate)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Mean catalog price per unit
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Units Sold
          </p>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {summary.totalUnitsSold.toLocaleString('en-IN')}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            Top SKU: {summary.highestValueProduct?.name ?? '—'}
          </p>
        </div>
      </section>

      {feedbackMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-3"
        >
          <span>{feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-xs font-medium underline hover:no-underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 12-Col Layout: Catalog Table (8 cols) + Add Product Form (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Product Catalog & Inline Rate Changer */}
        <section
          aria-label="Product Rate Table"
          className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Product Inventory &amp; Unit Rates
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Select &ldquo;Change Rate&rdquo; on any item to adjust its unit price in INR.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search products"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SKU or item..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 w-44"
                />
              </div>

              <label className="sr-only" htmlFor="product-category-filter">
                Filter products by category
              </label>
              <select
                id="product-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | ProductCategory)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shrink-0"
              >
                <option value="All">All Categories</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs text-slate-500 dark:text-slate-400">
                  <th scope="col" className="py-3 px-5 font-medium whitespace-nowrap">Product &amp; SKU</th>
                  <th scope="col" className="py-3 px-3 font-medium text-right whitespace-nowrap">Unit Rate (₹)</th>
                  <th scope="col" className="py-3 px-3 font-medium text-right whitespace-nowrap">Rate Delta</th>
                  <th scope="col" className="py-3 px-3 font-medium text-right whitespace-nowrap">Units Sold</th>
                  <th scope="col" className="py-3 px-3 font-medium text-right whitespace-nowrap">Revenue</th>
                  <th scope="col" className="py-3 px-5 font-medium text-right whitespace-nowrap">Price Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No products found for this filter.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((item) => {
                    const isEditing = editingRateId === item.id;
                    const deltaPct =
                      item.previousRate !== null
                        ? computeGrowthPercent(item.unitRate, item.previousRate)
                        : null;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-slate-900 dark:text-white">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            <span className="font-mono">{item.sku}</span> · {item.category}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex flex-col items-end">
                              <input
                                type="number"
                                min={1}
                                step={100}
                                aria-label={`New unit rate for ${item.name}`}
                                value={rateInput}
                                onChange={(e) => {
                                  setRateInput(e.target.value);
                                  if (rateError) setRateError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitRateChange(item);
                                  if (e.key === 'Escape') {
                                    setEditingRateId(null);
                                    setRateError(null);
                                  }
                                }}
                                autoFocus
                                className="w-28 px-2 py-1 text-right font-mono text-xs rounded border border-indigo-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                              />
                              {rateError && (
                                <span role="alert" className="text-[11px] font-sans text-red-600 dark:text-red-400 mt-1">
                                  {rateError}
                                </span>
                              )}
                            </div>
                          ) : (
                            formatINR(item.unitRate)
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          {deltaPct === null ? (
                            <span className="text-slate-400">Initial</span>
                          ) : (
                            <div>
                              <span
                                className={
                                  deltaPct >= 0
                                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                    : 'text-amber-600 dark:text-amber-400 font-semibold'
                                }
                              >
                                {formatSignedPercent(deltaPct)}
                              </span>
                              <div className="text-[10px] text-slate-400">
                                was {formatINR(item.previousRate!)}
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {item.unitsSold.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {formatINR(item.unitRate * item.unitsSold)}
                        </td>

                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => commitRateChange(item)}
                                aria-label={`Save new rate for ${item.name}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
                              >
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRateId(null);
                                  setRateError(null);
                                }}
                                aria-label={`Cancel rate edit for ${item.name}`}
                                className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startRateChange(item)}
                              aria-label={`Change rate for ${item.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 dark:hover:border-indigo-800 transition-colors"
                            >
                              <IndianRupee className="w-3 h-3" aria-hidden="true" />
                              <span>Change Rate</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Add Product Form */}
        <section
          aria-label="Add New Product"
          className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6"
        >
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Add New Product
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Register a new product SKU with its initial unit rate and sales volume.
          </p>

          <form onSubmit={handleCreateProduct} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="product-sku"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Product SKU
              </label>
              <input
                id="product-sku"
                type="text"
                value={draft.sku}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, sku: e.target.value }));
                  if (formErrors.sku) setFormErrors((prev) => ({ ...prev, sku: undefined }));
                }}
                placeholder="e.g. MP-UPS-3K"
                aria-invalid={Boolean(formErrors.sku)}
                className={`w-full px-3 py-2 text-sm font-mono rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  formErrors.sku
                    ? 'border-red-500'
                    : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                }`}
              />
              {formErrors.sku && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {formErrors.sku}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="product-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Product Name
              </label>
              <input
                id="product-name"
                type="text"
                value={draft.name}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, name: e.target.value }));
                  if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="e.g. Online UPS System 3kVA"
                aria-invalid={Boolean(formErrors.name)}
                className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  formErrors.name
                    ? 'border-red-500'
                    : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                }`}
              />
              {formErrors.name && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Category
              </label>
              <select
                id="product-category"
                value={draft.category}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, category: e.target.value as ProductCategory }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="product-rate"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Unit Rate (INR ₹)
                </label>
                <input
                  id="product-rate"
                  type="number"
                  min={1}
                  step={50}
                  value={draft.unitRate}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, unitRate: e.target.value }));
                    if (formErrors.unitRate) {
                      setFormErrors((prev) => ({ ...prev, unitRate: undefined }));
                    }
                  }}
                  placeholder="24500"
                  aria-invalid={Boolean(formErrors.unitRate)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                    formErrors.unitRate
                      ? 'border-red-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                  }`}
                />
                {formErrors.unitRate && (
                  <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {formErrors.unitRate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-units"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Units Sold
                </label>
                <input
                  id="product-units"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.unitsSold}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, unitsSold: e.target.value }));
                    if (formErrors.unitsSold) {
                      setFormErrors((prev) => ({ ...prev, unitsSold: undefined }));
                    }
                  }}
                  placeholder="45"
                  aria-invalid={Boolean(formErrors.unitsSold)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                    formErrors.unitsSold
                      ? 'border-red-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500'
                  }`}
                />
                {formErrors.unitsSold && (
                  <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {formErrors.unitsSold}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Product</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
