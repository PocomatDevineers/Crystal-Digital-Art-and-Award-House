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
        "Terms and conditions for using the Crystal Digital Art & Award House website, requesting quotes, and ordering custom awards, trophies, plaques, and engraved products.",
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
          <p className="text-sm text-gray-500 mb-8">Last updated: April 10, 2026</p>

          <div className="space-y-7 text-sm text-gray-600 leading-relaxed">
            <p>
              These Terms &amp; Conditions govern your use of the {settings.businessName} website and any quote, order, or
              service request you make with us. By accessing this website or submitting a request, you agree to these terms.
            </p>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>1. About our services</h2>
              <p>
                Crystal Digital provides custom awards, trophies, plaques, medals, engraving, digital printing, and related
                products/services. Product images on the website are for reference; final custom items may vary based on design,
                material, size, engraving, and availability.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>2. Quotes and pricing</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Prices shown on the website may be indicative and can change based on customization, quantity, material, size, and artwork requirements.</li>
                <li>A quote request submitted through the website is not a confirmed order.</li>
                <li>Final pricing, production timeline, and delivery details are confirmed by us before production begins.</li>
                <li>We may refuse or cancel a request where information is incomplete, unlawful, abusive, or technically not feasible.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>3. Orders, approvals, and customization</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>You are responsible for reviewing and approving design proofs, spelling, names, dates, logos, sizes, and customization details before production.</li>
                <li>Once a custom item is approved and production has started, changes may not be possible or may incur extra cost.</li>
                <li>Colors and finishes may appear slightly different on screen compared to the final physical product.</li>
                <li>Delivery/ready-by dates are estimates unless explicitly confirmed in writing by us.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>4. Customer responsibilities</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Provide accurate contact information and complete order requirements.</li>
                <li>Ensure you own or have permission to use any logo, text, image, or artwork you submit.</li>
                <li>Do not submit unlawful, offensive, infringing, or misleading content.</li>
                <li>Respond promptly to approval or clarification requests to avoid delays.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>5. Payments, cancellations, and refunds</h2>
              <p>
                Payment, deposit, cancellation, and refund terms may vary by order type and will be communicated during order
                confirmation. Because many products are custom-made, completed or in-production custom orders may not be eligible
                for cancellation or refund except where required by applicable law or where we agree otherwise.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>6. Intellectual property</h2>
              <p>
                All website content, including text, logos, photos, graphics, layouts, and designs, is owned by or licensed to
                {` ${settings.businessName}`} and is protected by applicable intellectual property laws. You may not copy,
                reproduce, distribute, or use our content for commercial purposes without prior written permission.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>7. Uploaded artwork and materials</h2>
              <p>
                You retain rights to artwork you submit, but you grant us permission to use it for preparing quotes, proofs,
                and producing the requested items. You are responsible for ensuring submitted materials do not infringe
                third-party rights.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>8. Website use</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Do not misuse the website, attempt unauthorized access, disrupt services, or submit spam/automated abuse.</li>
                <li>We may suspend or restrict access to protect the website, users, or our business.</li>
                <li>We may update, change, or remove website content and features at any time.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>9. Disclaimers and limitation of liability</h2>
              <p>
                The website and its content are provided on an &quot;as available&quot; basis. We try to keep information accurate and
                up to date, but we do not guarantee that all content will always be complete, current, or error-free. To the
                maximum extent permitted by law, {settings.businessName} is not liable for indirect, incidental, special, or
                consequential losses arising from your use of the website or services.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>10. Third-party services</h2>
              <p>
                Our site may contain links or integrations to third-party services (such as Google Maps, WhatsApp, Facebook,
                or Instagram). We are not responsible for third-party content, availability, or policies.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>11. Governing law</h2>
              <p>
                These terms are intended to be governed by the applicable laws of Nepal, subject to any mandatory local consumer
                protections that apply.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>12. Changes to these terms</h2>
              <p>
                We may update these Terms &amp; Conditions from time to time. The updated version will be posted on this page with
                a revised &quot;Last updated&quot; date.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>13. Contact</h2>
              <p>For questions about these terms, contact us:</p>
              <ul className="mt-2 space-y-1">
                <li>Email: <a className="text-blue-600 hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a></li>
                <li>Phone: <a className="text-blue-600 hover:underline" href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>{settings.phone}</a></li>
                <li>Address: {settings.address}</li>
              </ul>
              <p className="mt-2">
                Or send a message through our <Link className="text-blue-600 hover:underline" to="/contact">Contact page</Link>.
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
