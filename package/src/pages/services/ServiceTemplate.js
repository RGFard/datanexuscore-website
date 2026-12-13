import React from "react";
import { graphql } from "gatsby";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import SeoHead from "../../components/general/Head";
import { serviceJsonLd, faqJsonLd, metaDescription } from "../../utils/seo";
import Video from "../../components/general/Video";
import setupRichText from "../../utils/setupRichText";
import PageIntro from "../../components/site/pageIntro/PageIntro";
import ServiceFaq from "../../components/site/services/ServiceFaq";
import serviceFaqs from "../../data/serviceFaqs";

const ServiceTemplate = ({ data }) => {
  const service = data?.contentfulService;
  if (!service) return null;

  const {
    friendlyTitle,
    slug,
    mainImage,
    description,
    video,
  } = service;

  const imageBlocks = data.allContentfulImageBlock?.nodes || [];
  const assets = data.allContentfulAsset?.nodes || [];

  const imageBlockMap = {};
  imageBlocks.forEach((b) => {
    imageBlockMap[b.contentful_id] = b;
  });

  const assetMap = {};
  assets.forEach((a) => {
    assetMap[a.contentful_id] = a;
  });

  const headerImage = getImage(mainImage?.gatsbyImageData);
  const videoUrl = video?.file?.url;
  // Dark header videos are dimmed so the page reads well. Light-mode videos
  // are marked with "light" in the asset's title or description and are not dimmed.
  const isLightVideo = /\blight\b/i.test(
    `${video?.title || ""} ${video?.description || ""}`
  );

  const bodyDescription = setupRichText({
    raw: description.raw,
    assetMap,
    imageBlockMap,
  });

  return (
    <>

      <main className="template2">
        {videoUrl ? (
          <div>
            <Video src={videoUrl} dark={!isLightVideo} />
          </div>
        ) : (
          <section className="template2__section--header">
            <div className="template2__section--header-text">
              {/* {friendlyTitle} */}
            </div>

            {headerImage && (
              <GatsbyImage
                image={headerImage}
                className="template2__section--header-image"
                alt={mainImage?.description || friendlyTitle}
              />
            )}
          </section>
        )}

        {data.contentfulPageIntro && (
          <PageIntro intro={data.contentfulPageIntro} />
        )}

        <section className="template2__section--body">
          <div className="template2__section--body-text">
            {bodyDescription}
          </div>
        </section>

        <ServiceFaq faqs={serviceFaqs[slug]} />
      </main>
    </>
  );
};

export const query = graphql`
  query getSingleService($slug: String) {
    contentfulService(slug: { eq: $slug }) {
      title
      friendlyTitle
      shortDescription
      slug
      mainImage {
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: DOMINANT_COLOR
        )
        description
        file {
          url
        }
      }
      updatedAt
      video {
        title
        description
        file {
          url
        }
      }
      description {
        raw
      }
    }

    contentfulPageIntro(slug: { eq: $slug }) {
      friendlyTitle
      description {
        raw
      }
      image {
        file {
          url
        }
      }
      video {
        file {
          url
        }
      }
    }

    allContentfulImageBlock {
      nodes {
        contentful_id
        alignment
        caption
        sideText {
          raw
        }
        image {
          description
          gatsbyImageData(
            layout: CONSTRAINED
            placeholder: BLURRED
          )
        }
      }
    }

    allContentfulAsset {
      nodes {
        contentful_id
        title
        description
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: BLURRED
        )
      }
    }
  }
`;

export default ServiceTemplate;

// Search keywords for each product, used in its structured data.
const SERVICE_KEYWORDS = {
  "ai-safety-guard-for-industrial-machines":
    "industrial AI safety, AI safety for machines, AI on the factory floor, AI guardrails for industrial control",
  "ai-coding-tools-control-center":
    "AI coding tools cost control, AI coding assistant spend, Copilot and Cursor spend dashboard, AI developer tools governance",
  "ai-data-guard-and-answer-checker":
    "AI data access control, LLM answer checking, AI hallucination detection, AI database guard",
  "practice-databases-for-ai-training":
    "synthetic company databases, AI agent training data, test data for AI agents, realistic practice databases",
};

export const Head = ({ data, location }) => {
  const service = data?.contentfulService;
  const name = service?.friendlyTitle;
  const description = metaDescription(service?.shortDescription);
  const image = service?.mainImage?.file?.url;
  return (
    <SeoHead
      path={location.pathname}
      pageTitle={name}
      description={description}
      image={image}
      imageAlt={service?.mainImage?.description || name}
      breadcrumbs={[
        { name: "Services", path: "/services/" },
        { name, path: location.pathname },
      ]}
      jsonLd={[
        serviceJsonLd({
          name,
          description,
          path: location.pathname,
          image,
          keywords: SERVICE_KEYWORDS[service?.slug],
        }),
        ...(serviceFaqs[service?.slug]?.length
          ? [faqJsonLd(serviceFaqs[service.slug])]
          : []),
      ]}
    />
  );
};
