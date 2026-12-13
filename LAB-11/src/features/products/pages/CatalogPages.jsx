import { useMemo } from "react";
import { useLocation, useParams, Link } from "react-router-dom";
import { useProducts, useCategories } from "../hooks/useCatalog.js";
import { filterAndSortProducts } from "../productModel.js";
import { ProductGrid } from "../components/ProductCard.jsx";
import { CategoryGrid } from "../../categories/components/CategoryCard.jsx";
import { Breadcrumbs } from "../../../components/common/Breadcrumbs.jsx";
import {
  ErrorState,
  EmptyState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

function CatalogShell({
  eyebrow,
  title,
  products,
  loading,
  error,
  retry,
  filters = {},
  categories = [],
  clearTo = "/shop",
}) {
  const items = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters],
  );
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} retry={retry} />;
  const invalidPriceRange =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);
  return (
    <section className="section-pad pt-4">
      <div className="container">
        <header className="catalog-heading mb-4">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="h2 text-teal mt-2">{title}</h1>
          <p className="text-slate mb-0">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </p>
        </header>
        <CatalogControls
          filters={filters}
          categories={categories}
          clearTo={clearTo}
        />
        <div className="mt-4">
          {invalidPriceRange ? (
            <p className="alert alert-warning" role="alert">
              Minimum price must be less than or equal to maximum price.
            </p>
          ) : items.length ? (
            <ProductGrid products={items} />
          ) : (
            <EmptyState title="No pieces match these filters" />
          )}
        </div>
      </div>
    </section>
  );
}

function CatalogControls({ filters, categories = [], clearTo = "/shop" }) {
  return (
    <form className="catalog-controls" method="get">
      <label>
        Search
        <input
          className="form-control"
          type="search"
          name="q"
          defaultValue={filters.q || ""}
          placeholder="Search products"
        />
      </label>
      <label>
        Category
        <select
          className="form-select"
          name="category"
          defaultValue={filters.category || ""}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id ?? category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Minimum price
        <input
          className="form-control"
          type="number"
          min="0"
          step="0.01"
          name="minPrice"
          defaultValue={filters.minPrice || ""}
        />
      </label>
      <label>
        Maximum price
        <input
          className="form-control"
          type="number"
          min="0"
          step="0.01"
          name="maxPrice"
          defaultValue={filters.maxPrice || ""}
        />
      </label>
      <label>
        Sort
        <select
          className="form-select"
          name="sort"
          defaultValue={filters.sort || "featured"}
        >
          <option value="featured">Featured</option>
          <option value="name">Name</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="newest">Recently added</option>
        </select>
      </label>
      <label className="form-check catalog-check">
        <input
          className="form-check-input"
          type="checkbox"
          name="inStock"
          value="true"
          defaultChecked={filters.inStock}
        />{" "}
        In stock
      </label>
      <label className="form-check catalog-check">
        <input
          className="form-check-input"
          type="checkbox"
          name="featured"
          value="true"
          defaultChecked={filters.featured}
        />{" "}
        Featured
      </label>
      <button className="btn btn-brand" type="submit">
        Apply filters
      </button>
      <Link className="btn btn-outline-brand" to={clearTo}>
        Clear filters
      </Link>
    </form>
  );
}

export function ShopPage() {
  const catalog = useProducts();
  const categories = useCategories();
  const params = new URLSearchParams(useLocation().search);
  const filters = {
    q: params.get("q") || "",
    category: params.get("category") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    inStock: params.get("inStock") === "true",
    featured: params.get("featured") === "true",
    sort: ["featured", "name", "price-asc", "price-desc", "newest"].includes(
      params.get("sort"),
    )
      ? params.get("sort")
      : "featured",
  };
  return (
    <CatalogShell
      eyebrow="Made to keep"
      title="Shop the collection"
      products={catalog.data}
      loading={catalog.status === "loading" || categories.status === "loading"}
      error={catalog.error || categories.error}
      retry={catalog.error ? catalog.retry : categories.retry}
      filters={filters}
      categories={categories.data}
    />
  );
}

