"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ChevronDown, FileText, Menu, X } from "lucide-react";
import AuthButtons from "./AuthButtons";
import LanguageSwitcher from "./LanguageSwitcher";
import AntiSpamLink from "../AntiSpamLink";
import {
  ICON_MAP,
  COMMON_PUBLIC,
  getAuthorizedBackofficeMenus,
  type MenuItem,
} from "@/lib/menu-config";
import { usePathname } from "@/i18n/routing";
import Image from "next/image";

function SidebarItem({
  item,
  pathname,
  onNavigate,
}: {
  item: MenuItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations();

  const hasActiveChild = item.children?.some(
    (child) => pathname === child.href,
  );
  const isActive = pathname === item.href || hasActiveChild;
  const Icon = ICON_MAP[item.title] || ICON_MAP.home;

  if (item.children) {
    return (
      <div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
            isActive
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50 font-semibold ring-1 ring-emerald-400/30"
              : "text-emerald-100/80 hover:text-white hover:bg-emerald-800/40 font-medium"
          }`}
        >
          <Icon
            className={`w-5 h-5 transition-colors ${
              isActive ? "text-white" : "text-emerald-300 group-hover:text-emerald-100"
            }`}
          />
          <span className="flex-1 text-left text-sm">
            {t(item.title)}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            } ${isActive ? "text-white" : "text-emerald-300/80"}`}
          />
        </button>
        {isOpen && (
          <div className="mt-1 ml-4 space-y-1 border-l-2 border-emerald-700/60 pl-3">
            {item.children.map((child) => {
              const childIsActive = pathname === child.href;
              const ChildIcon = ICON_MAP[child.title] || FileText;
              return (
                <div key={child.href} onClick={onNavigate}>
                  <AntiSpamLink
                    href={child.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-200 group ${
                      childIsActive
                        ? "bg-emerald-500 text-white shadow-xs font-semibold ring-1 ring-emerald-300/30"
                        : "text-emerald-200/80 hover:text-white hover:bg-emerald-800/40 font-medium"
                    }`}
                  >
                    <ChildIcon
                      className={`w-4 h-4 ${
                        childIsActive
                          ? "text-white"
                          : "text-emerald-300/70 group-hover:text-emerald-100"
                      }`}
                    />
                    <span className="text-sm">
                      {t(child.title)}
                    </span>
                  </AntiSpamLink>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div onClick={onNavigate}>
      <AntiSpamLink
        href={item.href!}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
          isActive
            ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50 font-semibold ring-1 ring-emerald-400/30"
            : "text-emerald-100/80 hover:text-white hover:bg-emerald-800/40 font-medium"
        }`}
      >
        <Icon
          className={`w-5 h-5 transition-colors ${
            isActive ? "text-white" : "text-emerald-300 group-hover:text-emerald-100"
          }`}
        />
        <span className="text-sm">{t(item.title)}</span>
      </AntiSpamLink>
    </div>
  );
}

export default function Sidebar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (status === "loading") return null;

  const { user } = session || {};
  const userRole = user?.role as string;
  const userPermissions: string[] = (user?.permissions || []) as string[];

  // Deterministic, ordered menu based on usage frequency
  const menuItems = user
    ? getAuthorizedBackofficeMenus(userRole, userPermissions)
    : COMMON_PUBLIC;

  return (
    <>
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-r from-emerald-950 via-primary-700 to-emerald-900 border-b border-emerald-800/60 z-50 flex items-center justify-between px-4 md:px-6 shadow-md shadow-emerald-950/20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 hover:bg-white/10 rounded-xl transition-colors text-emerald-100"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 relative bg-white rounded-xl p-1.5 border border-emerald-600/30 flex items-center justify-center shrink-0 shadow-sm">
              <Image
                src="/images/logo.png"
                alt="CBF Pharma Logo"
                fill
                loading="eager"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base md:text-lg font-black text-white tracking-tight">
                CBF Pharma
              </span>
              <span className="text-[10px] font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-block">
                Back-Office
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <AuthButtons />
          <LanguageSwitcher />
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-16 left-0 bottom-0 w-64 
          bg-[#09351a] bg-gradient-to-b from-[#0c4323] via-[#09351a] to-[#051c0d]
          border-r border-emerald-900/60 z-40 overflow-hidden flex flex-col shadow-2xl shadow-emerald-950/30
          transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {menuItems.map((item, index) => (
            <SidebarItem
              key={index}
              item={item}
              pathname={pathname}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
          ))}
        </div>
      </aside>

      <div className="lg:pl-64 lg:pt-16">{/* Main Content */}</div>
    </>
  );
}
