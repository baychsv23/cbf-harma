import BannerSection from "@/components/ui-web/BannerSection";
import ContentSlider from "@/components/ui-web/ContentSlider";
import ArticleCard from "@/components/ui-web/ArticleCard";
import ProductCard from "@/components/ui-web/ProductCard";
import { ArticleCBF, ProductCBF } from "@/lib/interface";
import { getArticles, getProducts } from "@/lib/getData";
import {
  ArticleStatus,
  ArticleType,
  BooleanState,
} from "@/generated/prisma/enums";
import {
  selectDataOfArticle,
  selectBasicDataOfProduct,
} from "@/lib/selectData";
import { getTranslations } from "next-intl/server";
import { translations } from "@/lib/translation";
import { Link } from "@/i18n/routing";
import {
  Newspaper,
  Megaphone,
  GraduationCap,
  ArrowRight,
  Pill,
} from "lucide-react";

// Section config for editorial content
const SECTIONS = [
  {
    type: ArticleType.NEWS,
    translationKey: "NEWS",
    icon: Newspaper,
    hrefAll: "/cbf/articles/news",
  },
  {
    type: ArticleType.ACTIVITY,
    translationKey: "ACTIVITY",
    icon: Megaphone,
    hrefAll: "/cbf/articles/activity",
  },
  {
    type: ArticleType.HEALTH_KNOWLEDGE,
    translationKey: "HEALTH_KNOWLEDGE",
    icon: GraduationCap,
    hrefAll: "/cbf/articles/health-knowledge",
  },
] as const;

const PER_SECTION = 6;

// Cache the page for 1 hour
export const revalidate = 3600;

export default async function Home() {
  const t = await getTranslations();
  const baseWhere = { status: ArticleStatus.PUBLISHED };

  // Fetch articles and top products in parallel
  const [results, topProductsResult] = await Promise.all([
    Promise.all(
      SECTIONS.map((s) =>
        getArticles({
          where: { ...baseWhere, type: s.type },
          skip: 0,
          limit: PER_SECTION,
          orderBy: { publishedAt: "desc" },
          select: selectDataOfArticle,
        }),
      ),
    ),
    getProducts({
      where: { isActive: BooleanState.TRUE },
      limit: 10,
      orderBy: { views: "desc" },
      select: selectBasicDataOfProduct,
    }),
  ]);

  const sectionArticles = results.map((r) => (r.data ?? []) as ArticleCBF[]);
  const topProducts = (topProductsResult?.data ?? []) as ProductCBF[];

  return (
    <main className="min-h-screen pb-24 bg-slate-50/40">
      {/* ── 1. Hero Banner Carousel ─────────────────────────────────── */}
      <section className="pt-4">
        <BannerSection />
      </section>

      {/* ── 2. Top Products Showcase (Placed prominently below banner) ─ */}
      {topProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-800 shadow-2xs">
                <Pill className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {t(translations.top)} 10 {t(translations.product)}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  ຜະລິດຕະພັນຢາຄຸນນະພາບສູງ ມາດຕະຖານ CBF Pharma
                </p>
              </div>
            </div>

            <Link
              href="/cbf/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-slate-200 hover:border-emerald-200 transition-all shadow-2xs group"
            >
              <span>{t(translations.All, { name: t(translations.view) })}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ContentSlider>
            {topProducts.map((product) => (
              <div key={product.id} className="h-full">
                <ProductCard product={product} />
              </div>
            ))}
          </ContentSlider>
        </section>
      )}

      {/* ── 3. Editorial & Health Articles Sections ──────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 space-y-16">
        {SECTIONS.map((cfg, idx) => {
          const Icon = cfg.icon;
          const articles = sectionArticles[idx];
          const label = t(cfg.translationKey);

          return (
            <section key={cfg.type}>
              {/* Section Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100/90 border border-slate-200/80 flex items-center justify-center text-emerald-800 shadow-2xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {label}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                      ຕິດຕາມຂໍ້ມູນຂ່າວສານ ແລະ ຄວາມຮູ້ສຸຂະພາບຈາກ CBF Pharma
                    </p>
                  </div>
                </div>

                <Link
                  href={cfg.hrefAll}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-slate-200 hover:border-emerald-200 transition-all shadow-2xs group"
                >
                  <span>{t(translations.All, { name: t(translations.view) })}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              {/* Articles Slider */}
              {articles.length > 0 ? (
                <ContentSlider
                  breakpoints={{
                    320: { slidesPerView: 1.15, spaceBetween: 16 },
                    640: { slidesPerView: 2.2, spaceBetween: 20 },
                    1024: { slidesPerView: 3, spaceBetween: 24 },
                  }}
                >
                  {articles.map((article) => (
                    <div
                      key={article.id}
                      className="relative w-full h-full flex-1 flex flex-col"
                    >
                      <ArticleCard article={article} />
                    </div>
                  ))}
                </ContentSlider>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-slate-200 bg-white">
                  <Icon className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-sm text-slate-400 font-medium">
                    {t(translations.noData)} {label}
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
