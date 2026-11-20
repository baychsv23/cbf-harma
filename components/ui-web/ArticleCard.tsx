"use client";

import { formatDate } from "@/lib/formateData";
import { ArticleCBF } from "@/lib/interface";
import { useLocale, useTranslations } from "next-intl";
import CloudinaryImage from "@/components/ui-web/CloudinaryImage";
import { Link } from "@/i18n/routing";
import { ArticleType } from "@/generated/prisma/enums";
import { isEnglish } from "@/lib/utils/locale";
import { TYPE_SLUG_MAP } from "@/lib/constant";
import { Calendar, Eye } from "lucide-react";

export default function ArticleCard({ article }: { article: ArticleCBF }) {
  const t = useTranslations();
  const local = useLocale();

  const formatTypeToPath = (type: ArticleType) => {
    return TYPE_SLUG_MAP[type];
  };

  const title = isEnglish(local) ? article.titleEN : article.titleLA;
  const articleTypePath = formatTypeToPath(article.type);
  const detailHref = `/cbf/articles/${articleTypePath}/${article.slug}`;

  return (
    <Link href={detailHref} className="block h-full group focus:outline-none">
      <div className="bg-white rounded-2xl border border-slate-100/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(21,79,48,0.14)] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col h-full cursor-pointer">
        {/* รูปภาพพร้อม Badge */}
        <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
          {article.coverImage ? (
            <CloudinaryImage
              src={article.coverImage}
              alt={title || "Article Image"}
              fill
              loading="eager"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 bg-slate-100">
              No Image
            </div>
          )}

          {/* Badge ประเภทบทความ */}
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-primary-700 shadow-sm border border-white/60 z-10">
            {t(article.type)}
          </span>
          <span className="absolute top-3 right-3 bg-slate-900/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-medium text-white shadow-sm flex items-center gap-1 z-10">
            <Eye className="w-3 h-3 text-slate-200" />
            {article.views}
          </span>
        </div>

        {/* ส่วนเนื้อหา */}
        <div className="p-4 sm:p-5 flex flex-col grow">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatDate(article.publishedAt)}</span>
          </div>

          <h3 className="text-sm md:text-base font-bold text-slate-800 mb-2 line-clamp-2 leading-snug group-hover:text-primary-600 transition-colors">
            {title}
          </h3>

          {/* สินค้าที่เกี่ยวข้อง */}
          {article.products && article.products.length > 0 && (
            <div className="mt-auto pt-3 border-t border-slate-50 flex flex-wrap gap-1">
              {article.products.slice(0, 2).map((p, index) => (
                <span
                  key={index}
                  className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-100 font-medium"
                >
                  {isEnglish(local) ? p.nameEN : p.nameLA}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
