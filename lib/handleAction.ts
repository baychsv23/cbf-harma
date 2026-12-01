"use server";

import { ApiError } from "./api-error";
import { logger } from "./logger";
import { translations } from "./translation";

export async function handleAction<T>(
  action: () => Promise<T>,
  messages?: { successKey?: string; errorKey?: string },
  t?: (key: string) => string,
) {
  try {
    const result = await action();

    return {
      success: true,
      message: messages?.successKey || "",
      data: result,
    };
  } catch (err: any) {
    logger.error("Server Action Error:", err);

    if (err instanceof ApiError) {
      return { success: false, message: err.message };
    }

    if (t) {
      if (err?.code === "P2002") {
        return { success: false, message: t(translations.duplicateData) };
      }
      if (err?.code === "P2025") {
        return { success: false, message: t(translations.notFound) };
      }
      if (err?.code === "P2003") {
        return { success: false, message: t(translations.relatedRecord) };
      }
    }

    // Never leak raw internal error messages to client
    return {
      success: false,
      message: messages?.errorKey || (t ? t(translations.unknown) : "Error"),
    };
  }
}
