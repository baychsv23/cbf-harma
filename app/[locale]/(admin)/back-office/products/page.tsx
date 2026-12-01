"use client";
import { useEffect, useState } from "react";
import { Plus, Edit, Settings2, Pill, Stethoscope, Calendar } from "lucide-react";
import { formatDate } from "@/lib/formateData";
import Pagination from "@/components/ui-web/Pagination";
import { useAlert } from "@/app/hooks/useAlert";
import { useAuth } from "@/app/hooks/useAuth";
import { usePagination } from "@/app/hooks/usePagination";
import { useLocale, useTranslations } from "next-intl";
import { translations } from "@/lib/translation";
import {
  BooleanState,
  Category,
  CategorySub,
  Permission,
} from "@/generated/prisma/enums";

import ProductFormModal from "@/components/forms/ProductFormModal";
import { isEnglish } from "@/lib/utils/locale";
import { FilterActions } from "@/components/ui-web/FilterActions";
import { api } from "@/lib/axios";

export default function ProductPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { showConfirm, showProcessing } = useAlert();

  const { hasPermission } = useAuth();

  const [search, setSearch] = useState({
    name: "",
    category: "",
    categorySub: "",
    isActive: "",
  });
  const [allSymptoms, setAllSymptoms] = useState<any[]>([]);
  const [symptomPage, setSymptomPage] = useState(1);
  const [hasMoreSymptoms, setHasMoreSymptoms] = useState(true);
  const {
    items: products,
    pagination,
    loading,
    page,
    setPage,
    reloadData,
    applyFilters,
    clearFilters,
    filters,
  } = usePagination("/products", { sortField: "sku", sortOrder: "asc" });

  const fetchSymptoms = async (page: number) => {
    const { data } = await api.get(`/symptoms/list?page=${page}`);
    if (data.success) {
      setAllSymptoms((prev) =>
        page === 1 ? data.data : [...prev, ...data.data],
      );
      setHasMoreSymptoms(data.pagination.hasNext);
    }
  };
  // โหลดครั้งแรก
  useEffect(() => {
    fetchSymptoms(1);
  }, []);

  const handleLoadMoreSymptoms = () => {
    const nextPage = symptomPage + 1;
    setSymptomPage(nextPage);
    fetchSymptoms(nextPage);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: any) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (formData: any) => {
    showProcessing();
    try {
      if (selectedProduct) {
        await api.put(`/products/${selectedProduct.id}`, formData);
      } else {
        await api.post("/products", formData);
      }
      setIsModalOpen(false);
      reloadData();
    } catch {
      // Error alert handled by Axios interceptor
    }
  };

  const handleApplyFilters = () => {
    applyFilters({
      name: search.name,
      category: search.category,
      categorySub: search.categorySub,
      isActive: search.isActive,
      sortField: filters?.sortField,
      sortOrder: filters?.sortOrder,
    });
  };

  const handleClearFilters = () => {
    setSearch({ name: "", category: "", categorySub: "", isActive: "" });
    applyFilters({ sortField: "sku", sortOrder: "asc" });
  };

  const handleSort = (field: string) => {
    const isCurrentField = filters?.sortField === field;
    const newOrder = isCurrentField && filters?.sortOrder === "asc" ? "desc" : "asc";
    applyFilters({
      ...filters,
      sortField: field,
      sortOrder: newOrder,
    });
  };

  const renderSortIcon = (field: string) => {
    if (filters?.sortField !== field) {
      return <span className="text-slate-300 ml-1 text-xs">↕</span>;
    }
    return filters?.sortOrder === "asc" ? (
      <span className="text-emerald-600 font-bold ml-1 text-xs">▲</span>
    ) : (
      <span className="text-emerald-600 font-bold ml-1 text-xs">▼</span>
    );
  };
  // Helper to get enum translations or raw keys

  const handleActiveStatus = async (product: any) => {
    const nextStatus =
      product.isActive === BooleanState.TRUE
        ? BooleanState.FALSE
        : BooleanState.TRUE; // Fixed logic to toggle correctly

    const text = t(translations.MessageManageIsActive, {
      status: t(
        nextStatus === BooleanState.FALSE
          ? translations.inactive
          : translations.active,
      ),
      name: isEnglish(locale) ? product.nameEN : product.nameLA,
    });

    const confirm = await showConfirm(text);

    if (confirm) {
      showProcessing();
      try {
        await api.put(`/products/${product.id}`, { isActive: nextStatus });
        reloadData();
      } catch {
        // Error alert handled by Axios interceptor
      }
    }
  };
  return (
    <div className="p-8 max-w-350 mx-auto min-h-screen bg-slate-50">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <Pill className="text-primary" />{" "}
          {t(translations.Management, { name: t(translations.product) })}
        </h1>
        {hasPermission(Permission.PRODUCT_CREATE) && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95"
          >
            <Plus size={18} />{" "}
            {t(translations.Create, { name: t(translations.product) })}
          </button>
        )}
      </div>

      <div className="mb-8 bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          {t(translations.Filter, { name: t(translations.product) })}
        </h2>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-bold text-slate-500 ml-1">
              {t(translations.Name, { name: t(translations.product) })} /{" "}
              {t(translations.sku)}
            </label>
            <input
              type="text"
              placeholder={t(translations.SearchBy, {
                name: t(translations.name),
              })}
              value={search.name}
              onChange={(e) => setSearch({ ...search, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 ml-1">
              {t(translations.status)}
            </label>
            <select
              value={search.isActive}
              onChange={(e) =>
                setSearch({
                  ...search,
                  isActive: e.target.value,
                })
              }
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
            >
              <option value="">
                {t(translations.All, { name: t(translations.status) })}
              </option>
              <option value={BooleanState.TRUE}>
                {t(translations.active)}
              </option>
              <option value={BooleanState.FALSE}>
                {t(translations.inactive)}
              </option>
            </select>
          </div>
          {/* ค้นหาด้วยหมวดหมู่หลัก */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 ml-1">
              {t(translations.category)}
            </label>
            <select
              value={search.category}
              onChange={(e) =>
                setSearch({
                  ...search,
                  category: e.target.value,
                  categorySub: "",
                })
              }
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
            >
              <option value="">
                {t(translations.All, { name: t(translations.category) })}
              </option>
              {Object.values(Category).map((cat) => (
                <option key={cat} value={cat}>
                  {t(cat)}
                </option>
              ))}
            </select>
          </div>

          {/* ค้นหาด้วยหมวดหมู่ย่อย (แสดงเฉพาะเมื่อเลือก ANTIBIOTICS) */}
          {search.category === Category.ANTIBIOTICS && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 ml-1">
                {t(translations.subCategory)}
              </label>
              <select
                value={search.categorySub}
                onChange={(e) =>
                  setSearch({ ...search, categorySub: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all border-primary/30 bg-primary/5"
              >
                <option value="">
                  {t(translations.All, {
                    name: t(translations.antibioticGroup),
                  })}
                </option>
                {Object.values(CategorySub)
                  .filter((sub) => sub !== CategorySub.NONE)
                  .map((sub) => (
                    <option key={sub} value={sub}>
                      {t(sub)}
                    </option>
                  ))}
              </select>
            </div>
          )}
          <FilterActions
            onClear={handleClearFilters}
            onApply={handleApplyFilters}
          />
        </div>
      </div>

      {/* Table Redesign */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500">
                {t(translations.stt)}
              </th>
              <th
                onClick={() => handleSort("name")}
                className="px-6 py-4 text-xs font-bold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {t(translations.Info, { name: t(translations.product) })}
                  {renderSortIcon("name")}
                </div>
              </th>
              <th
                onClick={() => handleSort("category")}
                className="px-6 py-4 text-xs font-bold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {t(translations.category)}
                  {renderSortIcon("category")}
                </div>
              </th>
              <th
                onClick={() => handleSort("sku")}
                className="px-6 py-4 text-xs font-bold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {t(translations.sku)}
                  {renderSortIcon("sku")}
                </div>
              </th>
              <th
                onClick={() => handleSort("createdAt")}
                className="px-6 py-4 text-xs font-bold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {t(translations.createdAt)}
                  {renderSortIcon("createdAt")}
                </div>
              </th>
              <th
                onClick={() => handleSort("isActive")}
                className="px-6 py-4 text-xs font-bold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {t(translations.status)}
                  {renderSortIcon("isActive")}
                </div>
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500">
                {t(translations.actions)}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-10 text-center text-slate-400  items-center justify-center gap-2"
                >
                  {t(translations.noData)}
                </td>
              </tr>
            ) : (
              (products as any[]).map((product: any) => (
                <tr
                  key={product.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-6 py-4"> {product.stt.toString().padStart(2, "0")}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">
                      {isEnglish(locale) ? product.nameEN : product.nameLA}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Stethoscope size={12} /> {product.genericName} •{" "}
                      {product.dosage}
                    </div>
                    {product.isPrescription === BooleanState.TRUE && (
                      <span className="mt-1 inline-block text-[10px] bg-secondary-100 text-secondary-700 px-1.5 py-0.5 rounded border border-secondary-300 font-bold">
                        RX REQUIRED
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-700">
                      {t(product.category)}
                    </div>
                    {product.categorySub !== CategorySub.NONE ? (
                      <div className="text-xs text-primary">
                        {t(product.categorySub)}
                      </div>
                    ) : (
                      ""
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs font-mono bg-slate-100 px-2 py-1 rounded inline-block">
                      {product.sku}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      /{product.slug}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Calendar size={12} className="text-slate-400" />
                      {formatDate(product.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 ${
                        product.isActive === BooleanState.TRUE
                          ? "bg-secondary-100 text-secondary-700 border-secondary-300"
                          : "bg-red-100/50 text-red-600/70 border-red-200/50"
                      }`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${product.isActive === BooleanState.TRUE ? "bg-secondary-500" : "bg-red-300"}`}
                      ></div>
                      {t(
                        product.isActive === BooleanState.TRUE
                          ? translations.active
                          : translations.inactive,
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {hasPermission(Permission.PRODUCT_UPDATE) && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition shadow-sm"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleActiveStatus(product)}
                          className="p-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition shadow-sm"
                        >
                          <Settings2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-10 flex justify-center">
        {!loading && pagination.totalPages > 1 && (
          <Pagination
            pagination={pagination}
            page={page}
            setPage={setPage}
            loading={loading}
          />
        )}
      </div>
      <ProductFormModal
        t={t}
        local={locale}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveProduct}
        initialData={selectedProduct}
        allSymptoms={allSymptoms}
        onLoadMoreSymptoms={handleLoadMoreSymptoms} // ส่งฟังก์ชันไปให้ Modal
        hasMoreSymptoms={hasMoreSymptoms}
      />
    </div>
  );
}
