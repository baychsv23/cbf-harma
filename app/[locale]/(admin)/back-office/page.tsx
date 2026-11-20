import { database } from "@/lib/prisma";
import { getAuth } from "@/lib/requirePermission";
import { Link } from "@/i18n/routing";
import {
  Pill,
  FileText,
  Megaphone,
  HeartPulse,
  BarChart3,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Layers,
  Sparkles,
} from "lucide-react";
import { Role } from "@/generated/prisma/enums";

export default async function HomePage() {
  const session = await getAuth();
  const user = session?.user;

  // Query live metrics in parallel
  const [productCount, articleCount, announcementCount, symptomCount] =
    await Promise.all([
      database.product.count(),
      database.article.count(),
      database.announcement.count(),
      database.symptom.count(),
    ]);

  const stats = [
    {
      label: "ລາຍການຢາທັງໝົດ",
      labelEn: "Total Products",
      value: productCount,
      icon: Pill,
      href: "/back-office/products",
    },
    {
      label: "ບົດຄວາມທັງໝົດ",
      labelEn: "Total Articles",
      value: articleCount,
      icon: FileText,
      href: "/back-office/articles",
    },
    {
      label: "ປ້າຍໂຄສະນາ & ແຈ້ງການ",
      labelEn: "Announcements",
      value: announcementCount,
      icon: Megaphone,
      href: "/back-office/announcements",
    },
    {
      label: "ອາການ & ສັບພະຄຸນ",
      labelEn: "Symptoms",
      value: symptomCount,
      icon: HeartPulse,
      href: "/back-office/symptoms",
    },
  ];

  const coreOperations = [
    {
      title: "ຈັດການລາຍການຢາ",
      titleEn: "Manage Products",
      desc: "ເພີ່ມ, ແກ້ໄຂ, ກວດສອບສັບພະຄຸນ ແລະ ຮູບພາບຜະລິດຕະພັນຢາ",
      href: "/back-office/products",
      icon: Pill,
    },
    {
      title: "ຈັດການບົດຄວາມ & ຂ່າວສານ",
      titleEn: "Articles & News",
      desc: "ເຜີຍແຜ່ບົດຄວາມສຸຂະພາບ, ຂ່າວສານປະຊາສຳພັນ ແລະ ກິດຈະກຳ CBF",
      href: "/back-office/articles",
      icon: FileText,
    },
    {
      title: "ປ້າຍໂຄສະນາ & ແຈ້ງການ",
      titleEn: "Banners & Popups",
      desc: "ຄວບຄຸມຮູບພາບ Banner ໜ້າຫຼັກ ແລະ ແຈ້ງການຂ່າວດ່ວນ",
      href: "/back-office/announcements",
      icon: Megaphone,
    },
    {
      title: "ອາການ & Smart Search",
      titleEn: "Symptoms Search",
      desc: "ຈັດການຄຳຄົ້ນຫາອາການເຈັບເປັນ ສຳລັບລະບົບແນະນຳຢາ",
      href: "/back-office/symptoms",
      icon: HeartPulse,
    },
  ];

  const analyticsOperations = [
    {
      title: "ສະຖິຕິຜະລິດຕະພັນ",
      titleEn: "Product Analytics",
      desc: "ລາຍງານຍອດການເຂົ້າຊົມ, ຢາຍອດນິຍົມ 10 ອັນດັບ ແລະ ການແບ່ງໝວດໝູ່",
      href: "/back-office/admin/product-dashboard",
      icon: BarChart3,
    },
    {
      title: "ສະຖິຕິການອ່ານບົດຄວາມ",
      titleEn: "Article Analytics",
      desc: "ຕິດຕາມການອ່ານບົດຄວາມສຸຂະພາບ ປະຈຳເດືອນ ແລະ ປະຈຳປີ",
      href: "/back-office/admin/article-dashboard",
      icon: TrendingUp,
    },
  ];

  const currentDateStr = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-8 min-h-screen bg-slate-50/50">
      {/* ── 1. Executive Greeting Banner ─────────────────────────────── */}
      <div className="relative rounded-2xl bg-gradient-to-r from-emerald-950 via-primary-700 to-emerald-900 text-white p-6 sm:p-8 shadow-md border border-emerald-800/60 overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>{currentDateStr}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              ຍິນດີຕ້ອນຮັບ,{" "}
              <span className="text-emerald-300">
                {user?.fullName || user?.userName || "Admin"}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-2xl leading-relaxed">
              ລະບົບຈັດການຂໍ້ມູນຫຼັງບ້ານ ບໍລິສັດ ຊີບີເອຟ ຟາຣມາ ຈຳກັດ — CBF Pharma Back-Office Management
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <div className="text-left">
                <span className="text-[10px] text-emerald-200 block uppercase tracking-wider font-semibold">
                  Role
                </span>
                <span className="text-xs font-bold text-white tracking-wide">
                  {user?.role === Role.ADMIN ? "Administrator" : "Staff"}
                </span>
              </div>
            </div>

            {user?.role === Role.ADMIN && (
              <Link
                href="/back-office/accounts"
                className="px-4 py-2 rounded-xl bg-white text-emerald-950 font-bold text-xs tracking-wide transition-all shadow-xs hover:bg-emerald-50 active:scale-98 flex items-center gap-1.5"
              >
                <span>ບັນຊີຜູ້ໃຊ້</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-800" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── 2. Live Data Metrics ────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
            <Layers className="w-4 h-4 text-emerald-700" />
            <span>ພາບລວມຂໍ້ມູນໃນລະບົບ (Live Overview)</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <Link
                key={idx}
                href={s.href}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all duration-200 block"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 block mb-1">
                      {s.label}
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {s.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1 text-[11px] font-bold text-slate-400 group-hover:text-emerald-700 transition-colors">
                  <span>{s.labelEn}</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── 3. Core Operations ──────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          ການຈັດການຂໍ້ມູນຫຼັກ (Core Operations)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {coreOperations.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Link
                key={idx}
                href={card.href}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors mb-1">
                    {card.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed font-normal">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-800">
                  <span>ຈັດການ</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── 4. Analytics & Reports ──────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          ລະບົບລາຍງານ ແລະ ສະຖິຕິ (Analytics & Intelligence)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {analyticsOperations.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Link
                key={idx}
                href={card.href}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all duration-200 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {card.desc}
                    </p>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-emerald-50 flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
