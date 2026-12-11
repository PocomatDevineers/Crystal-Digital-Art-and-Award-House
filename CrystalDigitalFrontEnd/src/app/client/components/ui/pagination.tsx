import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Numbered pager for the paginated listings (products, gallery). Each button is a
// real <Link> so the URL changes and every page is shareable/crawlable — the
// query string carries the category/sort/search as well as the page.
function pageList(current: number, total: number): (number | "gap")[] {
  const wanted = new Set<number>([1, total, current, current - 1, current + 1]);

  if (current <= 3) [2, 3, 4].forEach((p) => wanted.add(p));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => wanted.add(p));

  const pages = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of pages) {
    if (prev && p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}

const scrollToTop = () => {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

const base =
  "inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-xl text-sm font-semibold transition-colors";
const idle = "text-gray-700 bg-white border border-gray-200 hover:bg-gray-50";
const active = "text-white shadow-md";
const disabled = "text-gray-300 bg-white border border-gray-100 cursor-not-allowed";

export function Pagination({
  page,
  totalPages,
  hrefFor,
  className = "",
}: {
  page: number;
  totalPages: number;
  /** Build the destination query string (e.g. "?cat=Gifts&page=2") for a page. */
  hrefFor: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-wrap items-center justify-center gap-2 ${className}`}
    >
      {page <= 1 ? (
        <span className={`${base} ${disabled}`} aria-disabled="true">
          <ChevronLeft size={16} />
        </span>
      ) : (
        <Link
          to={{ search: hrefFor(page - 1) }}
          onClick={scrollToTop}
          className={`${base} ${idle}`}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </Link>
      )}

      {pageList(page, totalPages).map((entry, i) =>
        entry === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-gray-400 select-none">
            …
          </span>
        ) : entry === page ? (
          <span
            key={entry}
            aria-current="page"
            className={base}
            style={{
              background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
              color: "white",
            }}
          >
            {entry}
          </span>
        ) : (
          <Link
            key={entry}
            to={{ search: hrefFor(entry) }}
            onClick={scrollToTop}
            className={`${base} ${idle}`}
          >
            {entry}
          </Link>
        )
      )}

      {page >= totalPages ? (
        <span className={`${base} ${disabled}`} aria-disabled="true">
          <ChevronRight size={16} />
        </span>
      ) : (
        <Link
          to={{ search: hrefFor(page + 1) }}
          onClick={scrollToTop}
          className={`${base} ${idle}`}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </Link>
      )}
    </nav>
  );
}
