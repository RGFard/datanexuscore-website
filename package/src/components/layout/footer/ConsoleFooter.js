import React from "react";
import { Link } from "gatsby";

import FooterItemList from "./FooterItemList";
import Button from "../../general/Button";
import { useAuth } from "../../../context/AuthContext";
import { productsForGroups } from "../../../data/products";
import { CONTACT_EMAIL, LINKEDIN_URL, YOUTUBE_URL } from "../../../utils/seo";

// Footer under the Console once signed in. Same look as the public footer, but
// the services list becomes the user's own products and the quick menu becomes
// help and account links. Public pages keep the normal footer.
const mail = (subject, user) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `\n\n---\nConsole account: ${user?.email ?? ""}`
  )}`;

const Column = ({ title, children }) => (
  <div className="footer__item">
    <div className="footer__item-title">{title}</div>
    <div className="footer__item-list footer__item-list--console">{children}</div>
  </div>
);

const ConsoleFooter = ({ icons }) => {
  const { user, signOut } = useAuth();
  const products = productsForGroups(user?.groups);

  return (
    <footer className="footer footer--console">
      <div className="footer__item footer__item--1">
        <div className="footer__item-title">your console</div>
        <div className="footer__item-about">
          <p>
            Signed in as <span className="footer__console-email">{user?.email}</span>
          </p>
          <div className="footer__item-about-footer">
            <Button specifiedClass="footer__item-button" caption="Go to dashboard" url="/console/" />
          </div>
        </div>
      </div>

      <Column title="your products">
        {products.length === 0 && <span className="footer__console-muted">None yet</span>}
        {products.map((p) => (
          <Link key={p.key} to={`/console/#${p.key}`} className="footer__item-caption--link footer__console-link">
            <span className="footer__console-dot" style={{ "--c": p.color }} />
            {p.shortName}
          </Link>
        ))}
      </Column>

      <Column title="help">
        <a href={mail("Console support", user)} className="footer__item-caption--link footer__console-link">Email support</a>
        <a href={mail("Problem report", user)} className="footer__item-caption--link footer__console-link">Report a problem</a>
        <Link to="/pricing/" className="footer__item-caption--link footer__console-link">Add a product</Link>
      </Column>

      <Column title="account">
        <Link to="/console/#account" className="footer__item-caption--link footer__console-link">Account settings</Link>
        <Link to="/console/#account" className="footer__item-caption--link footer__console-link">Change password</Link>
        <button type="button" onClick={signOut} className="footer__console-link footer__console-signout">Sign out</button>
      </Column>

      <div className="footer__item">
        <div className="footer__item-title">follow us</div>
        <div className="footer__item-list">
          <FooterItemList icons={icons} type="icon" list={[{ name: "linkedin", url: LINKEDIN_URL }, { name: "youtube", url: YOUTUBE_URL }]} />
        </div>
      </div>

      <div className="footer__console-bottom">
        <span>© {new Date().getFullYear()} DataNexus core</span>
        <Link to="/">Back to datanexuscore.com →</Link>
      </div>
    </footer>
  );
};

export default ConsoleFooter;
