import DashboardCharts from "@/components/admin-dashboard/DashboardCharts";
import DashboardFilter from "@/components/admin-dashboard/DashboardFilter";
import { ArticleStatus } from "@/generated/prisma/enums";
import { database } from "@/lib/prisma";
import { FileText, CheckCircle, Clock, TrendingUp } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { translations } from "@/lib/translation";

const getDaysInMonth = (year: number, month: number) =>
  new Date(year, month, 0).getDate();

function getLaosDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Vientiane",
    day: "2-digit",
  }).formatToParts(date);
  return Number(parts.find((p) => p.type === "day")?.value);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const params = await searchParams;
  const t = await getTranslations();

  const getLocalizedMonth = (m: number) => {
    const monthKeys = [
      translations.january,
      translations.february,
      translations.march,
      translations.april,
      translations.may,
      translations.june,
      translations.july,
      translations.august,
      translations.september,
      translations.october,
      translations.november,
      translations.december,
    ];
    return t(monthKeys[m - 1]);
  };

  const now = new Date();
  const selectedYear = Number(params.year) || now.getFullYear();
  const selectedMonth = params.month ? Number(params.month) : undefined;

  const whereCondition: any = { year: selectedYear };
  if (selectedMonth) whereCondition.month = selectedMonth;

  // Run all independent dashboard queries in parallel
  const [statusStats, mainChartRaw, viewsByYearRaw, totalLifetimeViews] =
    await Promise.all([
      database.article.groupBy({
        by: ["status"],
        where: whereCondition,
        _count: { _all: true },
      }),
      selectedMonth
        ? database.article.findMany({
            where: {
              year: selectedYear,
              month: selectedMonth,
              status: ArticleStatus.PUBLISHED,
              publishedAt: { not: null },
            },
            select: { publishedAt: true, views: true },
          })
        : database.article.groupBy({
            by: ["month"],
            where: { year: selectedYear },
            _sum: { views: true },
            orderBy: { month: "asc" },
          }),
      // Yearly comparison across ALL years (unfiltered)
      database.article.groupBy({
        by: ["year"],
        _sum: { views: true },
        orderBy: { year: "asc" },
      }),
      // Lifetime views across ALL articles (unfiltered)
      database.article.aggregate({
        _sum: { views: true },
      }),
    ]);

  const publishedCount =
    statusStats.find((s) => s.status === ArticleStatus.PUBLISHED)?._count
      ._all || 0;
  const draftCount =
    statusStats.find((s) => s.status === ArticleStatus.DRAFT)?._count._all || 0;
  const totalArticles = publishedCount + draftCount;

  let mainChartData: { name: string; value: number }[] = [];
  let mainChartTitle = "";

  if (selectedMonth) {
    mainChartTitle = t(translations.dailyViewsIn, {
      month: getLocalizedMonth(selectedMonth),
      year: selectedYear.toString(),
    });

    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    const dailyMap = new Map<number, number>();

    for (const article of mainChartRaw as {
      publishedAt: Date | null;
      views: number;
    }[]) {
      if (article.publishedAt) {
        const day = getLaosDay(article.publishedAt);
        dailyMap.set(day, (dailyMap.get(day) || 0) + article.views);
      }
    }

    mainChartData = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      return { name: dayNum.toString(), value: dailyMap.get(dayNum) || 0 };
    });
  } else {
    mainChartTitle = t(translations.monthlyViewsIn, {
      year: selectedYear.toString(),
    });

    const viewsByMonthRaw = mainChartRaw as {
      month: number;
      _sum: { views: number | null };
    }[];

    mainChartData = Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const found = viewsByMonthRaw.find((v) => v.month === monthNum);
      return {
        name: getLocalizedMonth(monthNum),
        value: found?._sum.views || 0,
      };
    });
  }

  const yearlyChartData = viewsByYearRaw.map((v) => ({
    name: v.year.toString(),
    value: v._sum.views || 0,
  }));

  return (
    <main className="min-h-screen bg-gray-50/50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">
            {t(translations.articleDashboard)}
          </h1>
          <p className="text-gray-500 mt-1">
            {t(translations.analyticsFor)}{" "}
            <span className="font-bold text-primary">
              {selectedMonth
                ? getLocalizedMonth(selectedMonth)
                : t(translations.allYear)}{" "}
              {selectedYear}
            </span>
          </p>
        </div>

        <DashboardFilter />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">
                {t("PUBLISHED")}
              </p>
              <h2 className="text-3xl font-bold text-gray-900">
                {publishedCount}
              </h2>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">
                {t(translations.drafts)}
              </p>
              <h2 className="text-3xl font-bold text-gray-900">{draftCount}</h2>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">
                {t(translations.totalNewArticles)}
              </p>
              <h2 className="text-3xl font-bold text-gray-900">
                {totalArticles}
              </h2>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">
                {t(translations.lifetimeViews)}
              </p>
              <h2 className="text-3xl font-bold text-gray-900">
                {(totalLifetimeViews._sum.views || 0).toLocaleString()}
              </h2>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        <DashboardCharts
          mainChartData={mainChartData}
          mainChartTitle={mainChartTitle}
          yearlyViews={yearlyChartData}
        />
      </div>
    </main>
  );
}
