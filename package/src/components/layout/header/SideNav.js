import React from "react";
import { Link } from "gatsby";

import { useAuth } from "../../../context/AuthContext";
import { CONSOLE_PATH } from "./TopNav";

const SideNav = ({ siteMetadata, consoleMode }) => {
  const { quickMenu = [] } = siteMetadata;
  const { status, signOut } = useAuth();
  const signedIn = status === "signedIn";

  // Same rules as the top menu: only "Home" inside the Console, and the Console
  // item becomes "Sign out" while someone is signed in.
  const consoleItems = signedIn
    ? [{ name: "Dashboard", url: CONSOLE_PATH }, { name: "Home", url: "/" }]
    : [{ name: "Home", url: "/" }];
  const items = (consoleMode ? consoleItems : quickMenu).map((item) =>
    item?.type === "button" ? { ...item, url: CONSOLE_PATH } : item
  );

  const closeNav = () => {
    const checkbox = document.getElementById("navi-toggle");
    if (checkbox) checkbox.checked = false;
  };

  return (
    <aside className="sidenav">
      <input
        type="checkbox"
        className="sidenav__checkbox"
        id="navi-toggle"
      />

      <label
        htmlFor="navi-toggle"
        className="sidenav__button"
        aria-label="Toggle navigation menu"
      >
        <div className="sidenav__icon">
          <span className="sidenav__icon-line"></span>
          <span className="sidenav__icon-line"></span>
          <span className="sidenav__icon-line"></span>
          <span className="sidenav__icon-cross">&times;</span>
        </div>
      </label>

      <div className="sidenav__background">&nbsp;</div>

      <nav className="sidenav__nav">
        <ul className="sidenav__list">
          {items
            .filter((item) => !(signedIn && item?.type === "button"))
            .map((item, index) => (
              <li key={`${item.url}-${index}`} className="sidenav__item">
                <Link
                  to={item.url}
                  className="sidenav__link"
                  onClick={closeNav}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          {signedIn && (
            <li className="sidenav__item">
              <button
                type="button"
                className="sidenav__link sidenav__link--button"
                onClick={() => {
                  closeNav();
                  signOut();
                }}
              >
                Sign out
              </button>
            </li>
          )}
        </ul>
      </nav>
    </aside>
  );
};

export default SideNav;
