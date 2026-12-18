/**
 * @type {import('gatsby').GatsbyConfig}
 */

require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
});

module.exports = {
  plugins: [
    {
      // charset: false stops Sass from putting a byte-order mark (BOM) at the
      // start of the compressed CSS. Gatsby inlines that CSS in a <style> tag,
      // where the BOM breaks the first rule (.btn__specs size), so every button
      // lost its width and height.
      resolve: `gatsby-plugin-sass`,
      options: { sassOptions: { charset: false } },
    },
    `gatsby-plugin-image`,
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    {
      resolve: `gatsby-source-contentful`,
      options: {
        spaceId: `8xjtcyj0blxi`,
        accessToken: process.env.CONTENTFUL_API_KEY,
      },
    }
  ]
};