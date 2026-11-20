import { NextResponse } from "next/server";
import { translations } from "./translation";
import { Prisma } from "@/generated/prisma/client";
import { logger } from "./logger";
import { ApiError } from "./api-error";
import { getTranslations } from "next-intl/server";

type ApiHandler<T> = () => Promise<T>;

export async function handleApiAction<T>(
  handler: ApiHandler<T>,
  t?: (key: string) => string,
  enableCache: boolean = false
) {
  try {
    const result = (await handler()) as any;
    const message = result?.message;
    const data = result?.data !== undefined ? result.data : result;
    const pagination =
      result?.pagination !== undefined ? result.pagination : null;

    const response = NextResponse.json({
      success: true,
      data: data,
      ...(pagination && { pagination }),
      ...(message && { message }),
    });

    if (enableCache) {
      response.headers.set(
        "Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400",
      );
    }

    return response;
  } catch (error: any) {
    logger.error("API Error Log:", error);
    const status = error.status;
    const message = error.message;

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const translate = t || (await getTranslations());
      switch (error.code) {
        case "P2002":
          return NextResponse.json(
            { success: false, error: translate(translations.duplicateData) },
            { status: 409 },
          );
        case "P2025":
          return NextResponse.json(
            { success: false, error: translate(translations.notFound) },
            { status: 404 },
          );
        case "P2003":
          return NextResponse.json(
            { success: false, error: translate(translations.relatedRecord) },
            { status: 400 },
          );
      }
    }

    if (error instanceof ApiError || (status && typeof status === "number")) {
      return NextResponse.json(
        { success: false, error: message },
        { status: status || 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}
