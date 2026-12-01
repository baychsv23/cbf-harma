import test from "node:test";
import assert from "node:assert/strict";
import {
  getPaginationParams,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_LIMIT,
} from "../lib/utils/pagination";
import { sanitizeRichHtml } from "../lib/sanitize";
import cloudinaryLoader from "../components/cloudinary-loader";
import { getAuthorizedBackofficeMenus } from "../lib/menu-config";
import { Permission, Role } from "../generated/prisma/enums";

test("getPaginationParams clamps invalid, negative, and huge values", () => {
  assert.deepEqual(getPaginationParams(new URLSearchParams("")), {
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
  });
  assert.deepEqual(
    getPaginationParams(new URLSearchParams("page=-5&limit=999999")),
    { page: 1, limit: MAX_LIMIT },
  );
  assert.deepEqual(
    getPaginationParams(new URLSearchParams("page=0&limit=-10")),
    { page: 1, limit: DEFAULT_LIMIT },
  );
  assert.deepEqual(
    getPaginationParams(new URLSearchParams("page=2.9&limit=50.7")),
    { page: 2, limit: 50 },
  );
});

test("sanitizeRichHtml strips XSS payloads while keeping safe Tiptap markup", () => {
  const dirty =
    '<p style="text-align:center">Hello</p>' +
    '<script>alert(1)</script>' +
    '<img src="https://example.com/a.jpg" onerror="alert(2)" />' +
    '<a href="javascript:alert(3)" target="_blank">Bad</a>' +
    '<a href="https://cbfpharma.la" target="_blank">Good</a>' +
    '<iframe src="https://evil.com/x"></iframe>' +
    '<iframe src="https://www.youtube.com/embed/abc123"></iframe>';

  const clean = sanitizeRichHtml(dirty);
  assert.ok(clean.includes('<p style="text-align:center">Hello</p>'));
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onerror"));
  assert.ok(!clean.includes("javascript:"));
  assert.ok(clean.includes('rel="noopener noreferrer"'));
  assert.ok(!clean.includes("evil.com"));
  assert.ok(clean.includes("https://www.youtube.com/embed/abc123"));
});

test("cloudinaryLoader guards local paths and transforms Cloudinary URLs", () => {
  assert.equal(
    cloudinaryLoader({ src: "/images/default.png", width: 400 }),
    "/images/default.png",
  );
  const res = cloudinaryLoader({
    src: "https://res.cloudinary.com/dmdzx9fep/image/upload/v1/cbf/med.jpg",
    width: 600,
    quality: 80,
  });
  assert.match(
    res,
    /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/f_auto,c_limit,w_600,q_80\/v1\/cbf\/med\.jpg$/,
  );
});

test("getAuthorizedBackofficeMenus keeps fixed order and hides adminOnly items", () => {
  const staffMenus = getAuthorizedBackofficeMenus(Role.EMPLOYEE, [
    Permission.ANNOUNCEMENT_VIEW,
    Permission.PRODUCT_VIEW,
  ]);
  assert.deepEqual(
    staffMenus.map((m) => m.href),
    ["/back-office", "/back-office/products", "/back-office/announcements"],
  );

  const adminMenus = getAuthorizedBackofficeMenus(Role.ADMIN, []);
  assert.ok(adminMenus.some((m) => m.href === "/back-office/accounts"));
  assert.ok(adminMenus.some((m) => m.children && m.children.length === 2));
});
