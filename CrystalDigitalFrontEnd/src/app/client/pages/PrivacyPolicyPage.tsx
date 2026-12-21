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
        "How Crystal Digital Art & Award House collects, uses, stores, and protects your information when you visit our website, request a quote, or subscribe to updates.",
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
          <p className="text-sm text-gray-500 mb-8">Last updated: April 10, 2026</p>

          <div className="space-y-7 text-sm text-gray-600 leading-relaxed">
            <p>
              This Privacy Policy explains how {settings.businessName} (&quot;Crystal Digital&quot;, &quot;we&quot;, &quot;us&quot;, or
              &quot;our&quot;) collects, uses, shares, and protects information when you visit our website, contact us, request a
              quote, upload artwork, or subscribe to product updates.
            </p>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>1. Information you provide</h2>
              <p className="mb-2">We collect information you choose to give us, including:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><span className="font-medium text-gray-700">Contact and quote details:</span> name, email address, phone number, selected service, needed-by date, and message when you submit our contact/quote form.</li>
                <li><span className="font-medium text-gray-700">Order/customization details:</span> product preferences, quantity, text/engraving details, notes, and other information you include in a quote request.</li>
                <li><span className="font-medium text-gray-700">Artwork/uploads:</span> logos, images, or design files you upload for customization or quotation.</li>
                <li><span className="font-medium text-gray-700">Newsletter subscription:</span> your email address when you subscribe to updates.</li>
                <li><span className="font-medium text-gray-700">Direct communications:</span> information you send us by email, phone, WhatsApp, or social media.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>2. Information collected automatically</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><span className="font-medium text-gray-700">Basic technical data:</span> IP address, browser/device type, pages visited, and date/time of access may be recorded in server logs for security and operation.</li>
                <li><span className="font-medium text-gray-700">Local storage/cookies:</span> we use essential browser storage/cookies for site functionality (for example, remembering your cookie preference and keeping admin sessions secure). We do not use advertising cookies.</li>
                <li><span className="font-medium text-gray-700">Embedded third-party content:</span> our contact page includes a Google Maps embed, which may collect data according to Google&apos;s own policies when loaded.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>3. How we use your information</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To respond to inquiries, quotes, and custom order requests.</li>
                <li>To prepare pricing, designs, proofs, production, and delivery arrangements.</li>
                <li>To send subscription confirmation and product-update emails you requested (you can unsubscribe at any time using the link in our emails).</li>
                <li>To communicate about your request, including by email or phone if you provided those details.</li>
                <li>To operate, maintain, and improve our website and services.</li>
                <li>To detect spam, abuse, fraud, or technical issues and keep our systems secure.</li>
                <li>To comply with legal obligations or resolve disputes when necessary.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>4. How we share information</h2>
              <p className="mb-2">
                We do not sell your personal information. We may share information only when needed to run our business, such as with:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><span className="font-medium text-gray-700">Service providers:</span> website hosting, database, image/file storage (e.g., Cloudinary), and email delivery providers (e.g., Resend) that process data on our behalf.</li>
                <li><span className="font-medium text-gray-700">Business operations:</span> staff or service partners involved in fulfilling your quote/order request.</li>
                <li><span className="font-medium text-gray-700">Legal/safety reasons:</span> when required by law, regulation, or a valid legal request, or to protect rights, safety, and property.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>5. Data retention</h2>
              <p>
                We keep personal information only for as long as reasonably necessary for the purpose it was collected. Quote and
                order-related records may be kept to manage requests, customer service, and business records. Newsletter
                information is kept until you unsubscribe or ask us to remove it. Technical logs are kept for a limited period
                for security and troubleshooting.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>6. Security</h2>
              <p>
                We take reasonable technical and organizational measures to protect your information. However, no website,
                email transmission, or storage system is completely secure, so we cannot guarantee absolute security.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>7. Your choices and rights</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>You may ask to access, correct, or delete personal information you have provided to us.</li>
                <li>You can unsubscribe from newsletter emails at any time using the unsubscribe link in the email.</li>
                <li>You can accept or decline non-essential cookie/storage choices through our cookie banner (where shown).</li>
                <li>You may choose not to provide certain information, but we may not be able to respond to your request fully.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>8. Third-party links</h2>
              <p>
                Our website may link to third-party services such as Facebook, Instagram, WhatsApp, Google Maps, or email
                providers. Those services have their own privacy practices, and we are not responsible for them.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>9. Children&apos;s privacy</h2>
              <p>
                Our website and services are intended for general business and customer use, not for children. If you believe
                a child has provided personal information to us, please contact us so we can review it.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>10. Changes to this policy</h2>
              <p>
                We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date at the top shows when it was
                revised. Continued use of the website after changes means the updated policy applies.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>11. Contact us</h2>
              <p>
                For privacy questions or requests, contact {settings.businessName}:
              </p>
              <ul className="mt-2 space-y-1">
                <li>Email: <a className="text-blue-600 hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a></li>
                <li>Phone: <a className="text-blue-600 hover:underline" href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>{settings.phone}</a></li>
                <li>Address: {settings.address}</li>
              </ul>
              <p className="mt-2">
                You can also reach us through our <Link className="text-blue-600 hover:underline" to="/contact">Contact page</Link>.
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
