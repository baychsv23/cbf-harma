// lib/auth/requirePermission.ts
import { getServerSession } from "next-auth";
import { Permission, Role } from "@/generated/prisma/enums";
import { authOptions } from "./auth";
import { getTranslations } from "next-intl/server";
import { ApiError } from "./api-error";
import { translations } from "./translation";

export function checkPermission(
  userPermissions: Permission[] = [],
  required: Permission
): boolean {
  if (!userPermissions || !Array.isArray(userPermissions)) return false;
  return userPermissions.includes(required);
}

export async function getAuth() {
  return await getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await getAuth();
  if (!session || !session.user?.id) {
    const t = await getTranslations();
    throw new ApiError(t(translations.unauthorized), 401);
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if (session.user?.role !== Role.ADMIN) {
    const t = await getTranslations();
    throw new ApiError(t(translations.forbidden), 403);
  }
  return session;
}

export async function requirePermission(...requiredPermissions: Permission[]) {
  const session = await requireAuth();

  const userRole = session.user?.role;
  if (userRole === Role.ADMIN) {
    return session;
  }

  const userPermissions = (session.user?.permissions as Permission[]) || [];

  const hasPermission = requiredPermissions.some((perm) =>
    checkPermission(userPermissions, perm)
  );

  if (!hasPermission) {
    const t = await getTranslations();
    throw new ApiError(t(translations.forbidden), 403);
  }

  return session;
}



