import { BooleanState, Category } from "@/generated/prisma/enums";
import { database } from "@/lib/prisma";
import { Pill, CheckCircle2, TrendingUp, ShieldAlert, Layers } from "lucide-react";
import ProductDashboardClient from "./ProductDashboardClient";
import { getTranslations } from "next-intl/server";
import { translations } from "@/lib/translation";

export default async function ProductDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; isActive?: string }>;
}) {
  const params = await searchParams;
  const selectedCategory = params.category as Category | undefined;
  const selectedIsActive = params.isActive;
  const t = await getTranslations();
  const whereCondition: any = {};
  if (selectedCategory) whereCondition.category = selectedCategory;
  if (selectedIsActive)
    whereCondition.isActive = selectedIsActive as BooleanState;

  const [
    totalProducts,
    activeCount,
    prescriptionCount,
    totalViewsAgg,
    viewsByCategoryRaw,
    activeStatusRaw,
    allProducts,
  ] = await Promise.all([
    database.product.count({ where: whereCondition }),
    database.product.count({
      where: { ...whereCondition, isActive: BooleanState.TRUE },
    }),
    database.product.count({
      where: { ...whereCondition, isPrescription: BooleanState.TRUE },
    }),
    database.product.aggregate({
      where: whereCondition,
      _sum: { views: true },
    }),
    database.product.groupBy({
      by: ["category"],
      where: whereCondition,
      _sum: { views: true },
      _count: { _all: true },
      orderBy: { _sum: { views: "desc" } },
    }),
    database.product.groupBy({
      by: ["category", "isActive"],
      where: whereCondition,
      _count: { _all: true },
      orderBy: { category: "asc" },
    }),
    database.product.findMany({
      where: whereCondition,
      take: 30,
      orderBy: { views: "desc" },
      select: {
        nameEN: true,
        nameLA: true,
        views: true,
        category: true,
        isActive: true,
        isPrescription: true,
      },
    }),
  ]);

  const totalViews = totalViewsAgg._sum.views || 0;
  const inactiveCount = totalProducts - activeCount;

  const categoryChartData = viewsByCategoryRaw.map((v) => ({
    name: t(v.category),
    views: v._sum.views || 0,
    count: v._count._all,
  }));

  const activeByCategory = new Map<
    string,
    { active: number; inactive: number }
  >();
  for (const row of activeStatusRaw) {
    const label = t(row.category);
    if (!activeByCategory.has(label))
      activeByCategory.set(label, { active: 0, inactive: 0 });
    const entry = activeByCategory.get(label)!;
    if (row.isActive === BooleanState.TRUE) entry.active += row._count._all;
    else entry.inactive += row._count._all;
  }
  const activeStatusChartData = Array.from(activeByCategory.entries()).map(
    ([name, val]) => ({
      name,
      ...val,
    }),
  );

  const allProductsData = allProducts.map((p) => ({
    name: p.nameEN,
    nameLa: p.nameLA,
    views: p.views,
    category: t(p.category),
    isActive: p.isActive === BooleanState.TRUE,
    isPrescription: p.isPrescription === BooleanState.TRUE,
  }));

  const activePct =
    totalProducts > 0 ? Math.round((activeCount / totalProducts) * 100) : 0;
  const prescriptionPct =
    totalProducts > 0
      ? Math.round((prescriptionCount / totalProducts) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-slate-50/50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Analytics & Insights
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t(translations.productDashboard)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              {t(translations.analyticsFor)}{" "}
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                {selectedCategory
                  ? t(selectedCategory)
                  : t(translations.allCategories)}
              </span>
              {selectedIsActive && (
                <>
                  {" · "}
                  <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                    {selectedIsActive === "TRUE"
                      ? t(translations.activeOnly)
                      : t(translations.inactiveOnly)}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* ── 4 Executive Stat Cards ─────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Total Products */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-200/80 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t(translations.totalProducts)}
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <Pill className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {totalProducts.toLocaleString()}
            </div>
            <div className="mt-2 text-xs text-slate-400 font-medium">
              ລາຍການຢາທັງໝົດໃນຄັງ
            </div>
          </div>

          {/* Card 2: Active Products */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-200/80 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t(translations.activeProducts)}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {activeCount.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                {activePct}% ເປີດໃຊ້ງານ
              </span>
              <span className="text-slate-400 font-medium">
                {inactiveCount} ປິດໃຊ້ງານ
              </span>
            </div>
          </div>

          {/* Card 3: Prescription Required (Rx) */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-200/80 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t(translations.prescriptionRequired)}
              </span>
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {prescriptionCount.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                {prescriptionPct}% ຂອງທັງໝົດ
              </span>
              <span className="text-slate-400 font-medium">
                ຕ້ອງມີໃບສັ່ງແພດ
              </span>
            </div>
          </div>

          {/* Card 4: Views */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-200/80 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t(translations.views)}
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {totalViews.toLocaleString()}
            </div>
            <div className="mt-2 text-xs text-slate-400 font-medium">
              ຍອດການເຂົ້າຊົມທັງໝົດ
            </div>
          </div>
        </div>

        {/* Client component handles Filter + Charts + Table */}
        <ProductDashboardClient
          categoryChartData={categoryChartData}
          activeStatusChartData={activeStatusChartData}
          topProductsData={allProductsData}
          selectedCategory={selectedCategory || ""}
          selectedIsActive={selectedIsActive || ""}
        />
      </div>
    </main>
  );
}
