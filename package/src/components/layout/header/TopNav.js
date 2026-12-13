import React from "react";
import { Link } from 'gatsby';

import Button from "../../general/Button";
import UserMenu from "./UserMenu";
import { useAuth } from "../../../context/AuthContext";

export const CONSOLE_PATH = "/console/";

const TopNav = ({ siteMetadata, consoleMode }) => {
    const { status } = useAuth();
    const signedIn = status === "signedIn";

    // Inside the Console the public menu is gone: signed in, there's a single
    // "Dashboard" item on the left next to the logo (the logo still leads back to
    // the site); on the sign-in card, just "Home" on the right.
    const showDashboard = consoleMode && signedIn;
    const quickMenu = consoleMode
        ? (signedIn ? [] : [{ name: "Home", url: "/" }])
        : siteMetadata?.quickMenu ?? [];

    return (
        <nav className={consoleMode ? "nav nav--console" : "nav"}>
            <ul className="nav__list">
                <li className="nav__item--1">
                    <Link to="/" className="nav__item-logo">
                        <p className="nav__item-logo--1st">Data</p>
                        <p className="nav__item-logo--2nd">Nexus</p>
                        <p className="nav__item-logo--3rd">core</p>
                    </Link>
                    <div className=""></div>
                </li>
                {showDashboard && (
                    <li className="nav__item nav__item--dashboard">
                        <Link to={CONSOLE_PATH} className="nav__item-link">
                            Dashboard
                        </Link>
                    </li>
                )}
                <li className="nav__item--2"></li>

                {quickMenu?.map((item, index) => {
                    const rawName = item?.name ?? "";
                    const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);

                    return item?.type !== "button" ? (
                        <li key={index} className="nav__item">
                            <Link to={`${item?.url}`} className="nav__item-link">
                                {name}
                            </Link>
                        </li>
                    ) : (
                        <li key={index} className="nav__item--last">
                            {signedIn ? (
                                <UserMenu />
                            ) : (
                                <Button
                                    specifiedClass="nav__item-console-btn"
                                    caption={name}
                                    url={CONSOLE_PATH}
                                />
                            )}
                        </li>
                    );
                })}

                {consoleMode && (
                    <li className="nav__item--last">
                        {signedIn && <UserMenu />}
                    </li>
                )}
            </ul>
        </nav>
    );
};

export default TopNav;
