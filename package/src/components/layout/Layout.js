import React from "react";
import { useStaticQuery, graphql } from "gatsby";

import Header from "./header/Header";
import Footer from "./footer/Footer";

import { SiteMetadataContext } from "../../context/SiteMetadataContext";
import { CaptionContext } from "../../context/CaptionContext";
import { AuthProvider } from "../../context/AuthContext";

const query = graphql`
{
  captions: allContentfulJsonContent(filter: { name: { eq: "caption" } }) {
    nodes {
      childrenContentfulJsonContentObjectJsonNode {
        internal {
          content
        }
      }
    }
  }

  icons: allContentfulJsonContent(filter: { name: { eq: "icon" } }) {
    nodes {
      childrenContentfulJsonContentObjectJsonNode {
        internal {
          content
        }
      }
    }
  }

  siteMetadata: allContentfulSite {
    nodes {
      data {
        title
        description
        author
        header
        quickMenu {
          name
          url
          type
        }
        followUs {
          name
          url
        }
      }
    }
  }
}
`;

// The Console (/console/) is an app, not a marketing page: it gets a short menu
// (Home + the signed-in user) and no site footer.
export const isConsolePath = (pathname = "") => /^\/console(\/|$)/.test(pathname);

const Layout = ({ children, location }) => {
  const consoleMode = isConsolePath(location?.pathname);
  const data = useStaticQuery(query);

  /* -------------------------
     Site metadata (structure)
  -------------------------- */
  const siteMetadata = data?.siteMetadata?.nodes?.[0]?.data ?? {};
  const header = siteMetadata?.header ?? "";

  /* -------------------------
     Icons (raw JSON nodes)
  -------------------------- */
  const icons =
    data?.icons?.nodes?.[0]
      ?.childrenContentfulJsonContentObjectJsonNode ?? [];

  /* -------------------------
     Captions (parsed once)
  -------------------------- */
  const rawCaptions =
    data?.captions?.nodes?.[0]
      ?.childrenContentfulJsonContentObjectJsonNode?.[0]
      ?.internal?.content;

  const parsedCaptions = rawCaptions ? JSON.parse(rawCaptions) : null;

  const captions = Array.isArray(parsedCaptions)
    ? parsedCaptions[0] ?? {}
    : parsedCaptions ?? {};

  return (
    <AuthProvider>
    <SiteMetadataContext.Provider value={siteMetadata}>
      <CaptionContext.Provider value={captions}>
        <div className="container">
          {/* The slogan, for screen readers. Each page has its own h1. */}
          <p className="container__hidden">{header}</p>

          <Header siteMetadata={siteMetadata} consoleMode={consoleMode} />

          <main className="container__main">
            {children}
          </main>

          {!consoleMode && (
            <Footer
              siteMetadata={siteMetadata}
              icons={icons}
            />
          )}
        </div>
      </CaptionContext.Provider>
    </SiteMetadataContext.Provider>
    </AuthProvider>
  );
};

export default Layout;
