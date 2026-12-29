/**
 * Organisation and WebSite structured data (JSON-LD).
 *
 * Helps Google understand that bioERGOtech Foundation is a single,
 * named organisation, which supports brand search results and
 * knowledge-panel eligibility. Rendered once, in the root layout.
 */
import { SOCIAL } from "@/lib/social";

const BASE = "https://www.bioergotech.org";

const organisation = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "bioERGOtech Foundation",
  url: BASE,
  logo: `${BASE}/favicon.png`,
  description:
    "The bioERGOtech Foundation is a non-profit life science foundation. It brings young people closer to biotechnology and the life sciences, through hands-on projects alongside researchers and companies. For students, it is always free. It connects students, schools, universities, researchers and member companies across Italy, with European expansion ahead.",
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
