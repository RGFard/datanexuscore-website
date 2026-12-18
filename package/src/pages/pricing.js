import * as React from "react";
import { graphql, Link } from "gatsby";

import "../sass/style.scss";
import { trackEvent } from "../utils/analytics";
import SeoHead from "../components/general/Head";
import Video from "../components/general/Video";

const PRODUCTS = [
  {
    name: "AI Safety Guard for Industrial Machines",
    text: "Lets AI read and monitor your machines, and blocks every change to a running one.",
    model: "Plant-wide version: per protected machine, monthly",
    color: "#e08a1e",
    badge: "Version 1: free open source",
  },
  {
    name: "AI Coding Tools Control Center",
    text: "One dashboard for what your teams spend on AI coding tools, and the rules for using them.",
    model: "Per developer seat, monthly",
    color: "#7d6cf0",
  },
  {
    name: "AI Data Guard and Answer Checker",
    text: "Keeps AI away from data it shouldn't touch, and checks its answers against your records.",
    model: "Per connected database, monthly",
    color: "#0ca9c5",
  },
  {
    name: "Practice Databases for AI Training",
    text: "Realistic company databases to train and test AI, without exposing real customer data.",
    model: "Per database package, one-time or yearly",
    color: "#16a37a",
  },
];

const STEPS = [
  { title: "Intro call", text: "A 30-minute call about your AI systems, your risks and what a good result looks like." },
  { title: "Scoped pilot", text: "A short pilot, usually 4 to 8 weeks, on one real use case. Scope and cost agreed up front." },
  { title: "Review and launch", text: "We review the results together. If it works for you, you move to a full plan at founding pricing." },
];

const PERKS = [
  "Founding-customer pricing, locked in at launch",
  "A direct line to the team building the product",
  "A real say in the roadmap and features",
  "Early access to every new release",
];

export default function PricingPage({ data }) {
  const videoUrl = data.allContentfulAsset.nodes[0]?.file?.url;

  return (
    <main className="template2">
      {videoUrl ? (
        <>
          <h1 className="container__hidden">Pricing and Early Access</h1>
          <Video src={videoUrl} title="Early Access" dark />
        </>
      ) : (
        <section className="pricingHero">
          <h1 className="pricingHero__title">Early Access</h1>
        </section>
      )}

      <div className="pricingPage">
        <section className="pricingPage__intro">
          <div>
            <h2 className="pricingPage__heading">Build it with us, and lock in founding pricing</h2>
            <p className="pricingPage__lead">
              Version 1 of the AI Safety Guard is out now as free open source. Its plant-wide version and
              our other three products are in development. We're taking on a small number of
              design partners: teams that run a short pilot with us, shape what we build, and keep
              founding-customer pricing when each product launches.
            </p>
          </div>
          <div className="pricingPage__why">
            <b>Why there are no prices yet</b>
            <p>
              We'd rather set prices with our first customers than guess. Your pilot tells us what the
              product is worth to you, and founding partners keep the best terms we ever offer.
            </p>
          </div>
        </section>

        <section className="pricingPage__section">
          <h2 className="pricingPage__heading">Products open for early access</h2>
          <div className="pricingPage__products">
            {PRODUCTS.map((p) => (
              <div className="pricingCard" style={{ "--c": p.color }} key={p.name}>
                <span className="pricingCard__badge">{p.badge || "In development"}</span>
                <h3 className="pricingCard__title">{p.name}</h3>
                <p className="pricingCard__text">{p.text}</p>
                <div className="pricingCard__model">
                  Planned pricing
                  <b>{p.model}</b>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="pricingPage__section">
          <h2 className="pricingPage__heading">How a pilot works</h2>
          <div className="pricingPage__steps">
            {STEPS.map((s, i) => (
              <div className="pricingStep" key={s.title}>
                <span className="pricingStep__num">{i + 1}</span>
                <b className="pricingStep__title">{s.title}</b>
                <p className="pricingStep__text">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="pricingPage__section">
          <h2 className="pricingPage__heading">What founding partners get</h2>
          <ul className="pricingPage__perks">
            {PERKS.map((perk) => (
              <li key={perk}><span className="pricingPage__check">&#10003;</span>{perk}</li>
            ))}
          </ul>
        </section>

        <section className="pricingCta">
          <div>
            <h3 className="pricingCta__title">Request early access</h3>
            <p className="pricingCta__text">
              Tell us which product interests you and what you'd like it to solve. We reply within one business day.
            </p>
          </div>
          <Link to="/contact/" className="pricingCta__btn" onClick={() => trackEvent("early_access_click", { page_path: "/pricing/" })}>Request early access &rarr;</Link>
        </section>
      </div>
    </main>
  );
}

export const query = graphql`
query PricingPageData {
    allContentfulAsset(
      filter: {
        title: { eq: "pricing-top-banner" }
        file: {
          contentType: { regex: "/^video\\//" }
        }
      }
    ) {
      nodes {
        file {
          url
        }
      }
    }
  }
`;

export const Head = ({ location }) => <SeoHead path={location.pathname} breadcrumbs={[{ name: "Pricing", path: "/pricing/" }]} pageTitle="Pricing and Early Access" description="DataNexus core products are in early access. Join as a design partner, run a short pilot and lock in founding-customer pricing." />;
