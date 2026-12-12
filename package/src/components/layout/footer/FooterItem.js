import React from "react";
import FooterItemList from "./FooterItemList";
import { LINKEDIN_URL } from "../../../utils/seo";

const FooterItem = ({ siteMetadata, icons, services = [] }) => {
  const { quickMenu, followUs } = siteMetadata;

  const normalizedServices = services.map(service => ({
    name: service.friendlyTitle,
    url: service.url,
  }));

  // Only LinkedIn is shown under "follow us": the company has no X, YouTube,
  // Facebook or Instagram pages yet, and icons that go nowhere look unfinished.
  const linkedin = (followUs ?? []).find(item => /linkedin/i.test(item?.name ?? ""));
  const socialLinks = [{ name: linkedin?.name ?? "linkedin", url: LINKEDIN_URL }];

  const footerItems = [
    { title: "quick menu", type: "text", list: quickMenu },
    { title: "services", type: "text", list: normalizedServices },
    { title: "follow us", type: "icon", list: socialLinks },
  ];

  return footerItems.map((footerItem, index) => {
    const { title, list, type } = footerItem;

    return (
      <div className="footer__item" key={title}>
        <div className="footer__item-title">{title}</div>
        <div className="footer__item-list">
          <FooterItemList
            icons={icons}
            type={type}
            list={list}
          />
        </div>
      </div>
    );
  });
};

export default FooterItem;
