import { NextRequest } from "next/server";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { ApiError } from "@/lib/api-error";
import { translations } from "@/lib/translation";
import { Permission } from "@/generated/prisma/enums";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getAnnouncementById } from "@/lib/getDataById";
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
    await requirePermission(Permission.ANNOUNCEMENT_UPDATE);

    const { image, imagePublicId, isPublic } = await request.json();

    const record = await getAnnouncementById(id, {
      select: { image: true, imagePublicId: true },
    });
    if (!record) {
      throw new ApiError(t(translations.notFound), 404);
    }

    const imageChanged = Boolean(image) && image !== record.image;

    const updated = await database.announcement.update({
      where: { id },
      data: { image, imagePublicId, isPublic },
    });

    // Delete old image only when URL actually changed AND DB update succeeded
    if (imageChanged) {
      await deleteFromCloudinary(record.imagePublicId);
    }

    revalidateTag("announcements", { expire: 0 });
    revalidateTag(`announcement-${id}`, { expire: 0 });

    return {
      ...updated,
      message: t(translations.updatedSuccess),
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
    await requirePermission(Permission.ANNOUNCEMENT_DELETE);
    const { id } = await params;

    const record = await getAnnouncementById(id, {
      select: { image: true, imagePublicId: true },
    });
    if (!record) {
      throw new ApiError(t(translations.notFound), 404);
    }

    await database.announcement.delete({ where: { id } });

    // Delete Cloudinary image only after DB delete succeeds
    await deleteFromCloudinary(record.imagePublicId);

    revalidateTag("announcements", { expire: 0 });
    revalidateTag(`announcement-${id}`, { expire: 0 });

    return {
      id,
      message: t(translations.deletedSuccess),
    };
  }, t);
}
