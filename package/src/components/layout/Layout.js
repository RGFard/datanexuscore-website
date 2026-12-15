import React from "react";
import { useStaticQuery, graphql } from "gatsby";

import Header from "./header/Header";
import Footer from "./footer/Footer";

import { SiteMetadataContext } from "../../context/SiteMetadataContext";
import { CaptionContext } from "../../context/CaptionContext";
import { AuthProvider, useAuth } from "../../context/AuthContext";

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

export const isConsolePath = (pathname = "") => /^\/console(\/|$)/.test(pathname);

const Layout = ({ children, location }) => (
  <AuthProvider>
    <LayoutBody location={location}>{children}</LayoutBody>
  </AuthProvider>
);

const LayoutBody = ({ children, location }) => {
  // Signed in to the Console, the page works like an app with its own short menu
  // (Dashboard + the user). The sign-in page itself keeps the normal site menu,
  // since nobody is signed in yet. Both keep the footer, below the first screen.
  const { status } = useAuth();
  const consoleMode = isConsolePath(location?.pathname) && status === "signedIn";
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
    <SiteMetadataContext.Provider value={siteMetadata}>
      <CaptionContext.Provider value={captions}>
        <div className="container">
          {/* The slogan, for screen readers. Each page has its own h1. */}
          <p className="container__hidden">{header}</p>

          <Header siteMetadata={siteMetadata} consoleMode={consoleMode} />

          <main className="container__main">
            {children}
          </main>

          <Footer
            siteMetadata={siteMetadata}
            icons={icons}
            consoleMode={consoleMode}
          />
        </div>
      </CaptionContext.Provider>
    </SiteMetadataContext.Provider>
  );
};

export default Layout;
