# Beatrice Wellness — cinematic ecommerce storefront

React and Vite power the bilingual Beatrice Wellness shop. The mobile storefront displays one featured pack at a time. Swipe across the product or tap the arrows to switch packs. Vertical scrolling moves the camera and changes the product angle with native page scrolling. Select View in 3D to load a draggable Three.js model. Phones without WebGL can scrub a shorter range of pre-rendered angles.

The responsive storefront includes eight reference listings, home and shop routes, product detail pages, search, categories, sorting and price filters, persistent saved products and cart, a quantity stepper, and a WhatsApp order preview in English and Kiswahili.

This is a client-side demo, not a live production shop. The catalogue and packaging reference images are provisional: verify current Tanzanian product packaging, availability, permission to use the images and real prices with the business before launch. The product images are illustrative references, not evidence of inventory. Generated pool images provide separate widescreen and portrait backgrounds. The hands holding aloe and the service desk are illustrations. The film uses a generated garden scene alongside the original Higgsfield backgrounds. No business WhatsApp number is configured; the demo can copy an order or open WhatsApp to choose a recipient. No payment, customer accounts, server-side order storage or inventory is live.

## Develop
`npm install`; `npm run dev`; `npm test`; `npm run build`.

## Store routes

Home opens the interactive product collection. Use `#shop`, `#saved` and `#product/ever-shield` for browsing and details. The Aloe Edit at `#edit` follows three products with linked scroll chapters. Studio at `#studio` combines the film, products and event inquiries. The business profile is at `#story`. Contact at `#contact` prepares an editable WhatsApp inquiry by topic and offers a separate Instagram link.

The four illustrated GLB models in `public/assets/3d/` come from `scripts/build_models.py`. The models have photo-projected front labels and simplified sides and backs.

## Mobile store and Studio

The home scene uses four 5 × 5 WebP sheets of transparent Blender frames. The initial view only needs the background and covers. Motion preferences and data saver control when a sheet loads. To regenerate the media, use Blender with Cycles, then FFmpeg with libwebp and libx264.

```sh
blender -b -t 6 -P scripts/collection_turns.py
sh scripts/encode_turns.sh
sh scripts/studio_film.sh
```

The film plays on request on the dedicated Studio & events page. The product link follows each 2.5-second shot. Keep the order in src/Pages.jsx synchronized with scripts/studio_film.sh when editing it. Event inquiries use the support sheet until Beatrice supplies confirmed dates and venues.
