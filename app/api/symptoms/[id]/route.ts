import { Permission } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { handleApiAction } from "@/lib/handleApiAction";
import { database } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { translations } from "@/lib/translation";
import { getTranslations } from "next-intl/server";
import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({
    locale,
  });
  return handleApiAction(async () => {
    const { id } = await params;
    const body = await request.json();
    await requirePermission(Permission.SYMPTOM_UPDATE);

    const updated = await database.symptom.update({
      where: { id: id },
      data: {
        nameEN: body.nameEN,
        nameLA: body.nameLA,
      },
      select: { id: true },
    });

    revalidateTag("symptoms", { expire: 0 });
    revalidateTag(`symptom-${id}`, { expire: 0 });
    revalidateTag("products", { expire: 0 });

    return { data: updated, message: t(translations.updatedSuccess) };
  }, t);
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({
    locale,
  });
  return handleApiAction(async () => {
    const { id } = await params;
    await requirePermission(Permission.SYMPTOM_DELETE);
    await database.symptom.delete({ where: { id: id } });

    revalidateTag("symptoms", { expire: 0 });
    revalidateTag(`symptom-${id}`, { expire: 0 });
    revalidateTag("products", { expire: 0 });

    return { message: t(translations.deletedSuccess) };
  }, t);
}
