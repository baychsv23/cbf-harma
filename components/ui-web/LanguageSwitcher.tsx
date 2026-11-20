"use client";

import { usePathname, useRouter } from "@/i18n/routing";
import { translations } from "@/lib/translation";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const currentLocale = (params.locale as string) || "lo";
  const t = useTranslations();

  const handleLanguageChange = (locale: string) => {
    router.replace(pathname, { locale });
  };

  return (
    <div className="flex items-center p-1 bg-emerald-950/60 rounded-xl border border-emerald-800/60 shadow-2xs backdrop-blur-sm">
      <button
        onClick={() => handleLanguageChange("lo")}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
          currentLocale === "lo"
            ? "bg-white text-emerald-900 shadow-xs"
            : "text-emerald-200/80 hover:text-white"
        }`}
        title={t(translations.lao)}
      >
        <span className="fi fi-la rounded-xs"></span>
        <span className="hidden sm:inline">{t(translations.lao)}</span>
      </button>

      <button
        onClick={() => handleLanguageChange("en")}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
          currentLocale === "en"
            ? "bg-white text-emerald-900 shadow-xs"
            : "text-emerald-200/80 hover:text-white"
        }`}
        title={t(translations.english)}
      >
        <span className="fi fi-us rounded-xs"></span>
        <span className="hidden sm:inline">{t(translations.english)}</span>
      </button>
    </div>
  );
}
