import { safeImageUrl } from "../../utils/safeImageUrl.js";

export function unwrapCollection(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  for (const key of [...keys, "data", "items", "results"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  throw new TypeError("The store returned an unexpected collection shape.");
}

export function normalizeProduct(product) {
  if (!product || typeof product !== "object")
    throw new TypeError("The store returned an invalid product.");
  const category =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;
  const id = product.id ?? product.productId;
  const name = product.name ?? product.title;
  if (
    id === undefined ||
    id === null ||
    typeof name !== "string" ||
    !name.trim()
  )
    throw new TypeError(
      "The store returned a product without its required identity fields.",
    );
  const rawStock = Number(product.stock ?? product.quantity ?? 0);
  return {
    ...product,
    id,
    name: name.trim(),
    category: category ?? product.categoryName ?? "Uncategorized",
    description: product.description ?? "",
    price: product.price == null ? Number.NaN : Number(product.price),
    stock: Number.isFinite(rawStock) && rawStock >= 0 ? rawStock : 0,
    imageUrl: safeImageUrl(product.imageUrl ?? product.image ?? ""),
    isFeatured: Boolean(product.isFeatured ?? product.featured),
  };
}

export function normalizeCategory(category) {
  if (!category || typeof category !== "object")
    throw new TypeError("The store returned an invalid category.");
  const id = category.id ?? category.categoryId;
  const name = category.name ?? category.title;
  if (
    id === undefined ||
    id === null ||
    typeof name !== "string" ||
    !name.trim()
  )
    throw new TypeError(
      "The store returned a category without its required identity fields.",
    );
  return {
    ...category,
    id,
    name: name.trim(),
  };
}

export function filterAndSortProducts(products, filters = {}) {
  const query = (filters.q || "").trim().toLocaleLowerCase();
  const category = (filters.category || "").toLocaleLowerCase();
  const min =
    filters.minPrice === "" || filters.minPrice == null
      ? null
      : Number(filters.minPrice);
  const max =
    filters.maxPrice === "" || filters.maxPrice == null
      ? null
      : Number(filters.maxPrice);
  let result = products.filter((item) => {
    const text =
      `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase();
    return (
      (!query || text.includes(query)) &&
      (!category || item.category.toLocaleLowerCase() === category) &&
      (min === null || item.price >= min) &&
      (max === null || item.price <= max) &&
      (!filters.inStock || item.stock > 0) &&
      (!filters.featured || item.isFeatured)
    );
  });
  const sort = filters.sort || "featured";
  if (sort === "name")
    result = [...result].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "featured")
    result = [...result].sort(
      (a, b) => Number(b.isFeatured) - Number(a.isFeatured),
    );
  if (sort === "price-asc")
    result = [...result].sort((a, b) => a.price - b.price);
  if (sort === "price-desc")
    result = [...result].sort((a, b) => b.price - a.price);
  if (sort === "newest")
    result = [...result].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
    );
  return result;
}

export function formatPrice(value) {
  if (!Number.isFinite(Number(value))) return "Price unavailable";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(Number(value));
}
