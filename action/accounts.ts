"use server";

import { BooleanState, Permission, Role } from "@/generated/prisma/enums";
import { ApiError } from "@/lib/api-error";
import { handleAction } from "@/lib/handleAction";
import { database } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requirePermission";
import { translations } from "@/lib/translation";
import bcrypt from "bcryptjs";
import { getTranslations } from "next-intl/server";
import { revalidateTag } from "next/cache";

const SAFE_USER_SELECT = {
  id: true,
  userName: true,
  fullName: true,
  role: true,
  isActive: true,
} as const;

const VALID_PERMISSIONS = new Set<string>(Object.values(Permission));

function parsePermissions(
  permissionsString: string | undefined,
  t: (key: string) => string,
): Permission[] {
  if (!permissionsString) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(permissionsString);
  } catch {
    throw new ApiError(t(translations.notFound), 400);
  }
  if (!Array.isArray(parsed)) {
    throw new ApiError(t(translations.notFound), 400);
  }
  return parsed.filter(
    (p): p is Permission => typeof p === "string" && VALID_PERMISSIONS.has(p),
  );
}

export async function createAccount(prevState: any, data: FormData) {
  const t = await getTranslations();
  return handleAction(
    async () => {
      await requireAdmin();

      const userName = data.get("userName")?.toString()?.trim()?.toLowerCase();
      const fullName = data.get("fullName")?.toString()?.trim();
      const password = data.get("password")?.toString();
      const confirmPassword = data.get("confirmPassword")?.toString();
      const role = data.get("role")?.toString();
      const permissionsString = data.get("permissions")?.toString();

      if (!userName || !fullName || !password || !role) {
        throw new ApiError(t(translations.allFiledRequired), 400);
      }

      if (!/^[a-zA-Z0-9._-]+$/.test(userName) || userName.length < 3) {
        throw new ApiError(t(translations.invalidLogin), 400);
      }

      if (password.length < 6) {
        throw new ApiError(t(translations.passwordLength), 400);
      }

      if (confirmPassword && password !== confirmPassword) {
        throw new ApiError(t(translations.passwordMisMatch), 400);
      }

      if (!Object.values(Role).includes(role as Role) || role === Role.USER) {
        throw new ApiError(t(translations.allFiledRequired), 400);
      }

      const existingUser = await database.user.findUnique({
        where: { userName },
        select: { id: true },
      });
      if (existingUser) {
        throw new ApiError(t(translations.duplicateData), 409);
      }

      const permissions = parsePermissions(permissionsString, t);
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await database.user.create({
        data: {
          userName,
          password: hashedPassword,
          fullName,
          role: role as Role,
          permissions,
        },
        select: SAFE_USER_SELECT,
      });

      revalidateTag("accounts", { expire: 0 });
      return newUser;
    },
    {
      successKey: t(translations.createdSuccess),
      errorKey: t(translations.createFailed),
    },
    t,
  );
}

export async function updateAccount(prevState: any, data: FormData) {
  const t = await getTranslations();
  return handleAction(
    async () => {
      await requireAdmin();

      const id = data.get("id")?.toString();
      const userName = data.get("userName")?.toString()?.trim()?.toLowerCase();
      const fullName = data.get("fullName")?.toString()?.trim();
      const role = data.get("role")?.toString();
      const permissionsString = data.get("permissions")?.toString();

      if (!id || !userName || !fullName || !role) {
        throw new ApiError(t(translations.allFiledRequired), 400);
      }

      if (!/^[a-zA-Z0-9._-]+$/.test(userName) || userName.length < 3) {
        throw new ApiError(t(translations.invalidLogin), 400);
      }

      if (!Object.values(Role).includes(role as Role) || role === Role.USER) {
        throw new ApiError(t(translations.allFiledRequired), 400);
      }

      const duplicateUser = await database.user.findFirst({
        where: { userName, NOT: { id } },
        select: { id: true },
      });
      if (duplicateUser) {
        throw new ApiError(t(translations.duplicateData), 409);
      }

      const permissions = parsePermissions(permissionsString, t);

      const updatedUser = await database.user.update({
        where: { id },
        data: {
          userName,
          fullName,
          role: role as Role,
          permissions,
        },
        select: SAFE_USER_SELECT,
      });

      revalidateTag("accounts", { expire: 0 });
      revalidateTag(`account-${id}`, { expire: 0 });
      return updatedUser;
    },
    {
      successKey: t(translations.updatedSuccess),
      errorKey: t(translations.updateFailed),
    },
    t,
  );
}

export async function activeAccount(id: string, status: BooleanState) {
  const t = await getTranslations();
  return handleAction(
    async () => {
      await requireAdmin();

      if (!Object.values(BooleanState).includes(status)) {
        throw new ApiError(t(translations.allFiledRequired), 400);
      }

      const updated = await database.user.update({
        where: { id },
        data: { isActive: status },
        select: SAFE_USER_SELECT,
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
