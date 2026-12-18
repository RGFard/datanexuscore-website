import React from "react";
import { useStaticQuery, graphql } from "gatsby";

import {
  SITE_URL,
  BRAND,
  absoluteUrl,
  imageUrl,
  organizationJsonLd,
  websiteJsonLd,
  breadcrumbJsonLd,
  isNoindexPath,
} from "../../utils/seo";

const query = graphql`
{
  siteMetadata: allContentfulSite {
    nodes {
      data {
        description
      }
    }
  }
}
`;

// Used through Gatsby's Head API (`export const Head` in each page), so everything
// here ends up in the page's <head> where search engines and link previews read it.
//
// pageTitle   – shown as "<pageTitle> | DataNexus core" in the browser tab and in Google
// path        – the page's address (from the Head API's `location.pathname`), for the
//               canonical link and og:url
// image       – share image; a Contentful file url ("//images.ctfassets.net/...") or a
//               site path. Defaults to /og-image.png
// type        – "website" or "article"
// article     – { publishedTime, modifiedTime } for articles
// breadcrumbs – [{ name, path }] after Home, for the breadcrumb structured data
// jsonLd      – extra structured data objects for this page
// noindex     – keep the page out of search results
const Head = ({
  pageTitle,
  description,
  path = "/",
  image,
  imageAlt,
  type = "website",
  article,
  breadcrumbs,
  jsonLd = [],
  noindex = false,
}) => {
  const site = useStaticQuery(query).siteMetadata.nodes[0]?.data ?? {};
  const title = pageTitle ? `${pageTitle} | ${BRAND}` : BRAND;
  const desc = description || site.description;
  const url = absoluteUrl(path);
  const shareImage = imageUrl(image) || `${SITE_URL}/og-image.png`;

  const structuredData = [
    organizationJsonLd(),
    websiteJsonLd(),
    ...(breadcrumbs?.length ? [breadcrumbJsonLd(breadcrumbs)] : []),
    ...jsonLd,
  ];

  return (
    <>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={desc} />
      {noindex || isNoindexPath(path) ? (
        <meta name="robots" content="noindex, follow" />
      ) : (
        <link rel="canonical" href={url} />
      )}

      <meta property="og:site_name" content={BRAND} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={shareImage} />
      <meta property="og:image:alt" content={imageAlt || pageTitle || BRAND} />
      <meta property="og:locale" content="en_US" />
      {article?.publishedTime && (
        <meta property="article:published_time" content={article.publishedTime} />
      )}
      {article?.modifiedTime && (
        <meta property="article:modified_time" content={article.modifiedTime} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={shareImage} />

      <link rel="icon" href="/favicon.ico?v=3" sizes="48x48" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=3" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css?family=Josefin+Sans:300,400,400i|Nunito:300,300i&display=swap"
        rel="stylesheet"
      />

      {structuredData.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
    </>
  );
};

export default Head;
