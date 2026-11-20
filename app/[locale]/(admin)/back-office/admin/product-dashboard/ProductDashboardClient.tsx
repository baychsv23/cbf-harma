"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { translations } from "@/lib/translation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Filter,
  RotateCcw,
  Search,
  Eye,
  BarChart3,
  TrendingUp,
  Layers,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type CategoryChartItem = { name: string; views: number; count: number };
type ActiveStatusItem = { name: string; active: number; inactive: number };
type TopProductItem = {
  name: string;
  nameLa: string;
  views: number;
  category: string;
  isActive: boolean;
  isPrescription: boolean;
};

interface Props {
  categoryChartData: CategoryChartItem[];
  activeStatusChartData: ActiveStatusItem[];
  topProductsData: TopProductItem[];
  selectedCategory: string;
  selectedIsActive: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "NUTRITION_ELECTROLYTE", label: "Nutrition & Electrolyte" },
  { value: "ANTIBIOTICS", label: "Antibiotics" },
  { value: "ANTI_PARASITIC", label: "Anti-Parasitic" },
  { value: "GASTROINTESTINAL", label: "Gastrointestinal" },
  { value: "CARDIOVASCULAR", label: "Cardiovascular" },
  { value: "ANTI_DIABETIC", label: "Anti-Diabetic" },
  { value: "RESPIRATORY", label: "Respiratory" },
  { value: "ANTI_ALLERGIC", label: "Anti-Allergic" },
  { value: "EFFECTIVE_TO_PSYCHOTIC", label: "Psychotics" },
  { value: "ANESTHETICS", label: "Anesthetics" },
  { value: "ANALGESIC_ANTIPYRETIC", label: "Analgesic / Antipyretic" },
  { value: "VITAMINS_MINERALS", label: "Vitamins & Minerals" },
  { value: "DISINFECTANTS_ANTISEPTIC", label: "Disinfectants & Antiseptic" },
  { value: "OTHERS", label: "Others" },
];

