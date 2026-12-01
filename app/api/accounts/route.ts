import { getAccounts } from "@/lib/getData";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { handleApiAction } from "@/lib/handleApiAction";
import { requireAdmin } from "@/lib/requirePermission";
import { translations } from "@/lib/translation";
import { getPaginationParams, paginatedResponse } from "@/lib/utils/pagination";
import { getTranslations } from "next-intl/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    await requireAdmin();
    const searchParams = request.nextUrl.searchParams;
    const { page, limit } = getPaginationParams(searchParams);
    const userName = searchParams.get("userName")?.trim();

    const where: any = {};
    if (userName) {
      where.OR = [
        { userName: { contains: userName, mode: "insensitive" } },
        { fullName: { contains: userName, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const { data, total } = await getAccounts({
      where,
      select: {
        id: true,
        userName: true,
        role: true,
        fullName: true,
        permissions: true,
        isActive: true,
      },
      skip,
      limit,
    });

    return {
      message: t(translations.fetchSuccess),
      ...paginatedResponse(data, total, page, limit),
    };
  }, t);
}
