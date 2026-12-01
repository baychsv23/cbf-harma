"use server";

import bcrypt from "bcryptjs";
import { ApiError } from "@/lib/api-error";
import { handleAction } from "@/lib/handleAction";
import { requireAdmin } from "@/lib/requirePermission";
import { database } from "@/lib/prisma";
import { translations } from "@/lib/translation";
import { getTranslations } from "next-intl/server";
import { revalidateTag } from "next/cache";

export async function resetPassword(id: string, newPassword: string) {
  const t = await getTranslations();
  return handleAction(
    async () => {
      await requireAdmin();

      if (typeof newPassword !== "string" || newPassword.trim().length < 6) {
        throw new ApiError(t(translations.passwordLength), 400);
      }

      const hashed = await bcrypt.hash(newPassword, 10);

      const updated = await database.user.update({
        where: { id },
        data: { password: hashed },
        select: { id: true, userName: true },
      });

      revalidateTag("accounts", { expire: 0 });
      revalidateTag(`account-${id}`, { expire: 0 });
      return updated;
    },
    {
      successKey: t(translations.updatedSuccess),
      errorKey: t(translations.updateFailed),
    },
    t,
  );
}
