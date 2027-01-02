# Trident Molecular Sciences

Private prelaunch prototype; no accounts, payment processing, real ordering, or contact submissions. Open `index.html` with a modern browser, or serve the repository root with `python -m http.server 8000`. Keep the `assets` directory and both JavaScript files beside the HTML.

## Structure
- `index.html`: responsive site and page layouts, including home, catalog, material detail, COA library, quality, resources, contact, account, and prelaunch policies.
- `site.js`: routing, filters, sorting, product and document rendering, guide panels, and local-only form previews.
- `catalog-data.js`: approved public catalog data, intentionally empty until authentic records have been provided.
- `assets/`: optimized branding and illustrative laboratory imagery.

## Catalog data contract

The product and document arrays in `window.TMS_CATALOG` are not a database or an authorization boundary. Only records marked both `published: true` and `verified: true` display. Actual verification must occur independently before anyone changes these flags; they are not evidence of testing. Never add confidential information, personal data, unverified test reports, or secrets to this public-facing file.

Product record fields: unique string `id`, `name`, optional `identifier`, `area`, `format`, `description`, `molecularWeight`, `storage`, `image` (approved local or HTTPS image), Boolean `available`, `published`, and `verified`.

Document record fields: `productId` corresponding to an approved product, `type` (COA or SDS), exact `lot`, optional `issueDate`, approved local or HTTPS `url`, Boolean `published` and `verified`. Documents must match the actual lot and material. Do not invent values. A product without approved documents displays that limitation.

## Launch requirements

1. Confirm final packaging, verified product list and supporting documentation.
2. Review eligibility of materials and sales practices with qualified counsel; disclaimers alone do not establish compliance.
3. Implement server-side authentication, researcher qualification, authorization and database access controls; frontend flags and forms are not security controls.
4. Confirm legitimate business contact channels, finalized policies, and secure inquiry handling.
5. Review security, regulatory requirements, payment provider approvals, user privacy, and deployment before enabling any ordering.
