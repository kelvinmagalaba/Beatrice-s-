# Beatrice Wellness Tanzania

A Swahili-first React storefront for an independent adviser. Run `npm ci`, `npm test`, `npm run dev` or `npm run build`. Serve the static `dist` folder at the site root.

## Storefront

- Four featured items, a goal filter, three-step finder, quick views, product details, saved items and a local cart. Featured picks are selected for the demo and do not represent audited sales rankings.
- Use `/?page=shop`, `/?item=015`, `/?page=faq`, `#partner`, `#studio`, `#edit`, `#story` and `#contact`. The model viewer loads on demand. A pre-rendered turn sequence works on devices without WebGL.
- Product and FAQ structured data come from the same records as the visible pages. A private site cannot be indexed publicly.
- The customer reviews the order and sends a WhatsApp draft. This site has no payment gateway, order storage or member verification. No identity number, PIN, card details or password are collected. Payment selection expresses a preference.
- For local delivery in Dar, the customer requests a quote by district. The map links to the Forever Tanzania office. Confirm availability, pickup, terms and shipping with the adviser. Regional delivery is estimated at TZS 8,000.
- Retail groups of three Aloe Vera Gel bottles use the Tri-Pak price. Member previews round a 5% discount per single item to the nearest TZS. The two offers are separate. The membership overview provides a way to ask about registration without using another sponsor's link.
- Feedback is private by default. Publish only approved reviews in `src/shopping.js`. No sample endorsements are displayed.

## Catalogue maintenance

Retail reference prices inclusive of VAT, item codes, package sizes and catalogue thumbnails were sourced from the [Tanzania product listing](https://aloesante.com/tza/en-tz/). Packaging and trademarks belong to their respective owners. Confirm pricing, media permissions and seller terms before a commercial launch. See [Forever Tanzania](https://foreverliving.com/tza/en-tz/contact-forever-living), [account comparison](https://foreverliving.com/tza/en-tz/compare-fbo-pc) and [customer FAQ](https://foreverliving.com/tza/en-tz/forever-living-faq).

Edit `src/stock.js` for the catalogue and `src/catalog.js` for pricing rules, WhatsApp and shipping. After a price change regenerate both static lists with `python3 scripts/price-list.py` from the project root using ReportLab and Node. Recheck the bundle and FAQ figures. Refresh product pictures under `public/assets/tz` using the three-digit code as the filename.
