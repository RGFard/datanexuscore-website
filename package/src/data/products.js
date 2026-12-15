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
    icon: "🛡️",
    // Shown until the product sends its first data.
    emptyLead: "Unsafe commands your guard stops, and the status of each machine, will show here once your machines are connected.",
    emptyItems: ["Machines protected and their status", "AI commands checked, and the ones stopped", "Which safety rule stopped each command"],
    setupStep: "Connect your first machine to the guard",
  },
  {
    key: "b",
    group: "product-b",
    name: "AI Coding Tools Control Center",
    shortName: "Coding Tools",
    color: "#7d6cf0",
    servicePath: "/services/",
    icon: "💳",
    // Shown until the product sends its first data.
    emptyLead: "Your teams' AI coding tool spend, seat use and rule alerts will show here once your tools are connected.",
    emptyItems: ["Spend this month against your budget", "Spend by team and by tool, plus unused seats", "Blocked prompts and agent actions"],
    setupStep: "Connect your AI coding tool accounts",
  },
  {
    key: "c",
    group: "product-c",
    name: "AI Data Guard and Answer Checker",
    shortName: "Data Guard",
    color: "#0ca9c5",
    servicePath: "/services/ai-data-guard-and-answer-checker/",
    icon: "🔍",
    // Shown until the product sends its first data.
    emptyLead: "Risky database queries your guard stops, and AI answers checked against your data, will show here once it is connected.",
    emptyItems: ["Database questions checked and risky ones stopped", "AI answers that don't match your data", "Why each query or answer was flagged"],
    setupStep: "Connect the guard to your database",
  },
  {
    key: "d",
    group: "product-d",
    name: "Practice Databases for AI Training",
    shortName: "Practice DBs",
    color: "#16a37a",
    servicePath: "/services/",
    icon: "🗄️",
    // Shown until the product sends its first data.
    emptyLead: "Your practice databases will be listed here, ready to download, as soon as the first one is built.",
    emptyItems: ["Each database: company type, tables and rows", "Download links for your team", "How much of your plan you have used"],
    setupStep: "Tell us which company types you need",
  },
];

// Only the products this user's plan includes. Nothing else is shown.
export const productsForGroups = (groups = []) =>
  groups.includes(ADMIN_GROUP)
    ? CONSOLE_PRODUCTS
    : CONSOLE_PRODUCTS.filter((p) => groups.includes(p.group));
