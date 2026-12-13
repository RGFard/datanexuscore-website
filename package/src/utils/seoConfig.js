// Site-wide search engine settings. Plain CommonJS so gatsby-node.js (sitemap,
// robots.txt, old-address forwarding) and the React pages share one copy.

const SITE_URL = "https://datanexuscore.com";
const BRAND = "DataNexus core";

// Pages that are never listed in the sitemap and are marked "noindex".
// The two *Template pages are built because the templates sit in src/pages; they
// repeat a real service or article.
const NOINDEX_PATHS = [
  "/404/",
  "/404.html",
  "/dev-404-page/",
  "/under-construction/",
  "/console/",
  "/services/ServiceTemplate/",
  "/blog/BlogTemplate/",
];

// Old addresses that no longer exist, and where each one now sends visitors and
// search engines. Add a line here whenever a page is unpublished.
const OLD_ADDRESSES = {
  // Services replaced in Dec 2026 by the four AI control products
  "/services/unified-api-and-integration-hub/": "/services/",
  "/services/schema-normalization-and-intelligent-mapping/": "/services/",
  "/services/integrated-compliance-and-policy/": "/services/",
  "/services/api-and-data-monetization/": "/services/",
  // Blog posts retired in Dec 2026
  "/blog/legacy-integration-as-a-business-constraint-in-a-modern-platform-era/": "/blog/",
  "/blog/the-api-gateway-is-not-your-integration-strategy/": "/blog/",
  "/blog/the-hidden-cost-of-data-integration/": "/blog/",
  "/blog/when-two-companies-cant-integrate-directly/": "/blog/",
  "/blog/why-integration-breaks-as-soon-as-your-second-partner-joins/": "/blog/",
};

module.exports = { SITE_URL, BRAND, NOINDEX_PATHS, OLD_ADDRESSES };
