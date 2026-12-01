import { BooleanState, Permission } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { translations } from "@/lib/translation";
import { NextRequest } from "next/server";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getProductById } from "@/lib/getDataById";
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
    const session = await requirePermission(Permission.PRODUCT_UPDATE);
    const updatedById = session.user.id;
    const body = await request.json();

    // Status-only toggle (only isActive provided, no full product payload)
    if (body.isActive && !body.nameEN && !body.nameLA && !body.sku) {
      const updatedStatus = await database.product.update({
        where: { id },
        data: { isActive: body.isActive, updatedById },
        select: { id: true, slug: true, isActive: true },
      });

      revalidateTag("products", { expire: 0 });
      revalidateTag(`product-${id}`, { expire: 0 });
      if (updatedStatus.slug) {
        revalidateTag(`product-slug-${updatedStatus.slug}`, { expire: 0 });
      }

      return { ...updatedStatus, message: t(translations.updatedSuccess) };
    }

    const existingProduct = await getProductById(id, {
      select: { productImage: true, productImagePublicId: true, slug: true },
    });

    if (!existingProduct) {
      throw new ApiError(t(translations.notFound), 404);
    }

    const symptomIds: string[] = Array.isArray(body.symptomIds)
      ? body.symptomIds
      : [];

    const imageChanged =
      Boolean(body.productImage) &&
      body.productImage !== existingProduct.productImage;

    const updated = await database.product.update({
      where: { id },
      data: {
        nameEN: body.nameEN,
        nameLA: body.nameLA,
        sku: body.sku,
        slug: body.slug,
        dosage: body.dosage,
        packaging: body.packaging,
        genericName: body.genericName,
        category: body.category,
        categorySub: body.categorySub,
        isPrescription: body.isPrescription || BooleanState.FALSE,
        indicationLA: sanitizeRichHtml(body.indicationLA),
        indicationEN: sanitizeRichHtml(body.indicationEN),
        administrationLA: sanitizeRichHtml(body.administrationLA),
        administrationEN: sanitizeRichHtml(body.administrationEN),
        productImage: body.productImage,
        productImagePublicId: body.productImagePublicId,
        updatedById,
        symptoms: {
          set: symptomIds.map((sid) => ({ id: sid })),
        },
      },
      select: { id: true, slug: true },
    });

    // Delete old image only after DB write succeeds
    if (imageChanged) {
      await deleteFromCloudinary(existingProduct.productImagePublicId);
    }

    revalidateTag("products", { expire: 0 });
    revalidateTag(`product-${id}`, { expire: 0 });
    if (existingProduct.slug) {
      revalidateTag(`product-slug-${existingProduct.slug}`, { expire: 0 });
    }
    if (updated.slug) {
      revalidateTag(`product-slug-${updated.slug}`, { expire: 0 });
    }

    return { data: updated, message: t(translations.updatedSuccess) };
  }, t);
}
