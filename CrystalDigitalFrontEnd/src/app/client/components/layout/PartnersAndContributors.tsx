import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CheckCircle,
  Code2,
  Database,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Rocket,
  Bug,
} from "lucide-react";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";
import pocomatDevineers from "../../../../imports/parthners/Pocomat devineers-DN-MYKNf.jpeg";
import pocomatInstitute from "../../../../imports/parthners/pocomat institute-Bzk1BByx.jpeg";
import "./partnersAndContributors.css";

const PARTNER_URLS = {
  institute: "http://pocomat.com/computeracademy-home",
  devineers: "https://pocomat.com/pocomatdevineers-home",
};

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function Section({
  children,
  className = "",
  background = "white",
}: {
  children: ReactNode;
  className?: string;
  background?: string;
}) {
  return (
    <section className={`credits-section ${className}`} style={{ background }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

// ── PARTNERS & CONTRIBUTORS ───────────────────────────────────────────────────
const contributors = [
  {
    name: "Ankit Ale",
    role: "Full Stack Developer & Database",
    description:
      "Led the full-stack development and database architecture for the website.",
    initials: "AA",
    icons: [Code2, Database],
    profileLabel: "LinkedIn",
    profileUrl: "https://www.linkedin.com/in/fire-gamer-a08989333/",
    ProfileIcon: Linkedin,
    accent: "#2563EB",
  },
  {
    name: "Manoj Sunar",
    role: "Deployment & Debugging",
    description:
      "Managed deployment and resolved technical issues for a reliable launch.",
    initials: "MS",
    icons: [Rocket, Bug],
    profileLabel: "GitHub",
    profileUrl: "https://github.com/ManojSunar",
    ProfileIcon: Github,
    accent: "#D4AF37",
  },
  {
    name: "Rakshit Thapa",
    role: "Frontend & Testing",
    description:
      "Contributed to the frontend experience and quality assurance testing.",
    initials: "RT",
    icons: [Code2, CheckCircle],
    profileLabel: "Instagram",
    profileUrl: "https://www.instagram.com/rakshit_thapaa/",
    ProfileIcon: Instagram,
    accent: "#DC2626",
  },
];

// Layout 1: compact partner banner with a dark contributor strip.
function CreditsLayoutOne() {
  const { ref: partnerRef, visible: partnerVisible } = useInView();
  const { ref: contributorRef, visible: contributorVisible } = useInView();

  return (
    <>
      <Section background="white" className="!py-8 lg:!py-10">
        <div
          ref={partnerRef}
          className={`fade-in ${partnerVisible ? "visible" : ""}`}
        >
          <div
            className="relative overflow-hidden rounded-2xl border bg-white px-5 py-6 sm:px-7"
            style={{
              borderColor: "rgba(37,99,235,0.14)",
              boxShadow: "0 10px 35px rgba(15,23,42,0.06)",
            }}
          >
            <span
              className="absolute inset-y-0 left-0 w-1.5"
              style={{ background: "linear-gradient(#2563EB, #D4AF37)" }}
            />
            <div className="grid lg:grid-cols-[1fr_auto] gap-6 lg:gap-10 items-center">
              <div>
                <p
                  className="text-[10px] font-bold tracking-[0.2em] uppercase mb-1.5"
                  style={{ color: "#D4AF37" }}
                >
                  Technology Partner
                </p>
                <h2
                  className="text-xl sm:text-2xl font-bold text-slate-800"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Website built with Pocomat
                </h2>
                <p className="text-sm text-gray-500 mt-1 max-w-xl">
                  Proudly designed and developed in collaboration with our
                  technology partners.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5 sm:gap-8">
                {[
                  {
                    image: pocomatDevineers,
                    name: "Pocomat Devineers",
                    url: PARTNER_URLS.devineers,
                    note: "Development",
                  },
                  {
                    image: pocomatInstitute,
                    name: "Pocomat Institute",
                    url: PARTNER_URLS.institute,
                    note: "Technology",
                  },
                ].map((partner) => (
                  <a
                    key={partner.name}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="partner-logo-link flex items-center gap-3"
                    aria-label={`Visit ${partner.name} website`}
                  >
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl overflow-hidden bg-white"
                      style={{ border: "1px solid rgba(15,23,42,0.08)" }}
                    >
                      <ImageWithFallback
                        src={partner.image}
                        alt={`${partner.name} logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="hidden sm:block">
                      <p
                        className="text-xs font-bold text-slate-700 whitespace-nowrap"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {partner.name}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {partner.note} partner
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section background="#172554" className="!py-9 lg:!py-12">
        <div
          ref={contributorRef}
          className={`fade-in ${contributorVisible ? "visible" : ""}`}
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-7">
            <div>
              <p
                className="text-[10px] font-bold tracking-[0.2em] uppercase mb-1.5"
                style={{ color: "#D4AF37" }}
              >
                Behind the Build
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-white"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Meet the Contributors
              </h2>
            </div>
            <p className="text-blue-100/65 text-sm max-w-md md:text-right">
              The team responsible for development, deployment, and quality
              assurance.
            </p>
          </div>

          <div
            className="grid md:grid-cols-3 rounded-2xl overflow-hidden"
            style={{ border: "1px solid rgba(255,255,255,0.12)" }}
          >
            {contributors.map((contributor) => {
              const ProfileIcon = contributor.ProfileIcon;
              return (
                <article
                  key={contributor.name}
                  className="group p-5 transition-colors hover:bg-white/[0.07] md:border-l first:md:border-l-0 border-t first:border-t-0 md:border-t-0"
                  style={{ borderColor: "rgba(255,255,255,0.12)" }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        color: contributor.accent,
                        background: "rgba(255,255,255,0.08)",
                        border: `1px solid ${contributor.accent}70`,
                        fontFamily: "Poppins, sans-serif",
                      }}
                    >
                      {contributor.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3
                        className="text-sm font-bold text-white"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {contributor.name}
                      </h3>
                      <p
                        className="text-[10px] font-semibold uppercase tracking-wide mt-0.5"
                        style={{ color: contributor.accent }}
                      >
                        {contributor.role}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-3">
                        <div className="flex gap-1.5">
                          {contributor.icons.map((Icon, index) => (
                            <Icon
                              key={index}
                              size={14}
                              className="text-blue-100/50"
                            />
                          ))}
                        </div>
                        <a
                          href={contributor.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/75 hover:text-white transition-colors"
                          aria-label={`View ${contributor.name} on ${contributor.profileLabel}`}
                        >
                          <ProfileIcon size={14} />
                          {contributor.profileLabel}
                          <ExternalLink size={11} />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Section>
    </>
  );
}

// Layout 2: light editorial partner showcase with a numbered team directory.
function CreditsLayoutTwo() {
  const { ref: partnerRef, visible: partnerVisible } = useInView();
  const { ref: contributorRef, visible: contributorVisible } = useInView();

  return (
    <>
      <Section background="#F8FAFC" className="!py-10 lg:!py-14">
        <div
          ref={partnerRef}
          className={`fade-in ${partnerVisible ? "visible" : ""}`}
        >
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-14 items-center">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="text-xs font-bold tracking-[0.18em]"
                  style={{ color: "#2563EB" }}
                >
                  01
                </span>
                <span className="h-px w-10" style={{ background: "#D4AF37" }} />
                <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-gray-400">
                  Our Partner
                </span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-slate-800 leading-tight"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Digital experience,
                <br />
                <span style={{ color: "#2563EB" }}>built together.</span>
              </h2>
              <p className="text-sm text-gray-500 mt-3 max-w-md leading-relaxed">
                This website was brought to life through the technical
                expertise and creative partnership of Pocomat.
              </p>
            </div>

            <div className="flex items-stretch">
              {[
                {
                  image: pocomatDevineers,
                  name: "Pocomat Devineers",
                  url: PARTNER_URLS.devineers,
                  note: "Website Development",
                },
                {
                  image: pocomatInstitute,
                  name: "Pocomat Institute",
                  url: PARTNER_URLS.institute,
                  note: "Technology Support",
                },
              ].map((partner, index) => (
                <div
                  key={partner.name}
                  className="flex-1 min-w-0 text-center px-4 sm:px-8"
                  style={{
                    borderLeft:
                      index === 1 ? "1px solid rgba(15,23,42,0.1)" : "none",
                  }}
                >
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="partner-logo-link block w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white rounded-full p-2 shadow-sm ring-1 ring-slate-200"
                    aria-label={`Visit ${partner.name} website`}
                  >
                    <ImageWithFallback
                      src={partner.image}
                      alt={`${partner.name} logo`}
                      className="w-full h-full object-contain rounded-full"
                    />
                  </a>
                  <h3
                    className="text-xs sm:text-sm font-bold text-slate-700 mt-3"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {partner.name}
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {partner.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section background="white" className="!py-10 lg:!py-14">
        <div
          ref={contributorRef}
          className={`fade-in ${contributorVisible ? "visible" : ""}`}
        >
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-7 lg:gap-14">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="text-xs font-bold tracking-[0.18em]"
                  style={{ color: "#DC2626" }}
                >
                  02
                </span>
                <span className="h-px w-10" style={{ background: "#D4AF37" }} />
                <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-gray-400">
                  The Team
                </span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-slate-800"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Meet the
                <br />
                contributors.
              </h2>
              <p className="text-sm text-gray-500 mt-3 max-w-sm">
                Three specialists, one shared goal: a polished and reliable
                digital experience.
              </p>
            </div>

            <div className="border-t border-slate-200">
              {contributors.map((contributor, index) => {
                const ProfileIcon = contributor.ProfileIcon;
                return (
                  <article
                    key={contributor.name}
                    className="group grid grid-cols-[34px_1fr_auto] sm:grid-cols-[42px_1fr_1fr_auto] items-center gap-3 py-4 border-b border-slate-200"
                  >
                    <span className="text-xs font-semibold text-gray-300">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3
                        className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {contributor.name}
                      </h3>
                      <p className="sm:hidden text-[10px] text-gray-400 mt-0.5">
                        {contributor.role}
                      </p>
                    </div>
                    <p className="hidden sm:block text-xs text-gray-500">
                      {contributor.role}
                    </p>
                    <a
                      href={contributor.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 border border-slate-200 hover:text-white hover:border-blue-600 hover:bg-blue-600 transition-all"
                      aria-label={`View ${contributor.name} on ${contributor.profileLabel}`}
                      title={`View ${contributor.profileLabel}`}
                    >
                      <ProfileIcon size={14} />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

export default function PartnersAndContributors() {
  return <CreditsLayoutTwo />;
}
