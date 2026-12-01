import {
  Announcement,
  Article,
  Product,
  Symptom,
  User,
} from "@/generated/prisma/client";
import { database } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

interface GetDataParams<T = any> {
  where?: T;
  skip?: number;
  limit?: number;
  include?: any;
  select?: any;
  orderBy?: any;
}

const CACHE_TTL_SECONDS = 3600;

async function getData<T>(
  model: any,
  { where, skip, limit, include, select, orderBy }: GetDataParams,
): Promise<{ data: T[]; total: number }> {
  const query: any = {
    where,
    skip,
    take: limit,
  };

  // Prisma rule: select OR include (not both)
  if (select) {
    query.select = select;
  } else if (include) {
    query.include = include;
  }

  if (orderBy) {
    query.orderBy = orderBy;
  }

  const [data, total] = await Promise.all([
    model.findMany(query),
    model.count({ where }),
  ]);

  return { data, total };
}

function cachedList<T>(
  model: any,
  keyPrefix: string,
  tag: string,
  params: GetDataParams,
): Promise<{ data: T[]; total: number }> {
  // Skip cache on arbitrary free-text search queries to prevent unbounded cache growth
  if (params?.where?.OR) {
    return getData<T>(model, params);
  }

  const serialized = JSON.stringify(params || {});
  return unstable_cache(
    async () => getData<T>(model, params),
    [keyPrefix, serialized],
    { tags: [tag], revalidate: CACHE_TTL_SECONDS },
  )();
}

export const getProducts = (params: GetDataParams) =>
  cachedList<Product>(database.product, "products-list", "products", params);

export const getArticles = (params: GetDataParams) =>
  cachedList<Article>(database.article, "articles-list", "articles", params);

export const getSymptoms = (params: GetDataParams) =>
  cachedList<Symptom>(database.symptom, "symptoms-list", "symptoms", params);

export const getAnnouncements = (params: GetDataParams) =>
  cachedList<Announcement>(
    database.announcement,
    "announcements-list",
    "announcements",
    params,
  );

export const getAccounts = (params: GetDataParams) =>
  cachedList<User>(database.user, "accounts-list", "accounts", params);
