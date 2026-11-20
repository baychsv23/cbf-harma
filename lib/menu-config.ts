import {
  Home,
  LayoutDashboard,
  Users,
  Stethoscope,
  FileText,
  Pill,
  Megaphone,
  Server,
  Info,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { translations } from "./translation";
import { Permission, Role } from "@/generated/prisma/enums";

// Icon mapping for menu items
export const ICON_MAP: Record<string, any> = {
  home: Home,
  dashboard: LayoutDashboard,
  account: Users,
  product: Pill,
  symptom: Stethoscope,
  article: FileText,
  announcement: Megaphone,
  productDashboard: BarChart3,
  articleDashboard: TrendingUp,
  service: Server,
  about: Info,

  // --- Categories (Using Pill icon as requested) ---
  NUTRITION_ELECTROLYTE: Pill,
  ANTIBIOTICS: Pill,
  ANTI_PARASITIC: Pill,
  GASTROINTESTINAL: Pill,
  CARDIOVASCULAR: Pill,
  ANTI_DIABETIC: Pill,
  RESPIRATORY: Pill,
  ANTI_ALLERGIC: Pill,
  EFFECTIVE_TO_PSYCHOTIC: Pill,
  ANESTHETICS: Pill,
  ANALGESIC_ANTIPYRETIC: Pill,
  VITAMINS_MINERALS: Pill,
  DISINFECTANTS_ANTISEPTIC: Pill,
  OTHERS: Pill,

  // --- Article Sub-categories ---
  NEWS: FileText,
  HEALTH_KNOWLEDGE: FileText,
  ACTIVITY: FileText,
};

// Color themes for different menu categories
export const COLOR_THEMES: Record<
  string,
  { gradient: string; hover: string; shadow: string; icon: string }
> = {
  symptom: {
    gradient: "from-primary-600 to-primary-700",
    hover: "from-primary-50 to-primary-100 text-primary-700",
    shadow: "shadow-primary-200",
    icon: "group-hover:text-primary-600",
  },
  product: {
    gradient: "from-secondary-500 to-secondary-600",
    hover: "from-secondary-50 to-secondary-100 text-secondary-700",
    shadow: "shadow-secondary-200",
    icon: "group-hover:text-secondary-600",
  },
  article: {
    gradient: "from-primary-500 to-secondary-600",
    hover: "from-secondary-50 to-secondary-100 text-primary-700",
    shadow: "shadow-secondary-200",
    icon: "group-hover:text-secondary-600",
  },
  account: {
    gradient: "from-primary-700 to-primary-800",
    hover: "from-primary-50 to-primary-100 text-primary-800",
    shadow: "shadow-primary-200",
    icon: "group-hover:text-primary-700",
  },
  default: {
    gradient: "from-primary-600 to-primary-700",
    hover: "from-primary-50 to-primary-100 text-primary-700",
    shadow: "shadow-primary-200",
    icon: "group-hover:text-primary-600",
  },
};

// Menu item type definition
export type MenuItem = {
  title: string;
  href?: string;
  permission?: Permission;
  adminOnly?: boolean;
  children?: {
    title: string;
    href: string;
    permission?: Permission;
    adminOnly?: boolean;
  }[];
};

// Common public menu items
export const COMMON_PUBLIC: MenuItem[] = [
  { title: translations.home, href: "/" },
  {
    title: translations.article,
    children: [
      { title: "NEWS", href: "/cbf/articles/news" },
      {
        title: "HEALTH_KNOWLEDGE",
        href: "/cbf/articles/health-knowledge",
      },
      { title: "ACTIVITY", href: "/cbf/articles/activity" },
    ],
  },
  {
    title: translations.product,
    href: "/cbf/products",
  },
  { title: translations.service, href: "/cbf/service" },
  {
    title: translations.about,
    children: [
      { title: translations.about, href: "/cbf/about" },
      {
        title: translations.organizationalChart,
        href: "/cbf/organizational-chart",
      },
      {
        title: translations.applyForWork,
        href: "https://www.facebook.com/cbfhrdept",
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Master Back-Office Menu Order (Sorted strictly by daily usage frequency)
// 1. Home Overview
// 2. Products (Daily core operations - most frequently used)
// 3. Articles & News (Daily marketing / health publications)
// 4. Symptoms (Medical clinical mapping)
// 5. Announcements (Banners & notices)
// 6. Dashboards (Reports & analytics)
// 7. Accounts (Admin user management - occasional)
// ─────────────────────────────────────────────────────────────────────────────
export const BACKOFFICE_MENUS: MenuItem[] = [
  {
    title: translations.home,
    href: "/back-office",
  },
  {
    title: translations.product,
    href: "/back-office/products",
    permission: Permission.PRODUCT_VIEW,
  },
  {
    title: translations.article,
    href: "/back-office/articles",
    permission: Permission.ARTICLE_VIEW,
  },
  {
    title: translations.symptom,
    href: "/back-office/symptoms",
    permission: Permission.SYMPTOM_VIEW,
  },
  {
    title: translations.announcement,
    href: "/back-office/announcements",
    permission: Permission.ANNOUNCEMENT_VIEW,
  },
  {
    title: translations.dashboard,
    adminOnly: true,
    children: [
      {
        title: translations.productDashboard,
        href: "/back-office/admin/product-dashboard",
      },
      {
        title: translations.articleDashboard,
        href: "/back-office/admin/article-dashboard",
      },
    ],
  },
  {
    title: translations.account,
    href: "/back-office/accounts",
    adminOnly: true,
  },
];

/**
 * Filter Back-Office menus based on user role and permissions.
 * Fixed Order Guarantee: Order always matches BACKOFFICE_MENUS regardless of
 * how permissions were saved in the user's database record.
 */
export function getAuthorizedBackofficeMenus(
  userRole?: string,
  userPermissions: string[] = [],
): MenuItem[] {
  const isAdmin = userRole === Role.ADMIN;
  const permSet = new Set(userPermissions);

  return BACKOFFICE_MENUS.filter((item) => {
    // Admin has access to all items
    if (isAdmin) return true;

    // Admin only item - hide from non-admin
    if (item.adminOnly) return false;

    // Check children if any
    if (item.children) {
      const allowedChildren = item.children.filter((child) => {
        if (child.adminOnly) return false;
        if (!child.permission) return true;
        return permSet.has(child.permission);
      });
      return allowedChildren.length > 0;
    }

    // Permission-based item
    if (item.permission) {
      return permSet.has(item.permission);
    }

    // Default item accessible by all logged in staff (e.g. Home)
    return true;
  }).map((item) => {
    // If not admin, sanitize children to only those permitted
    if (!isAdmin && item.children) {
      return {
        ...item,
        children: item.children.filter((child) => {
          if (child.adminOnly) return false;
          if (!child.permission) return true;
          return permSet.has(child.permission);
        }),
      };
    }
    return item;
  });
}

// Backwards compatibility aliases
export const ROLE_MENUS = {
  ADMIN: BACKOFFICE_MENUS,
};

export const PERMISSION_MENUS: Record<string, MenuItem[]> = {
  [Permission.PRODUCT_VIEW]: [
    { title: translations.product, href: "/back-office/products" },
  ],
  [Permission.ARTICLE_VIEW]: [
    { title: translations.article, href: "/back-office/articles" },
  ],
  [Permission.SYMPTOM_VIEW]: [
    { title: translations.symptom, href: "/back-office/symptoms" },
  ],
  [Permission.ANNOUNCEMENT_VIEW]: [
    { title: translations.announcement, href: "/back-office/announcements" },
  ],
};
