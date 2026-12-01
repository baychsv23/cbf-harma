import { ArticleStatus, Permission } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { getArticles } from "@/lib/getData";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { translations } from "@/lib/translation";
import { getPaginationParams, paginatedResponse } from "@/lib/utils/pagination";
import { getTranslations } from "next-intl/server";
import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";

function getLaosYearMonth(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Vientiane",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === "year")?.value),
    month: Number(parts.find((p) => p.type === "month")?.value),
  };
}

export async function GET(request: NextRequest) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    await requirePermission(Permission.ARTICLE_VIEW);
    const searchParams = request.nextUrl.searchParams;
    const { page, limit } = getPaginationParams(searchParams);
    const title = searchParams.get("title");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));
    const where: any = {};

    if (title) {
      where.OR = [
        { titleEN: { contains: title, mode: "insensitive" } },
        { titleLA: { contains: title, mode: "insensitive" } },
      ];
    }

    if (status) where.status = status;
    if (type) where.type = type;
    if (year) where.year = year;
    if (month) where.month = month;

    const skip = (page - 1) * limit;

    const sortField = searchParams.get("sortField");
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    let orderBy: any;
    if (sortField === "title") {
      orderBy = locale === "lo" ? { titleLA: sortOrder } : { titleEN: sortOrder };
    } else if (sortField === "type") {
      orderBy = { type: sortOrder };
    } else if (sortField === "status") {
      orderBy = { status: sortOrder };
    } else if (sortField === "publishedAt") {
      orderBy = { publishedAt: sortOrder };
    } else if (sortField === "views") {
      orderBy = { views: sortOrder };
    } else {
      orderBy = { createdAt: "desc" };
    }

    const { data, total } = await getArticles({
      where,
      skip,
      limit,
      include: {
        products: { select: { id: true, nameEN: true, nameLA: true } },
        createdBy: { select: { fullName: true } },
        updatedBy: { select: { fullName: true } },
      },
      orderBy,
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
    const session = await requirePermission(Permission.ARTICLE_CREATE);
    const body = await request.json();
    const creator = session.user.id;

    const {
      productIds,
      titleEN,
      titleLA,
      slug,
      contentEN,
      contentLA,
      status,
      type,
      coverImage,
      coverImagePublicId,
      contentImage,
      contentImagePublicId,
    } = body;

    if (!titleEN || !titleLA || !slug) {
      throw new ApiError(t(translations.allFiledRequired), 400);
    }

    const now = new Date();
    const { year, month } = getLaosYearMonth(now);
    const safeProductIds: string[] = Array.isArray(productIds) ? productIds : [];

    const newArticle = await database.article.create({
      data: {
        slug,
        titleEN,
        titleLA,
        contentEN: sanitizeRichHtml(contentEN),
        contentLA: sanitizeRichHtml(contentLA),
        coverImage,
        coverImagePublicId,
        contentImage,
        contentImagePublicId,
        type,
        status,
        publishedAt: status === ArticleStatus.PUBLISHED ? now : null,
        year,
        month,
        createdById: creator,
        products: {
          connect: safeProductIds.map((id) => ({ id })),
        },
      },
      select: { id: true },
    });

    revalidateTag("articles", { expire: 0 });

    return {
      ...newArticle,
      message: t(translations.createdSuccess),
    };
  }, t);
}
