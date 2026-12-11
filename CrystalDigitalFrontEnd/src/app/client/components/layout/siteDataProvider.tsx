import React, { createContext, useContext, useEffect, useState } from "react";
import { PublicCategory, PublicSettings, PublicTestimonial } from "../../types/Public";
import { SITE_DEFAULTS, withSettingsDefaults } from "../../data/siteDefaults";
import { publicApi } from "../../utils/api";

type SiteContextValue = {
  /**
   * The shared product/gallery category list, admin-managed. Every filter pill
   * on the site is derived from this, so it is the one place a new category has
   * to reach to show up.
   */
  categories: PublicCategory[];
  testimonials: PublicTestimonial[];
  /** Always populated — blank fields fall back to SITE_DEFAULTS. */
  settings: PublicSettings;
  loading: boolean;
  error: string;
};

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

// Fetches the small, shared content (categories, testimonials, settings) once and
// holds it above the routed pages. Products and gallery are NOT loaded here any
// more: they are large and paginated, so each listing page fetches its own page
// from the API instead of everybody downloading the whole catalogue on boot.
export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([]);
  const [settings, setSettings] = useState<PublicSettings>(SITE_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      publicApi.categories<PublicCategory[]>(),
      publicApi.testimonials<PublicTestimonial[]>(),
      publicApi.settings<PublicSettings | null>(),
    ])
      .then(([c, t, s]) => {
        if (cancelled) return;
        setCategories(c);
        setTestimonials(t);
        setSettings(withSettingsDefaults(s));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load content. Please try again later."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SiteContext.Provider
      value={{ categories, testimonials, settings, loading, error }}
    >
      {children}
    </SiteContext.Provider>
  );
}

// Access hook; throws if used outside the provider.
export function useSiteData() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSiteData must be used within SiteDataProvider");
  return ctx;
}
