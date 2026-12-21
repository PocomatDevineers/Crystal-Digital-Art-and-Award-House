import { useEffect } from "react";
import { Link } from "react-router-dom";
import { applyPageMeta } from "../utils/seo";
import { Section } from "../components/pages/home/homeSection";
import { useSiteData } from "../components/layout/siteDataProvider";

export function PrivacyPolicyPage() {
  const { settings } = useSiteData();

  useEffect(() => {
    applyPageMeta({
      title: "Privacy Policy | Crystal Digital Art & Award House",
      description:
        "How Crystal Digital Art & Award House collects, uses, and protects your information when you contact us or place an order.",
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
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: April 2026</p>

          <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
            <p>
              Crystal Digital Art &amp; Award House (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains
              what information we collect when you use our website, request a quote, or contact us.
            </p>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Information we collect</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Contact details you submit (name, email, phone number).</li>
                <li>Order/request details (service, message, needed-by date, artwork you upload).</li>
                <li>Newsletter email address when you subscribe.</li>
                <li>Basic technical data needed to operate the site (e.g., server logs).</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>How we use information</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To respond to quotes, orders, and support requests.</li>
                <li>To send product updates only if you subscribed (you can unsubscribe anytime).</li>
                <li>To improve our services and prevent spam/abuse.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Sharing</h2>
              <p>
                We do not sell your personal information. We may share data with service providers needed to run the site
                (e.g., hosting, email delivery, image storage) only to provide our services.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Data retention &amp; your choices</h2>
              <p>
                We keep information only as long as needed for the purpose it was collected. You can request access,
                correction, or deletion of your personal data by contacting us.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>Contact</h2>
              <p>
                For privacy questions, contact us at{" "}
                <a className="text-blue-600 hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a>{" "}
                or visit our <Link className="text-blue-600 hover:underline" to="/contact">Contact page</Link>.
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
