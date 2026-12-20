import { Link } from "react-router-dom";
import { CategoryGrid } from "../../categories/components/CategoryCard.jsx";
import { ProductGrid } from "../../products/components/ProductCard.jsx";
import { EmptyState } from "../../../components/feedback/DataState.jsx";
import { IMAGE_FALLBACK } from "../../../config/assets.js";

export function CategoryShowcase({ categories, products }) {
  const counts = Object.fromEntries(
    categories.map((category) => [
      category.name,
      products.filter(
        (product) =>
          product.category.toLowerCase() === category.name.toLowerCase(),
      ).length,
    ]),
  );
  return (
    <section className="section-pad pb-0">
      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="eyebrow">Shop by feeling</span>
            <h2 className="mt-2 mb-0">Find your next favorite.</h2>
          </div>
          <Link className="text-teal fw-bold" to="/categories">
            View all ↗
          </Link>
        </div>
        <CategoryGrid categories={categories.slice(0, 6)} counts={counts} />
      </div>
    </section>
  );
}

export function FeaturedCollection({ products }) {
  const featured = products.find((product) => product.isFeatured);
  return (
    <section className="section-pad">
      <div className="container">
        <div className="featured-card rounded-4 overflow-hidden">
          <div className="row g-0 align-items-stretch">
            <div className="col-lg-6">
              <img
                src={
                  featured?.imageUrl ||
                  "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1100&q=86"
                }
                alt={featured?.name || "A thoughtfully arranged workspace"}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = IMAGE_FALLBACK;
                }}
              />
            </div>
            <div className="col-lg-6 d-flex align-items-center">
              <div className="feature-copy">
                <span className="eyebrow">The new edit</span>
                <h2 className="text-teal mt-3">
                  {featured?.name || "A considered collection"}
                </h2>
                <p className="mt-3">
                  {featured?.description ||
                    "A thoughtful collection of everyday essentials selected to make your routines feel lighter, clearer, and more yours."}
                </p>
                {featured && (
                  <div className="mb-4">
                    <strong className="price fs-4">
                      ${featured.price.toFixed(2)}
                    </strong>
                  </div>
                )}
                <Link
                  to={
                    featured
                      ? `/products/${encodeURIComponent(featured.id)}`
                      : "/shop"
                  }
                  className="btn btn-brand"
                >
                  {featured ? "View this piece ↗" : "Explore the collection ↗"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PopularProducts({ products }) {
  return (
    <section className="section-pad pt-0">
      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="eyebrow">Made to keep</span>
            <h2 className="mt-2 mb-0">Popular right now.</h2>
          </div>
          <Link className="text-teal fw-bold" to="/shop">
            Browse all ↗
          </Link>
        </div>
        {products.length ? (
          <ProductGrid products={products.slice(0, 8)} />
        ) : (
          <EmptyState title="The catalog is ready to grow" />
        )}
      </div>
    </section>
  );
}

export function MembershipBanner() {
  return (
    <section className="promo-strip py-5">
      <div className="container d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <span className="eyebrow">A calmer way to shop</span>
          <h2 className="mt-2 mb-1">Find things worth keeping.</h2>
          <p className="mb-0">
            Create an account when you’re ready to make your visit your own.
          </p>
        </div>
        <Link className="btn btn-brand" to="/signup">
          Create an account ↗
        </Link>
      </div>
    </section>
  );
}

export function EditorialSection() {
  return (
    <section className="section-pad">
      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="eyebrow">Our point of view</span>
            <h2 className="mt-2 mb-0">Good design, made for real life.</h2>
          </div>
          <Link className="text-teal fw-bold" to="/about">
            Read our story ↗
          </Link>
        </div>
        <div className="row g-4">
          {[
            "Useful things should feel good to use.",
            "Choose with care. Keep what works.",
            "Make everyday routines more considered.",
          ].map((copy) => (
            <div className="col-md-4" key={copy}>
              <article className="review-card">
                <p className="fs-5 fw-semibold mb-0">{copy}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
