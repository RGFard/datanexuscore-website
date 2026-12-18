// Helpers for page titles, share images and structured data (JSON-LD).
import { SITE_URL, BRAND, NOINDEX_PATHS } from "./seoConfig";

export { SITE_URL, BRAND };

export const isNoindexPath = (path = "/") => {
  const p = path.endsWith("/") ? path : `${path}/`;
  return NOINDEX_PATHS.includes(p) || NOINDEX_PATHS.includes(path);
};

export const LINKEDIN_URL = "https://www.linkedin.com/company/datanexuscore";
export const YOUTUBE_URL = "https://www.youtube.com/channel/UCPHOkotsX0MDAji5FRH189g";
export const CONTACT_EMAIL = "contact@datanexuscore.com";

// "/about" -> "https://datanexuscore.com/about/" (the site's addresses end in "/").
export const absoluteUrl = (path = "/") => {
  let p = path.split(/[?#]/)[0] || "/";
  if (!p.startsWith("/")) p = `/${p}`;
  if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p = `${p}/`;
  return `${SITE_URL}${p}`;
};

// Contentful file urls start with "//images.ctfassets.net/...". Images are resized
// to the 1200x630 size link previews use.
export const imageUrl = (src) => {
  if (!src) return null;
  if (src.startsWith("//")) {
    let host = "";
    try {
      host = new URL(`https:${src}`).hostname;
    } catch (e) {
      return null;
    }
    const isContentfulImage = host === "images.ctfassets.net";
    return `https:${src}${isContentfulImage ? "?w=1200&h=630&fit=fill&fm=jpg&q=85" : ""}`;
  }
  if (src.startsWith("/")) return `${SITE_URL}${src}`;
  return src;
};

const ORG_ID = `${SITE_URL}/#organization`;

export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: BRAND,
  alternateName: ["DataNexus", "Data Nexus"],
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  slogan: "Keep AI under control, before and after it goes live.",
  description:
    "DataNexus core builds products that keep AI under control: safety for AI on industrial machines, spend control for AI coding tools, data guards and answer checks for AI, and practice databases for AI agents.",
  email: CONTACT_EMAIL,
  sameAs: [LINKEDIN_URL, YOUTUBE_URL],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: CONTACT_EMAIL,
    url: `${SITE_URL}/contact/`,
  },
  knowsAbout: [
    "AI safety",
    "AI governance",
    "AI risk management",
    "AI guardrails",
    "Industrial AI safety",
    "AI coding tools cost control",
    "AI data access control",
    "AI hallucination detection",
    "Synthetic data for AI training",
  ],
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: BRAND,
  url: `${SITE_URL}/`,
  publisher: { "@id": ORG_ID },
  inLanguage: "en",
});

// items: [{ name, path }] after Home.
export const breadcrumbJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const serviceJsonLd = ({ name, description, path, image, keywords }) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${absoluteUrl(path)}#service`,
  name,
  description,
  url: absoluteUrl(path),
  ...(image ? { image: imageUrl(image) } : {}),
  serviceType: name,
  category: "AI governance and safety software",
  ...(keywords ? { keywords } : {}),
  provider: { "@id": ORG_ID },
  brand: { "@type": "Brand", name: BRAND },
  areaServed: "Worldwide",
});

export const articleJsonLd = ({
  headline,
  description,
  path,
  image,
  datePublished,
  dateModified,
  series,
}) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "@id": `${absoluteUrl(path)}#article`,
  headline: headline?.length > 110 ? `${headline.slice(0, 107)}...` : headline,
  name: headline,
  description,
  url: absoluteUrl(path),
  mainEntityOfPage: absoluteUrl(path),
  ...(image ? { image: [imageUrl(image)] } : {}),
  ...(datePublished ? { datePublished } : {}),
  ...(dateModified || datePublished ? { dateModified: dateModified || datePublished } : {}),
  author: { "@type": "Organization", "@id": ORG_ID, name: BRAND, url: `${SITE_URL}/` },
  publisher: { "@id": ORG_ID },
  inLanguage: "en",
  ...(series
    ? {
        isPartOf: {
          "@type": "CreativeWorkSeries",
          name: series.title,
          url: absoluteUrl(series.path),
        },
      }
    : {}),
});

export const faqJsonLd = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

// Descriptions longer than `max` characters are cut at the end of a sentence or word
// (Google shows about 155 characters and adds "..." itself, so mild overruns are kept).
export const metaDescription = (text, max = 200) => {
  if (!text) return text;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sentenceEnd = cut.lastIndexOf(". ");
  if (sentenceEnd > max * 0.5) return cut.slice(0, sentenceEnd + 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
};
