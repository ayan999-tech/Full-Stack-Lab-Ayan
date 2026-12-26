import { useProducts, useCategories } from "../../products/hooks/useCatalog.js";
import { HeroBanner } from "../components/HeroBanner.jsx";
import {
  CategoryShowcase,
  EditorialSection,
  FeaturedCollection,
  MembershipBanner,
  PopularProducts,
} from "../components/HomeSections.jsx";
import {
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

export default function HomePage() {
  const products = useProducts();
  const categories = useCategories();
  return (
    <>
      <HeroBanner />
      {products.status === "error" ? (
        <ErrorState error={products.error} retry={products.retry} />
      ) : products.status === "loading" ? (
        <LoadingState label="Loading the catalog" />
      ) : (
        <>
          {categories.status === "error" ? (
            <ErrorState error={categories.error} retry={categories.retry} />
          ) : categories.status === "loading" ? (
            <LoadingState label="Loading categories" />
          ) : (
            <CategoryShowcase
              categories={categories.data}
              products={products.data}
            />
          )}
          <FeaturedCollection products={products.data} />
          <PopularProducts products={products.data} />
          <MembershipBanner />
          <EditorialSection />
        </>
      )}
    </>
  );
}