export function NewArrivalsPage() {
  const catalog = useProducts();
  const dated = catalog.data.filter(
    (item) => item.createdAt && Number.isFinite(Date.parse(item.createdAt)),
  );
  const products = dated.length
    ? dated
    : catalog.data.filter((item) => item.isFeatured);
  const title = dated.length ? "Recently added" : "A curated edit";
  return (
    <>
      <div className="editorial-banner">
        <div className="container py-5">
          <span className="eyebrow">The new edit</span>
          <h1 className="h2 text-teal mt-2">{title}</h1>
          <p className="text-slate">
            Thoughtfully selected pieces from the current catalog.
          </p>
        </div>
      </div>
      <CatalogShell
        eyebrow="Considered essentials"
        title="Explore the edit"
        products={products}
        loading={catalog.status === "loading"}
        error={catalog.error}
        retry={catalog.retry}
        filters={{ sort: dated.length ? "newest" : "featured" }}
      />
    </>
  );
}

export function CategoriesPage() {
  const categories = useCategories();
  const catalog = useProducts();
  if (categories.status === "loading" || catalog.status === "loading")
    return <LoadingState label="Loading categories" />;
  if (categories.status === "error")
    return <ErrorState error={categories.error} retry={categories.retry} />;
  if (catalog.status === "error")
    return <ErrorState error={catalog.error} retry={catalog.retry} />;
  const counts = Object.fromEntries(
    categories.data.map((category) => [
      category.name,
      catalog.data.filter(
        (product) =>
          product.category.toLowerCase() === category.name.toLowerCase(),
      ).length,
    ]),
  );
  return (
    <section className="section-pad">
      <div className="container">
        <span className="eyebrow">Shop by feeling</span>
        <h1 className="h2 text-teal mt-2 mb-4">Find your next favorite.</h1>
        {categories.data.length ? (
          <CategoryGrid categories={categories.data} counts={counts} />
        ) : (
          <EmptyState title="No categories are available yet" />
        )}
      </div>
    </section>
  );
}

export function CategoryPage() {
  const { categoryName = "" } = useParams();
  let decoded = categoryName;
  try {
    decoded = decodeURIComponent(categoryName);
  } catch {
    // Keep the router-provided value for malformed, unknown paths.
  }
  const params = new URLSearchParams(useLocation().search);
  const catalog = useProducts();
  const categories = useCategories();
  if (catalog.status === "loading" || categories.status === "loading")
    return <LoadingState />;
  if (catalog.status === "error")
    return <ErrorState error={catalog.error} retry={catalog.retry} />;
  if (categories.status === "error")
    return <ErrorState error={categories.error} retry={categories.retry} />;
  const category = categories.data.find(
    (item) => item.name.toLowerCase() === decoded.toLowerCase(),
  );
  if (!category)
    return (
      <section className="container section-pad">
        <EmptyState title="Category not found">
          <Link to="/categories">Browse all categories</Link>
        </EmptyState>
      </section>
    );
  const products = catalog.data.filter(
    (item) => item.category.toLowerCase() === category.name.toLowerCase(),
  );
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Categories", to: "/categories" },
          { label: category.name },
        ]}
      />
      <CatalogShell
        eyebrow="Category collection"
        title={category.name}
        products={products}
        filters={{
          q: params.get("q") || "",
          category: category.name,
          minPrice: params.get("minPrice") || "",
          maxPrice: params.get("maxPrice") || "",
          inStock: params.get("inStock") === "true",
          featured: params.get("featured") === "true",
          sort: [
            "featured",
            "name",
            "price-asc",
            "price-desc",
            "newest",
          ].includes(params.get("sort"))
            ? params.get("sort")
            : "featured",
        }}
        categories={[category]}
        clearTo={`/categories/${encodeURIComponent(category.name)}`}
      />
    </>
  );
}
