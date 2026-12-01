import { NextRequest } from "next/server";
import { database } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { handleApiAction } from "@/lib/handleApiAction";
import { requireAuth } from "@/lib/requirePermission";
import { ApiError } from "@/lib/api-error";
import { translations } from "@/lib/translation";
import { getRequestLocale } from "@/lib/getRequestLocale";
import { getTranslations } from "next-intl/server";
import { revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  const locale = getRequestLocale(request);
  const t = await getTranslations({ locale });

  return handleApiAction(async () => {
    const session = await requireAuth();
    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      throw new ApiError(t(translations.allFiledRequired), 400);
    }

    if (typeof newPassword !== "string" || newPassword.trim().length < 6) {
      throw new ApiError(t(translations.passwordLength), 400);
    }

    const user = await database.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    if (!user || !user.password) {
      throw new ApiError(t(translations.notFound), 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new ApiError(t(translations.passwordMisMatch), 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const updated = await database.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword },
      select: { id: true },
    });

    revalidateTag("accounts", { expire: 0 });
    revalidateTag(`account-${session.user.id}`, { expire: 0 });

    return { message: t(translations.updatedSuccess), data: updated };
  }, t);
}
