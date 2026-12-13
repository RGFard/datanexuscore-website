import React from "react";

import TopNav from "./TopNav";
import SideNav from "./SideNav";

const Header = ({ siteMetadata, consoleMode }) => {
    return (
        <header className="header">
            <TopNav siteMetadata={siteMetadata} consoleMode={consoleMode} />
            <SideNav siteMetadata={siteMetadata} consoleMode={consoleMode} />
        </header>
    );
};

export default Header;