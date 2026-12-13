// The four DataNexus core products as they appear in the Console.
// `group` is the Amazon Cognito group a user must be in to see the product.
// Users in the "admin" group see every product.
export const ADMIN_GROUP = "admin";

export const CONSOLE_PRODUCTS = [
  {
    key: "a",
    group: "product-a",
    name: "AI Safety Guard for Industrial Machines",
    shortName: "Safety Guard",
    color: "#e08a1e",
    servicePath: "/services/",
  },
  {
    key: "b",
    group: "product-b",
    name: "AI Coding Tools Control Center",
    shortName: "Coding Tools",
    color: "#7d6cf0",
    servicePath: "/services/",
  },
  {
    key: "c",
    group: "product-c",
    name: "AI Data Guard and Answer Checker",
    shortName: "Data Guard",
    color: "#0ca9c5",
    servicePath: "/services/ai-data-guard-and-answer-checker/",
  },
  {
    key: "d",
    group: "product-d",
    name: "Practice Databases for AI Training",
    shortName: "Practice DBs",
    color: "#16a37a",
    servicePath: "/services/",
  },
];

// Only the products this user's plan includes. Nothing else is shown.
export const productsForGroups = (groups = []) =>
  groups.includes(ADMIN_GROUP)
    ? CONSOLE_PRODUCTS
    : CONSOLE_PRODUCTS.filter((p) => groups.includes(p.group));
