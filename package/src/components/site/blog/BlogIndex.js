// Blog page body: Series, Latest articles, Archive.
import React from "react";
import { useStaticQuery, graphql, Link } from "gatsby";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import BlogGrid from "./BlogGrid";
import Button from "../../general/Button";
import { readMinutes, byNewest, blogUrl, seriesUrl, articleDate, formatDate } from "../../../utils/blogMeta";

const LATEST_COUNT = 9;

const query = graphql`
{
  allContentfulBlog {
    nodes {
      friendlyTitle
      slug
      url
      redirectCaption
      shortDescription
      category
      seriesPart
      publishDate
      createdAt
      mainDescription {
        raw
      }
      image {
        gatsbyImageData(layout: CONSTRAINED, placeholder: DOMINANT_COLOR)
      }
      series {
        ... on ContentfulBlogSeries {
          title
          slug
        }
      }
    }
  }
  allContentfulBlogSeries(sort: { order: ASC }) {
    nodes {
      title
      slug
      description {
        description
      }
      schedule
      plannedParts
      coverImage {
        gatsbyImageData(layout: CONSTRAINED, placeholder: DOMINANT_COLOR)
        description
      }
    }
  }
}
`;

const SectionTitle = ({ title, subtitle }) => (
  <div className="blogSection__title">
    <h2 className="heading-2 heading-2--dark">{title}</h2>
    {subtitle && <p className="blogSection__subtitle">{subtitle}</p>}
  </div>
);

const SeriesCard = ({ series, parts }) => {
  const latest = parts[parts.length - 1];
  const count = Math.max(series.plannedParts || 0, parts.length);
  const tag = [
    count ? `${count} article${count === 1 ? "" : "s"}` : null,
    series.schedule,
  ].filter(Boolean).join(" · ");
  const cover = getImage(series.coverImage);

  return (
    <article className="seriesCard">
      <Link to={seriesUrl(series)} className="seriesCard__cover">
        {cover && (
          <GatsbyImage image={cover} className="seriesCard__image" alt={series.coverImage?.description || series.title} />
        )}
        <div className="seriesCard__coverText">
          <span className="seriesCard__eyebrow">Series</span>
          <span className="seriesCard__name">{series.title}</span>
        </div>
      </Link>
      <div className="seriesCard__body">
        {tag && <span className="blogChip">{tag}</span>}
        {series.description?.description && (
          <p className="seriesCard__text">{series.description.description}</p>
        )}
        {latest && (
          <p className="seriesCard__latest">
            <strong>Latest:</strong> Part {latest.seriesPart} · {latest.friendlyTitle}
          </p>
        )}
        <Button specifiedClass="seriesCard__button" url={seriesUrl(series)} caption="Read the series" />
      </div>
    </article>
  );
};

const BlogIndex = () => {
  const data = useStaticQuery(query);

  const blogs = (data?.allContentfulBlog?.nodes ?? [])
    .map((b) => ({ ...b, readMinutes: readMinutes(b.mainDescription?.raw) }))
    .sort(byNewest);
  const seriesList = data?.allContentfulBlogSeries?.nodes ?? [];

  const partsOf = (s) =>
    blogs
      .filter((b) => b.series?.slug === s.slug)
      .sort((a, b) => (a.seriesPart || 0) - (b.seriesPart || 0));

  const latest = blogs.slice(0, LATEST_COUNT);
  // Archive = only articles older than the latest 9 shown above.
  const archive = blogs.slice(LATEST_COUNT);

  return (
    <div className="blogIndex">
      {seriesList.length > 0 && (
        <section className="blogSection">
          <SectionTitle title="Series" subtitle="Multi-part deep dives on AI at work" />
          {seriesList.map((s) => (
            <SeriesCard key={s.slug} series={s} parts={partsOf(s)} />
          ))}
        </section>
      )}

      <section className="blogSection">
        <SectionTitle
          title="Latest articles"
          subtitle={seriesList.length > 0 ? "From all series and topics" : null}
        />
        <div className="blogGrid blogGrid--index">
          <BlogGrid blogs={latest} />
        </div>
      </section>

      {archive.length > 0 && (
        <section className="blogSection">
          <SectionTitle title="Archive" subtitle="Earlier articles" />
          <div className="blogArchive">
            {archive.map((b) => (
              <Link key={blogUrl(b)} to={blogUrl(b)} className="blogArchive__row">
                <span className="blogArchive__title">
                  {b.friendlyTitle}
                  {articleDate(b) && (
                    <span className="blogArchive__date">{formatDate(articleDate(b))}</span>
                  )}
                </span>
                <span className="blogArchive__read">Read →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogIndex;
