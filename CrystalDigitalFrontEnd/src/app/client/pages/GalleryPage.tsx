import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import { useSiteData } from "../components/layout/siteDataProvider";
import { cdn, publicApi } from "../utils/api";
import type { Paginated } from "../utils/api";
import {
  ALL_FILTER,
  catLabel,
  categoryFilters,
} from "../utils/categories";
import { PublicGalleryItem } from "../types/Public";
import { priceLabel } from "../utils/price";
import { applyPageMeta } from "../utils/seo";
import { Section } from "../components/pages/home/homeSection";
import { CategoryPills } from "../components/ui/categoryPills";
import { Pagination } from "../components/ui/pagination";
import { X } from "lucide-react";
import img7 from "../../../imports/image-7.webp";

const PAGE_SIZE = 12;

// Gallery grid with category pills, a numbered pager and a lightbox; items can
// link to a product's page via linkedProductId. The server pages/filters the
// collection, so the browser only ever holds the current page of images.
export function GalleryPage() {
  // SEO: per-route title/description replace the index.html defaults on mount.
  useEffect(() => {
    applyPageMeta({
      title: "Gallery | Crystal Digital — Crystal Awards, Trophies & Plaques",
      description:
        "Browse finished crystal awards, trophies, plaques and engraved gifts — every piece designed in-house and made to order at Crystal Digital Art & Award House.",
    });
  }, []);

  const navigate = useNavigate();
  const { categories } = useSiteData();
  const [params, setParams] = useSearchParams();
  const [lightbox, setLightbox] = useState<PublicGalleryItem | null>(null);
  const [data, setData] = useState<Paginated<PublicGalleryItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const filter = params.get("cat") || ALL_FILTER;

  const updateParams = useCallback(
    (next: Record<string, string | null>) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(next)) {
            if (value === null || value === "") p.delete(key);
            else p.set(key, value);
          }
          // Filter changes start over at page 1. An explicit page (from the
          // stale-page clamp) is kept.
          if (!("page" in next)) p.delete("page");
          return p;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    publicApi
      .gallery({
        page,
        limit: PAGE_SIZE,
        cat: filter === ALL_FILTER ? undefined : filter,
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
          err instanceof Error ? err.message : "Could not load the gallery."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, filter]);

  // A stale ?page= (e.g. after a filter emptied the list) should snap back.
  useEffect(() => {
    if (data && data.totalPages > 0 && page > data.totalPages) {
      updateParams({ page: String(data.totalPages) });
    }
  }, [data, page, updateParams]);

  // Same shared category list as the home page — the admin manages one list for
  // products and gallery items.
  const cats = categoryFilters(categories, data?.uncategorizedCount ?? 0);
  const items = data?.items ?? [];

  const hrefFor = (target: number) => {
    const next = new URLSearchParams(params);
    if (target <= 1) next.delete("page");
    else next.set("page", String(target));
    const qs = next.toString();
    return qs ? `?${qs}` : "";
  };

  return (
    <div style={{ paddingTop: "80px" }}>
      {/* Banner — a static local import, like the hero/about/contact headers.
          It used to come from the gallery collection so the admin could change
          it, but that meant an empty gallery rendered a blank banner. Decoration
          like this belongs in the code, not the database. */}
      <div className="relative h-52 overflow-hidden">
        <ImageWithFallback
          src={img7}
          alt="Gallery banner"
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
              Our Work
            </div>
            <h1
              className="text-4xl font-bold text-white"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Gallery
            </h1>
          </div>
        </div>
      </div>

      <Section bg="white">
        {/* Filters */}
        <CategoryPills
          filters={cats}
          active={filter}
          onSelect={(c) => updateParams({ cat: c === ALL_FILTER ? null : c })}
          className="mb-10"
        />

        {error ? (
          <div className="py-20 text-center">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        ) : !loading && items.length === 0 ? (
          <div className="py-20 text-center text-gray-500 text-sm">
            No gallery pieces in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((item, i) => (
              <div
                key={`${item.label}-${i}`}
                className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "#F8FAFC",
                  aspectRatio: "4/3",
                }}
                onClick={() => setLightbox(item)}
              >
                <ImageWithFallback
                  src={cdn(item.img, 600)}
                  alt={item.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(15,23,42,0.85), transparent)",
                  }}
                >
                  <span
                    className="tag-pill text-xs font-bold tracking-wide mb-1"
                    style={{ color: "#D4AF37" }}
                  >
                    {catLabel(item.cat)}
                  </span>
                  <span className="card-title text-sm font-semibold text-white">
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={data?.totalPages ?? 0}
          hrefFor={hrefFor}
          className="mt-12"
        />
      </Section>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(8px)",
          }}
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ImageWithFallback
              src={cdn(lightbox.img, 1200)}
              alt={lightbox.label}
              className="w-full object-cover max-h-[70vh]"
            />
            <div className="p-5 bg-white">
              <div className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">
                {catLabel(lightbox.cat)}
              </div>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div
                    className="font-bold text-gray-800"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {lightbox.label}
                  </div>
                  {lightbox.linkedProductPrice ? (
                    <div
                      className="text-sm font-semibold mt-1"
                      style={{ color: "#2563EB" }}
                    >
                      {priceLabel(lightbox.linkedProductPrice)}
                    </div>
                  ) : null}
                </div>
                {lightbox.linkedProductId ? (
                  <button
                    onClick={() => {
                      setLightbox(null);
                      navigate(`/products/${lightbox.linkedProductId}`);
                    }}
                    className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105 hover:shadow-md active:scale-95"
                    style={{
                      background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
                      fontFamily: "Poppins, sans-serif",
                    }}
                  >
                    Open Product Page →
                  </button>
                ) : null}
              </div>
            </div>
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <X size={18} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
