import { ArticleStatus, Permission } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { translations } from "@/lib/translation";
import { NextRequest } from "next/server";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getArticleById } from "@/lib/getDataById";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { getTranslations } from "next-intl/server";
import { revalidateTag } from "next/cache";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    const { id } = await params;
    const session = await requirePermission(Permission.ARTICLE_UPDATE);
    const body = await request.json();

    if (!body.titleEN || !body.titleLA || !body.slug) {
      throw new ApiError(t(translations.allFiledRequired), 400);
    }

    const existingArticle = await getArticleById(id, {
      select: {
        publishedAt: true,
        coverImage: true,
        coverImagePublicId: true,
        contentImage: true,
        contentImagePublicId: true,
        slug: true,
      },
    });

    if (!existingArticle) {
      throw new ApiError(t(translations.notFound), 404);
    }

    const coverChanged =
      Boolean(body.coverImage) && body.coverImage !== existingArticle.coverImage;
    const contentImgChanged =
      Boolean(body.contentImage) &&
      body.contentImage !== existingArticle.contentImage;

    const safeProductIds: string[] = Array.isArray(body.productIds)
      ? body.productIds
      : [];

    let newPublishedAt = existingArticle.publishedAt;
    if (body.status === ArticleStatus.PUBLISHED && !existingArticle.publishedAt) {
      newPublishedAt = new Date();
    } else if (body.status === ArticleStatus.DRAFT) {
      newPublishedAt = null;
    }

    const updatedArticle = await database.article.update({
      where: { id },
      data: {
        slug: body.slug,
        titleEN: body.titleEN,
        titleLA: body.titleLA,
        contentEN: sanitizeRichHtml(body.contentEN),
        contentLA: sanitizeRichHtml(body.contentLA),
        coverImage: body.coverImage,
        coverImagePublicId: body.coverImagePublicId,
        contentImage: body.contentImage,
        contentImagePublicId: body.contentImagePublicId,
        type: body.type,
        status: body.status,
        publishedAt: newPublishedAt,
        updatedById: session.user.id,
        products: {
          set: safeProductIds.map((pid) => ({ id: pid })),
        },
      },
    });

    // Delete replaced Cloudinary images only after DB write succeeds
    if (coverChanged) {
      await deleteFromCloudinary(existingArticle.coverImagePublicId);
    }
    if (contentImgChanged) {
      await deleteFromCloudinary(existingArticle.contentImagePublicId);
    }

    revalidateTag("articles", { expire: 0 });
    revalidateTag(`article-${id}`, { expire: 0 });
    if (existingArticle.slug) {
      revalidateTag(`article-slug-${existingArticle.slug}`, { expire: 0 });
    }
    if (updatedArticle.slug) {
      revalidateTag(`article-slug-${updatedArticle.slug}`, { expire: 0 });
    }

    return {
      message: t(translations.updatedSuccess),
      data: updatedArticle,
    };
  }, t);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    const { id } = await params;
    await requirePermission(Permission.ARTICLE_DELETE);

    const existingArticle = await getArticleById(id, {
      select: {
        coverImagePublicId: true,
        contentImagePublicId: true,
        slug: true,
      },
    });

    if (!existingArticle) {
      throw new ApiError(t(translations.notFound), 404);
    }

    const deletedArticle = await database.article.delete({ where: { id } });

    // Delete Cloudinary images only after DB delete succeeds
    await Promise.all([
      deleteFromCloudinary(existingArticle.coverImagePublicId),
      deleteFromCloudinary(existingArticle.contentImagePublicId),
    ]);

    revalidateTag("articles", { expire: 0 });
    revalidateTag(`article-${id}`, { expire: 0 });
    if (existingArticle.slug) {
      revalidateTag(`article-slug-${existingArticle.slug}`, { expire: 0 });
    }

    return {
      message: t(translations.deletedSuccess),
      data: deletedArticle,
    };
  }, t);
}
