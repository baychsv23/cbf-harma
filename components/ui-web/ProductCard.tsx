"use client";

import { useLocale, useTranslations } from "next-intl";
import CloudinaryImage from "@/components/ui-web/CloudinaryImage";
import { Link } from "@/i18n/routing";
import { isEnglish } from "@/lib/utils/locale";
import { AlertCircle, Package, Pill } from "lucide-react";
import { ProductCBF } from "@/lib/interface";
import { BooleanState, Category } from "@/generated/prisma/enums";
import { CATEGORY_SLUG_MAP } from "@/lib/constant";
import { translations } from "@/lib/translation";

export default function ProductCard({ product }: { product: ProductCBF }) {
  const t = useTranslations();
  const local = useLocale();

  const formatCategoryToPath = (cat: Category) => {
    return CATEGORY_SLUG_MAP[cat];
  };

  const title = isEnglish(local) ? product.nameEN : product.nameLA;
  const categoryPath = formatCategoryToPath(product.category);
  const detailHref = `/cbf/products/${categoryPath}/${product.slug}`;

  return (
    <Link href={detailHref} className="block h-full group focus:outline-none">
      <div className="bg-white rounded-2xl border border-slate-100/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(21,79,48,0.14)] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col h-full cursor-pointer relative">
        {/* Image Section */}
        <div className="relative h-48 w-full bg-gradient-to-b from-slate-50/80 to-white border-b border-slate-100 flex items-center justify-center overflow-hidden p-4">
          {product.productImage ? (
            <CloudinaryImage
              src={product.productImage}
              alt={title || "Product Image"}
              fill
              loading="eager"
              className="object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-108"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-300">
              <Pill className="w-10 h-10 mb-1 opacity-40" />
              <span className="text-xs font-medium">No Image</span>
            </div>
          )}

          {product.isPrescription === BooleanState.TRUE && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[10px] font-bold bg-rose-500/90 text-white px-2 py-0.5 rounded-full shadow-sm backdrop-blur-xs">
              <AlertCircle className="w-2.5 h-2.5" />
              Rx
            </span>
          )}
        </div>

        {/* Content Section */}
        <div className="p-4 flex flex-col grow">
          <h3 className="text-sm md:text-base font-bold text-slate-800 mb-1 line-clamp-2 leading-snug group-hover:text-primary-600 transition-colors">
            {title}
          </h3>

          {product.genericName && (
            <p className="text-xs text-slate-400 mb-3 line-clamp-1 italic font-medium">
              {product.genericName}
            </p>
          )}

          {/* Footer: Dosage & Packaging */}
          <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
            {product.dosage && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-100/80 px-2 py-0.5 rounded-md">
                <Pill className="w-3 h-3 text-sky-500 shrink-0" />
                <span className="line-clamp-1">{product.dosage}</span>
              </span>
            )}
            {product.packaging && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100/80 px-2 py-0.5 rounded-md">
                <Package className="w-3 h-3 text-emerald-500 shrink-0" />
                <span className="line-clamp-1">{product.packaging}</span>
              </span>
            )}
            {product.isPrescription === BooleanState.TRUE && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-100 px-2 py-0.5 rounded-md">
                {t(translations.prescriptionRequired)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
