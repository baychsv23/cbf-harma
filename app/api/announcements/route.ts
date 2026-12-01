import { ImageType, Permission } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { getAnnouncements } from "@/lib/getData";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { translations } from "@/lib/translation";
import { getPaginationParams, paginatedResponse } from "@/lib/utils/pagination";
import { getTranslations } from "next-intl/server";
import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";

export async function GET(request: NextRequest) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    await requirePermission(Permission.ANNOUNCEMENT_VIEW);
    const searchParams = request.nextUrl.searchParams;
    const { page, limit } = getPaginationParams(searchParams);
    const type = searchParams.get("type");
    const isPublic = searchParams.get("isPublic");

    const where: any = {};
    if (type) where.type = type;
    if (isPublic) where.isPublic = isPublic;

    const skip = (page - 1) * limit;

    const { data, total } = await getAnnouncements({
      where,
      skip,
      limit,
    });
    return {
      message: t(translations.fetchSuccess),
      ...paginatedResponse(data, total, page, limit),
    };
  }, t);
}

export async function POST(request: NextRequest) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    await requirePermission(Permission.ANNOUNCEMENT_CREATE);
    const body = await request.json();

    const { image, type, imagePublicId } = body;
    if (!image || !type) {
      throw new ApiError(t(translations.allFiledRequired), 400);
    }

    const existingCount = await database.announcement.count({
      where: { type },
    });

    if (type === ImageType.BANNER && existingCount >= 5) {
      throw new ApiError(t(translations.limitBanner), 400);
    }

    if (type === ImageType.ANNOUNCEMENT && existingCount >= 1) {
      throw new ApiError(t(translations.limitAnnouncement), 400);
    }

    const newAnnouncement = await database.announcement.create({
      data: {
        image,
        imagePublicId,
        type,
      },
      select: { id: true },
    });

    revalidateTag("announcements", { expire: 0 });

    return {
      ...newAnnouncement,
      message: t(translations.createdSuccess),
    };
  }, t);
}
