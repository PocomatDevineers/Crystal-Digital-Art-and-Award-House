import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, PackageSearch, Search } from "lucide-react";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import { useSiteData } from "../components/layout/siteDataProvider";
import { ProductCard } from "../components/pages/Product/productCard";
import { Section } from "../components/pages/home/homeSection";
import { CategoryPills } from "../components/ui/categoryPills";
import { Pagination } from "../components/ui/pagination";
import {
  ALL_FILTER,
  INDEXABLE_CATEGORIES,
  categoryFilters,
  normalizeCategory,
} from "../utils/categories";
import { publicApi } from "../utils/api";
import type { Paginated } from "../utils/api";
import type { Product } from "../types/Product";
import { applyPageMeta } from "../utils/seo";
import { useInView } from "../hooks/useInView";
import banner from "../../../imports/image-6.webp";

const PAGE_SIZE = 12;
const CANONICAL_BASE = "https://crystaldigitalart.com.np/products";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "name-asc", label: "Name (A–Z)" },
  { value: "name-desc", label: "Name (Z–A)" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

// The full product catalogue: category pills, a search box, a sort control and
// a numbered pager. Every listing parameter (page, category, sort, search) lives
// in the URL so a view is shareable and survives reload/back. The server does the
// filtering/sorting/paging — the browser only ever receives the current page.
export function ProductsPage() {
  const { categories } = useSiteData();
  const [params, setParams] = useSearchParams();
  const { ref, visible } = useInView();

  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const activeCat = params.get("cat") || ALL_FILTER;

  // SEO: every ?cat= view collapses onto /products unless explicitly allowlisted,
  // so adding a category in the admin never creates a new canonical URL.
  useEffect(() => {
    const canonical = INDEXABLE_CATEGORIES.has(normalizeCategory(activeCat))
      ? `${CANONICAL_BASE}?cat=${encodeURIComponent(activeCat)}`
      : CANONICAL_BASE;
    applyPageMeta({
      title: "Products | Crystal Digital — Crystal Awards, Trophies & Gifts",
      description:
        "Browse our full range of crystal awards, trophies, plaques, medals and engraved gifts — customisable, made to order at Crystal Digital Art & Award House, Nepal.",
      canonical,
    });
  }, [activeCat]);

  const sortParam = params.get("sort");
  const sort: SortValue = SORTS.some((s) => s.value === sortParam)
    ? (sortParam as SortValue)
    : "newest";
  const query = params.get("q") ?? "";

  const [searchInput, setSearchInput] = useState(query);
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Any change to a filter/sort/search returns to page 1. Page navigation itself
  // goes through the Pagination links, not this helper.
  const updateParams = useCallback(
    (next: Record<string, string | null>) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(next)) {
            if (value === null || value === "") p.delete(key);
            else p.set(key, value);
          }
          // Filter/sort/search changes start over at page 1. An explicit page
          // (from the stale-page clamp) is kept.
          if (!("page" in next)) p.delete("page");
          return p;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  // Keep the text input in step with the URL when the user uses back/forward.
  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  // Debounce typing into the ?q= parameter so each keystroke is not a request.
  useEffect(() => {
    if (searchInput === query) return;
    const timer = setTimeout(() => updateParams({ q: searchInput }), 350);
    return () => clearTimeout(timer);
  }, [searchInput, query, updateParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    publicApi
      .products({
        page,
        limit: PAGE_SIZE,
        cat: activeCat === ALL_FILTER ? undefined : activeCat,
        sort,
        q: query.trim() || undefined,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setData({
          items: [],
          total: 0,
          page,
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
  }, [page, activeCat, sort, query]);

  // A stale ?page= (e.g. after a filter emptied the list) should snap back.
  useEffect(() => {
    if (data && data.totalPages > 0 && page > data.totalPages) {
      updateParams({ page: String(data.totalPages) });
    }
  }, [data, page, updateParams]);

  const filters = categoryFilters(categories);

  const hrefFor = (target: number) => {
    const next = new URLSearchParams(params);
    if (target <= 1) next.delete("page");
    else next.set("page", String(target));
    const qs = next.toString();
    return qs ? `?${qs}` : "";
  };

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div style={{ paddingTop: "80px" }}>
      {/* Banner — a static local import, like the other page headers. */}
      <div className="relative h-52 overflow-hidden">
        <ImageWithFallback
          src={banner}
          alt="Products banner"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(15,23,42,0.85), rgba(37,99,235,0.6))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div>
            <div
              className="text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "#D4AF37" }}
            >
              Explore
            </div>
            <h1
              className="text-4xl font-bold text-white"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Our Products
            </h1>
          </div>
        </div>
      </div>

      <Section bg="white">
        {/* Category pills — the shared admin-managed list */}
        <CategoryPills
          filters={filters}
          active={activeCat}
          onSelect={(c) =>
            updateParams({ cat: c === ALL_FILTER ? null : c })
          }
          className="mb-8"
        />

        {/* Search + sort + result count */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <p className="text-sm text-gray-500 order-2 lg:order-1">
            {loading
              ? "Loading products…"
              : `${total} ${total === 1 ? "product" : "products"}`}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 order-1 lg:order-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                className="w-full sm:w-64 pl-9 pr-4 py-2.5 rounded-xl text-sm border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="relative">
              <select
                value={sort}
                onChange={(e) =>
                  updateParams({
                    sort: e.target.value === "newest" ? null : e.target.value,
                  })
                }
                aria-label="Sort products"
                className="w-full sm:w-auto appearance-none pl-4 pr-9 py-2.5 rounded-xl text-sm font-medium text-gray-700 border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Grid */}
        <div ref={ref}>
          {error ? (
            <div className="py-20 text-center">
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          ) : !loading && items.length === 0 ? (
            <div className="py-20 text-center">
              <PackageSearch size={40} className="mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-sm">
                {query.trim()
                  ? `No products match “${query.trim()}”.`
                  : "No products in this category yet."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} visible={visible} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={data?.totalPages ?? 0}
            hrefFor={hrefFor}
            className="mt-12"
          />
        </div>
      </Section>
    </div>
  );
}
