import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  TrendingUp,
  TrendingDown,
  Tag,
  X,
} from "lucide-react";
import type { FormEvent } from "react";
import type { Category, CategoryType } from "../types/category.types";
import { categoryService } from "../services/category.service";
import { getErrorMessage } from "../utils/error";
import { useTheme } from "../contexts/ThemeContext";

function CategoriesPage() {
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(
    null,
  );

  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    type: "expense" as CategoryType,
    color: "#16A34A",
  });

  const inputClass = `w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition-colors focus:border-[#84CC16] ${
    isDark
      ? "border-gray-700 bg-[#24332C] text-white placeholder:text-gray-500"
      : "border-gray-200 bg-white text-[#17231F] placeholder:text-gray-400"
  }`;

  const labelClass = `mb-2 block text-sm font-medium ${
    isDark ? "text-gray-300" : "text-gray-700"
  }`;

  const cardClass = `rounded-xl border p-5 transition-colors ${
    isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
  }`;

  const messageClass = `rounded-lg border px-4 py-3 text-sm ${
    hasError
      ? isDark
        ? "border-red-900 bg-red-950/40 text-red-400"
        : "border-red-200 bg-red-50 text-red-700"
      : isDark
        ? "border-green-900 bg-green-950/40 text-green-400"
        : "border-green-200 bg-green-50 text-green-700"
  }`;

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await categoryService.getAll();

        if (isMounted) {
          setCategories(data);
        }
      } catch (error) {
        if (isMounted) {
          setHasError(true);
          setMessage(getErrorMessage(error, "Unable to load categories."));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch = category.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType = typeFilter === "all" || category.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [categories, search, typeFilter]);

  const incomeCount = categories.filter(
    (category) => category.type === "income",
  ).length;

  const expenseCount = categories.filter(
    (category) => category.type === "expense",
  ).length;

  function resetForm() {
    setFormData({
      name: "",
      type: "expense",
      color: "#16A34A",
    });
    setEditingCategoryId(null);
  }

  function handleOpenAddModal() {
    resetForm();
    setIsModalOpen(true);
  }

  function handleEditCategory(category: Category) {
    setEditingCategoryId(category.id);
    setFormData({
      name: category.name,
      type: category.type,
      color: category.color,
    });
    setIsModalOpen(true);
  }

  async function handleSaveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setMessage("");

    try {
      if (editingCategoryId !== null) {
        const updatedCategory = await categoryService.update(
          editingCategoryId,
          formData,
        );

        setCategories((previous) =>
          previous.map((category) =>
            category.id === editingCategoryId ? updatedCategory : category,
          ),
        );

        setMessage("Category updated successfully.");
      } else {
        const newCategory = await categoryService.create(formData);

        setCategories((previous) => [...previous, newCategory]);

        setMessage("Category created successfully.");
      }

      setHasError(false);
      resetForm();
      setIsModalOpen(false);
    } catch (error) {
      setHasError(true);
      setMessage(getErrorMessage(error, "Unable to save category."));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    setDeletingCategoryId(id);
    setMessage("");

    try {
      await categoryService.remove(id);

      setCategories((previous) =>
        previous.filter((category) => category.id !== id),
      );

      setHasError(false);
      setMessage("Category deleted successfully.");
    } catch (error) {
      setHasError(true);

      const response = (
        error as {
          response?: {
            status?: number;
          };
        }
      ).response;

      if (response?.status === 409) {
        setMessage(
          "This category cannot be deleted because it is used by one or more transactions.",
        );
      } else {
        setMessage(getErrorMessage(error, "Unable to delete category."));
      }
    } finally {
      setDeletingCategoryId(null);
    }
  }

  function handleCloseModal() {
    resetForm();
    setIsModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleOpenAddModal}
          className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
            isDark
              ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
              : "bg-[#17231F] text-white hover:bg-[#263A32]"
          }`}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {message && (
        <div className={`${messageClass} flex items-center justify-between`}>
          <p>{message}</p>

          <button
            type="button"
            onClick={() => setMessage("")}
            className="ml-4 font-medium hover:opacity-70"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Categories</p>
            <Tag size={20} className="text-gray-400" />
          </div>

          <p
            className={`mt-3 text-2xl font-bold ${
              isDark ? "text-white" : "text-[#17231F]"
            }`}
          >
            {categories.length}
          </p>
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Income Categories</p>
            <TrendingUp size={20} className="text-green-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-green-600">
            {incomeCount}
          </p>
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Expense Categories</p>
            <TrendingDown size={20} className="text-orange-500" />
          </div>

          <p className="mt-3 text-2xl font-bold text-orange-500">
            {expenseCount}
          </p>
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className={`${inputClass} sm:w-auto`}
          >
            <option value="all">All Categories</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading categories...
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className={`flex items-center justify-between rounded-xl border p-4 transition ${
                  isDark
                    ? "border-gray-700 hover:border-gray-500"
                    : "border-gray-100 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <Tag size={20} style={{ color: category.color }} />
                  </div>

                  <div>
                    <h3
                      className={`font-semibold ${
                        isDark ? "text-white" : "text-[#17231F]"
                      }`}
                    >
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {category.type}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => handleEditCategory(category)}
                    title="Edit category"
                    className={`rounded-lg p-2 text-gray-400 transition ${
                      isDark
                        ? "hover:bg-blue-500/10 hover:text-blue-400"
                        : "hover:bg-blue-50 hover:text-blue-500"
                    }`}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(category.id)}
                    disabled={deletingCategoryId === category.id}
                    title="Delete category"
                    className={`rounded-lg p-2 text-gray-400 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      isDark
                        ? "hover:bg-red-500/10 hover:text-red-400"
                        : "hover:bg-red-50 hover:text-red-500"
                    }`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredCategories.length === 0 && (
          <div className="py-12 text-center">
            <Tag size={32} className="mx-auto text-gray-300" />

            <p
              className={`mt-3 text-sm font-medium ${
                isDark ? "text-gray-300" : "text-gray-600"
              }`}
            >
              No categories found
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Try another search or filter.
            </p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className={`w-full max-w-md rounded-xl p-6 shadow-xl ${
              isDark ? "bg-[#17231F]" : "bg-white"
            }`}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2
                className={`text-lg font-bold ${
                  isDark ? "text-white" : "text-[#17231F]"
                }`}
              >
                {editingCategoryId !== null
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>

              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close modal"
                className={`rounded-lg p-2 text-gray-400 transition ${
                  isDark ? "hover:bg-[#24332C]" : "hover:bg-gray-100"
                }`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className={labelClass}>Category Name</label>

                <input
                  type="text"
                  required
                  maxLength={40}
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      name: event.target.value,
                    })
                  }
                  placeholder="e.g. Shopping"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Category Type</label>

                <select
                  value={formData.type}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      type: event.target.value as CategoryType,
                    })
                  }
                  className={inputClass}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Category Color</label>

                <input
                  type="color"
                  value={formData.color}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      color: event.target.value,
                    })
                  }
                  className={`h-11 w-full cursor-pointer rounded-lg border p-1 ${
                    isDark ? "border-gray-700 bg-[#24332C]" : "border-gray-200"
                  }`}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                  className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${
                    isDark
                      ? "border-gray-700 text-gray-300 hover:bg-[#24332C]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isDark
                      ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
                      : "bg-[#17231F] text-white hover:bg-[#263A32]"
                  }`}
                >
                  {isSaving
                    ? "Saving..."
                    : editingCategoryId !== null
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoriesPage;
