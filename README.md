# Beatrice Wellness — cinematic ecommerce storefront

React + Vite, GSAP ScrollTrigger and Three.js. Original branding and an interactive, photo-based featured product line-up with scroll parallax, hover hotspots and product-to-bag animation. The separate Aloe Edit is a reversible three-chapter cinematic scroll story. The Aloe Ever-Shield product page provides an optional illustrative draggable 3D model with CSS fallback for devices without WebGL.

The responsive storefront includes eight reference listings, home and shop routes, product detail pages, search, categories, sorting and price filters, persistent saved products and cart, a quantity stepper, and a WhatsApp order preview in English and Kiswahili.

This is a client-side demo, not a live production shop. The catalogue and packaging reference images are provisional: verify current Tanzanian product packaging, availability, permission to use the images and real prices with the business before launch. The product images are illustrative references, not evidence of inventory. The cinematic backplates were created with Higgsfield. No business WhatsApp number is configured; the demo can copy an order or open WhatsApp to choose a recipient. No payment, customer accounts, server-side order storage or inventory is live.

## Develop
`npm install`; `npm run dev`; `npm test`; `npm run build`.

## Version 4 · 3D cinema showroom
Four custom, illustrative reference-packaging GLB models in `public/assets/3d/` were created using Blender (`scripts/build_models.py`). Front labels are photo-projected; the rear/side surfaces are simplified, not a measured manufacturer CAD model. The home and Aloe Edit experiences feature a sticky scroll-driven three-part scene, product selection and real-time Three.js camera/model motion. GPU-disabled browsers receive actual ray-traced Blender renders with interactive alternative angles. The four compatible product pages include original reference photography, two render angles, and a lazy-loaded 3D viewer. Existing shopping, search, favourites, cart and WhatsApp draft behavior is unchanged.

## Version 5 · mobile-first cinema
The homepage is now art-directed around a single featured product, with a full-viewport photographic scene, scroll-linked dolly/crossfade, and a 15-frame actual ray-traced 3D rotation sequence (WebP assets, about 225 KB total). No multi-product podium or GPU dependency in the home scene. The separate interactive GLB viewer remains available on product details. A 5-tab mobile nav includes a dedicated WhatsApp action, product pages have a fixed purchase bar, and the checkout has an always-visible order action. Real customer delivery, price, inventory and direct WhatsApp number remain unconfigured demo data.
