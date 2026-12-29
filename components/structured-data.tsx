/**
 * Organisation and WebSite structured data (JSON-LD).
 *
 * Helps Google understand that bioERGOtech Foundation is a single,
 * named organisation, which supports brand search results and
 * knowledge-panel eligibility. Rendered once, in the root layout.
 */
import { SITE } from "@/lib/home/copia";
import { SOCIAL } from "@/lib/social";

const BASE = "https://www.bioergotech.org";

const organisation = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "bioERGOtech Foundation",
  url: BASE,
  logo: `${BASE}/favicon.png`,
  description: SITE.description,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Taranto",
    addressRegion: "Puglia",
    addressCountry: "IT",
  },
  foundingLocation: {
    "@type": "Place",
    name: "Taranto, Italy",
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: "info@bioergotech.org",
    contactType: "general inquiries",
    areaServed: "Europe",
  },
  knowsAbout: [
    "Life sciences",
    "Biotechnology",
    "Science education",
    "Computational biology",
    "Artificial intelligence in health",
    "Sport and health",
    "Longevity",
  ],
  areaServed: ["Italy", "Europe"],
  sameAs: [SOCIAL.linkedin, SOCIAL.instagram],
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "bioERGOtech Foundation",
  url: BASE,
};

export function StructuredData() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}
