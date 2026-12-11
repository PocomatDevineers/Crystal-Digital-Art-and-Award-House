import { useEffect, useState } from "react";
import { useSiteData } from "../../layout/siteDataProvider";
import { ALL_FILTER, categoryFilters } from "../../../utils/categories";
import { useInView } from "../../../hooks/useInView";
import { ProductCard } from "../Product/productCard";
import { CategoryPills } from "../../ui/categoryPills";
import { publicApi } from "../../../utils/api";
import type { Paginated } from "../../../utils/api";
import type { Product } from "../../../types/Product";

const PAGE_SIZE = 6;

// Home section showing a capped teaser of products from the DB: category pills
// (collapsed when the list is long) and up to PAGE_SIZE cards of the selected
// category, each linking to its /products/:slug page. It asks the API for just
// those few cards rather than downloading the whole catalogue — the full
// paginated collection lives on /products (the header's "View All Products"
// button).
export function FeaturedProducts() {
  const { ref, visible } = useInView();
  const { categories } = useSiteData();
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    publicApi
      .products({
        page: 1,
        limit: PAGE_SIZE,
        sort: "newest",
        cat: activeFilter === ALL_FILTER ? undefined : activeFilter,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setData({
          items: [],
          total: 0,
          page: 1,
          pageSize: PAGE_SIZE,
          totalPages: 0,
          uncategorizedCount: 0,
        });
        setError(
          err instanceof Error ? err.message : "Could not load products."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeFilter]);

  const filters = categoryFilters(categories, data?.uncategorizedCount ?? 0);
  const shown = data?.items ?? [];

  return (
    <div ref={ref}>
      {/* Filter pills — from the admin-managed category list */}
      <CategoryPills
        filters={filters}
        active={activeFilter}
        onSelect={setActiveFilter}
        className="mb-10"
      />

      {/* Product grid — up to 6 cards, 3 columns × 2 rows */}
      {error ? (
        <p className="text-center text-sm text-red-500 py-16">{error}</p>
      ) : loading ? (
        <p className="text-center text-sm text-gray-400 py-16">
          Loading products…
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} visible={visible} />
            ))}
          </div>

          {shown.length === 0 && (
            <div className="text-center py-16 text-gray-700 text-base">
              No products in this category yet.
            </div>
          )}
        </>
      )}
    </div>
  );
}
