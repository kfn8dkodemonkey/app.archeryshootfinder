// gatsby-ssr.js
import React from "react"

export const onRenderBody = ({ setHeadComponents, setPostBodyComponents }) => {
  setHeadComponents([
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
      key="bootstrap-icons"
    />,
    // Snipcart v2 CSS
    <link
      key="snipcart-css"
      href="https://cdn.snipcart.com/themes/2.0/base/snipcart.min.css"
      rel="stylesheet"
      type="text/css"
    />,
  ])

  setPostBodyComponents([
    // jQuery (required for Snipcart v2)
    <script
      key="jquery"
      src="https://code.jquery.com/jquery-3.4.1.min.js"
      integrity="sha256-CSXorXvZcTkaix6Yvo6HppcZGetbYMGWSFlBw8HfCJo="
      crossOrigin="anonymous"
    />,
    // Snipcart v2
    <script
      key="snipcart-js"
      src="https://cdn.snipcart.com/scripts/2.0/snipcart.js"
      data-api-key="ZDY2ZThjZmMtYTQzYS00YTVjLWFhMTQtYTMyOTE3NWEyNmJkNjM2ODAyNjEzODcxNDY5NTQ3"
      id="snipcart"
      data-api-allowed-checkout-options="registered"
    />,
  ])
}
