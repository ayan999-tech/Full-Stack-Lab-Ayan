import { Link } from "react-router-dom";
import { categoryImages } from "../categoryImages.js";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import { safeImageUrl } from "../../../utils/safeImageUrl.js";

export function CategoryCard({ category, count }) {
  const image =
    safeImageUrl(category.imageUrl) ||
    safeImageUrl(categoryImages[category.name.toLowerCase()]) ||
    IMAGE_FALLBACK;
  return (
    <div className="col-6 col-md-4 col-lg-2">
      <Link
        className="category-card d-block rounded-4"
        to={`/categories/${encodeURIComponent(category.name)}`}
      >
        <img
          src={image}
          alt={`${category.name} collection`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = IMAGE_FALLBACK;
          }}
        />
        <div className="category-overlay">
          <strong>{category.name}</strong>
          <small>
            {count === undefined
              ? "Explore collection"
              : `${count} ${count === 1 ? "piece" : "pieces"}`}
          </small>
        </div>
      </Link>
    </div>
  );
}

export function CategoryGrid({ categories, counts = {} }) {
  return (
    <div className="row g-3">
      {categories.map((category) => (
        <CategoryCard
          key={category.id ?? category.name}
          category={category}
          count={counts[category.name]}
        />
      ))}
    </div>
  );
}
