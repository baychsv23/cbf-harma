-- CreateIndex
CREATE INDEX "Announcement_type_isPublic_createdAt_idx" ON "Announcement"("type", "isPublic", "createdAt");

-- CreateIndex
CREATE INDEX "Article_status_type_publishedAt_idx" ON "Article"("status", "type", "publishedAt");

-- CreateIndex
CREATE INDEX "Article_year_month_idx" ON "Article"("year", "month");

-- CreateIndex
CREATE INDEX "Product_isActive_category_views_idx" ON "Product"("isActive", "category", "views");

-- CreateIndex
CREATE INDEX "Product_isActive_nameEN_idx" ON "Product"("isActive", "nameEN");
