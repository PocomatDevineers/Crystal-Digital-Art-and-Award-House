import { useEffect } from "react";
import { Link } from "react-router-dom";
import { applyPageMeta } from "../utils/seo";
import { Section } from "../components/pages/home/homeSection";
import { useSiteData } from "../components/layout/siteDataProvider";

export function TermsPage() {
  const { settings } = useSiteData();

  useEffect(() => {
    applyPageMeta({
      title: "Terms & Conditions | Crystal Digital Art & Award House",
      description:
        "Terms and conditions for using the Crystal Digital Art & Award House website and requesting custom awards, trophies, and engraving services.",
    });
  }, []);

  return (
    <div style={{ paddingTop: "80px" }}>
      <Section bg="#F8FAFC">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: "#2563EB" }}>
            Legal
          </p>
          <h1
            className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: April 2026</p>

          <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
            <p>
              By using this website or requesting a quote from Crystal Digital Art &amp; Award House, you agree to these terms.
            </p>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Quotes and orders</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Quotes are estimates based on the information you provide; final pricing is confirmed before production.</li>
                <li>Custom products may require design approval before production begins.</li>
                <li>Delivery timelines depend on product type, quantity, and design complexity.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Customer responsibilities</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Provide accurate contact details, artwork, spelling, and customization instructions.</li>
                <li>Ensure you have the right to use any logos/artwork you submit.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Intellectual property</h2>
              <p>
                Website content, images, and designs belong to Crystal Digital Art &amp; Award House or their respective owners
                and may not be reused without permission.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Limitation</h2>
              <p>
                We aim to keep information accurate, but product images/descriptions may vary slightly from the final custom item.
                To the extent permitted by law, we are not liable for indirect losses arising from use of this website.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Contact</h2>
              <p>
                Questions about these terms? Contact{" "}
                <a className="text-blue-600 hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a>{" "}
                or use our <Link className="text-blue-600 hover:underline" to="/contact">Contact page</Link>.
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