export default function ProductDashboardClient({
  categoryChartData,
  activeStatusChartData,
  topProductsData,
  selectedCategory,
  selectedIsActive,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations();
  const [searchTerm, setSearchTerm] = useState("");

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  const resetFilters = useCallback(() => {
    router.push(window.location.pathname);
  }, [router]);

  const hasActiveFilters = Boolean(selectedCategory || selectedIsActive);

  // Total views across all categories
  const totalViewsInChart = useMemo(() => {
    return categoryChartData.reduce((acc, curr) => acc + (curr.views || 0), 0);
  }, [categoryChartData]);

  // Filter top products by search term
  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return topProductsData;
    const q = searchTerm.toLowerCase();
    return topProductsData.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nameLa.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }, [topProductsData, searchTerm]);

  // Custom Tooltip for Horizontal Charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-800 text-xs">
          <p className="font-bold text-slate-200 mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p
              key={index}
              className="flex items-center gap-2 font-medium"
              style={{ color: entry.color || entry.fill }}
            >
              <span>{entry.name || t(translations.views)}:</span>
              <span className="font-bold text-white">
                {entry.value?.toLocaleString()}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* ── 1. Enterprise Filter Toolbar ─────────────────────────────── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 flex-1">
          <div className="flex items-center gap-2 text-slate-700 font-bold text-xs uppercase tracking-wide">
            <Filter className="w-4 h-4 text-emerald-700" />
            <span>{t(translations.Filter, { name: "" })}</span>
          </div>

          {/* Category Filter */}
          <div className="relative min-w-[200px]">
            <select
              value={selectedCategory}
              onChange={(e) => updateFilter("category", e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value ? t(c.value) : t(translations.allCategories)}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative min-w-[160px]">
            <select
              value={selectedIsActive}
              onChange={(e) => updateFilter("isActive", e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all cursor-pointer"
            >
              <option value="">{t(translations.allStatus)}</option>
              <option value="TRUE">● {t(translations.active)}</option>
              <option value="FALSE">● {t(translations.inactive)}</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ລ້າງຕົວກັ່ນຕອງ</span>
          </button>
        )}
      </div>

      {/* ── 2. Charts Section ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-8">
        {/* Chart 1: Views by Category */}
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>{t(translations.viewsByCategory)}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                ຍອດການເຂົ້າຊົມແຍກຕາມໝວດໝູ່ຜະລິດຕະພັນ (Total Views by Category)
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              {totalViewsInChart.toLocaleString()} {t(translations.views)}
            </span>
          </div>

          {totalViewsInChart === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Eye className="w-6 h-6 opacity-60" />
              </div>
              <h4 className="text-sm font-bold text-slate-700 mb-1">
                ຍັງບໍ່ມີຂໍ້ມູນຍອດເຂົ້າຊົມສິນຄ້າ (0 Views)
              </h4>
              <p className="text-xs text-slate-400 text-center max-w-md">
                ເມື່ອມີຜູ້ໃຊ້ເຂົ້າເບິ່ງລາຍລະອຽດສິນຄ້າໃນໜ້າເວັບ
                ລະບົບຈະບັນທຶກສະຖິຕິ ແລະ ສະແດງແຜນພູມໃຫ້ໂດຍອັດຕະໂນມັດ
              </p>
            </div>
          ) : (
            <div className="w-full" style={{ height: Math.max(380, categoryChartData.length * 36) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={categoryChartData}
                  margin={{ top: 10, right: 30, left: 160, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={{ stroke: "#e2e8f0" }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fontSize: 12, fill: "#334155" }}
                    axisLine={{ stroke: "#e2e8f0" }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
                  <Bar
                    dataKey="views"
                    name={t(translations.views)}
                    fill="#154f30"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 2: Active vs Inactive by Category */}
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-700" />
                <span>{t(translations.activeVsInactiveByCategory)}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                ຈຳນວນສິນຄ້າທີ່ເປີດໃຊ້ງານ ແລະ ປິດໃຊ້ງານ ແຍກຕາມແຕ່ລະໝວດໝູ່
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#154f30]" />
                {t(translations.active)}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-slate-400" />
                {t(translations.inactive)}
              </span>
            </div>
          </div>

          <div className="w-full" style={{ height: Math.max(380, activeStatusChartData.length * 36) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={activeStatusChartData}
                margin={{ top: 10, right: 30, left: 160, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={{ stroke: "#e2e8f0" }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 12, fill: "#334155" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
                <Bar
                  dataKey="active"
                  name={t(translations.active)}
                  stackId="status"
                  fill="#154f30"
                  barSize={18}
                />
                <Bar
                  dataKey="inactive"
                  name={t(translations.inactive)}
                  stackId="status"
                  fill="#94a3b8"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── 3. High-End Data Table: Top Products by Views ─────────────── */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-700" />
              <span>{t(translations.top30ProductsByViews)}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              ລາຍການຢາທີ່ມີຍອດເຂົ້າເບິ່ງຫຼາຍທີ່ສຸດໃນລະບົບ ({filteredProducts.length} ລາຍການ)
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ຄົ້ນຫາຊື່ສິນຄ້າ / Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-2xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 pl-6 pr-3 w-16 text-center">{t(translations.stt)}</th>
                <th className="py-3.5 px-4">{t(translations.productEN)} / {t(translations.productLA)}</th>
                <th className="py-3.5 px-4">{t(translations.category)}</th>
                <th className="py-3.5 px-4">{t(translations.status)}</th>
                <th className="py-3.5 px-4">{t(translations.rx)}</th>
                <th className="py-3.5 pr-6 pl-4 text-right">{t(translations.views)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    {t(translations.noData)}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p, i) => {
                  const rank = i + 1;
                  return (
                    <tr
                      key={i}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Rank */}
                      <td className="py-4 pl-6 pr-3 text-center">
                        {rank === 1 ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-black text-xs shadow-2xs">
                            1
                          </span>
                        ) : rank === 2 ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-black text-xs shadow-2xs">
                            2
                          </span>
                        ) : rank === 3 ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-orange-800 font-black text-xs shadow-2xs">
                            3
                          </span>
                        ) : (
                          <span className="text-slate-400 font-semibold">{rank}</span>
                        )}
                      </td>

                      {/* Product Name */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                          {p.name}
                        </div>
                        <div className="text-xs text-slate-400 font-medium mt-0.5">
                          {p.nameLa}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 text-slate-600 font-medium">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {p.category}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            p.isActive
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.isActive ? "bg-emerald-600" : "bg-slate-400"
                            }`}
                          />
                          {p.isActive ? t(translations.active) : t(translations.inactive)}
                        </span>
                      </td>

                      {/* Rx */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            p.isPrescription
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {p.isPrescription ? "Rx ໃບສັ່ງແພດ" : "OTC ທົ່ວໄປ"}
                        </span>
                      </td>

                      {/* Views */}
                      <td className="py-4 pr-6 pl-4 text-right">
                        <div className="inline-flex items-center gap-1.5 font-black text-sm text-slate-900 tabular-nums">
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                          <span>{p.views.toLocaleString()}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
