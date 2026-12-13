// gatsby-browser.js
import React from "react";
import Layout from "./src/components/layout/Layout";
import "./src/sass/style.scss";

// Before Dec 2026 the site was served without Cache-Control headers, so browsers
// kept old copies of page data for weeks. The first version of this fix only
// refreshed the first page a visitor opened, so other pages (for example
// /services/) could still flash the new content and then fall back to the old.
// Once per browser, re-download the page data for every page in the sitemap.
// Files served since the fix are revalidated on every visit, so this is enough.
const CACHE_REFRESH_KEY = "dn-cache-refresh-2026-12-all-pages";

const pageDataUrl = (pathname) => {
  const path = pathname.replace(/^\/|\/$/g, "");
  return `/page-data/${path === "" ? "index" : path}/page-data.json`;
};

const reload = (url) => fetch(url, { cache: "reload" });

const sitemapPaths = async () => {
  try {
    const res = await reload("/sitemap.xml");
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => {
        try {
          return new URL(m[1].trim()).pathname;
        } catch (e) {
          return null;
        }
      })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
};

export const onClientEntry = async () => {
  if (process.env.NODE_ENV !== "production") return;
  try {
    if (window.localStorage.getItem(CACHE_REFRESH_KEY)) return;
    const paths = new Set([window.location.pathname, ...(await sitemapPaths())]);
    const hashes = new Set();
    await Promise.all([
      reload("/page-data/app-data.json"),
      ...[...paths].map(async (path) => {
        const res = await reload(pageDataUrl(path));
        if (!res.ok) return;
        const { staticQueryHashes = [] } = await res.json();
        staticQueryHashes.forEach((hash) => hashes.add(hash));
      }),
    ]);
    await Promise.all(
      [...hashes].map((hash) => reload(`/page-data/sq/d/${hash}.json`))
    );
    window.localStorage.setItem(CACHE_REFRESH_KEY, "1");
  } catch (e) {
    // Never block the page over this.
  }
};

export const wrapPageElement = ({ element, props }) => (
  <Layout location={props.location}>{element}</Layout>
);

export const onRouteUpdate = ({ location }) => {
  if (process.env.NODE_ENV !== "production") return;

  if (!window.gtag) return;

  window.gtag("event", "page_view", {
    page_path: location.pathname + location.search,
  });
};
