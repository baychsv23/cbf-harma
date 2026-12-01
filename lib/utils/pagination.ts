export const addSequenceNumbers = <T>(
  data: T[],
  page: number,
  limit: number,
): (T & { stt: number })[] => {
  const skip = (page - 1) * limit;
  return data.map((item, index) => ({
    ...item,
    stt: skip + index + 1,
  }));
};

export const paginatedResponse = <T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
) => {
  const totalPages = Math.ceil(total / limit);
  return {
    success: true,
    data: addSequenceNumbers(data, page, limit),
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;
export const DEFAULT_PAGE = 1;

export function getPaginationParams(searchParams: URLSearchParams) {
  const rawPage = Number(searchParams.get("page"));
  const rawLimit = Number(searchParams.get("limit"));

  const page =
    Number.isFinite(rawPage) && rawPage >= 1
      ? Math.floor(rawPage)
      : DEFAULT_PAGE;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(MAX_LIMIT, Math.floor(rawLimit))
      : DEFAULT_LIMIT;

  return { page, limit };
}
