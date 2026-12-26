# SK47 Menswear — V8 (personal styling & self-hosted assets)

A ten-page static HTML, Tailwind CSS 4 and JavaScript menswear storefront. Includes homepage, catalog and eight product details pages with shared cart, wishlist and recent history.

## Run

Extract this archive, open the sk47-v8 folder in VS Code, and launch Live Server on index.html. Alternatively run:

    python -m http.server 8000

Open http://localhost:8000/index.html. The compiled Tailwind CSS and local assets are already included. A server is recommended so localStorage persists across pages.

Optional development build:

    npm ci
    npm run build
    npm run dev

The node_modules folder is omitted. The lockfile pins the installed packages.

## V7 changes

- Contact number supplied by requester: +91 72002 40311. All telephone and WhatsApp links use that number. WhatsApp order enquiries are prepared from the cart with an encoded message; the customer must send the message themselves. This is an enquiry, not a paid or confirmed order.
- Eight original, AI-generated illustrative product images, locally optimized into individual WebP files under assets/products. Each product card, product details, related products, zoom, wishlist/recent views and cart uses the correct SKU artwork. These are not actual photographs of store inventory. Native image resolution is approximately 444 × 444 pixels.
- Archivo variable font self-hosted from @fontsource-variable/archivo 6.0.0 (normal, weight and width axes; OFL license included).
- GSAP 3.12.5 and ScrollTrigger 3.12.5 self-hosted under assets/vendor. Preserved original license headers and added NOTICE.txt.
- Original local logo, three promotional hero banners and illustrative category WebP strip preserved.
- Replaced generic external showroom image with the photographic portion of the supplied campaign artwork. No claim that the image is a verified store interior.
- The user-supplied SK47 Google Maps iframe is now opt-in; the direct store listing link is also available. No embedded map automatically loads.
- No automatic third-party asset loads or embeds are required to render or interact with the site. Actual WhatsApp, phone and Google Maps actions still use their respective services.

## Project layout

- index.html: campaign carousel, category mega menu, featured styles, budget links, store info and FAQ.
- shop.html: category, size, price, saved-only and text filters, sorting, active chips and responsive cards.
- product-p1.html through product-p8.html: eight sample listings, local zoom, size selection, quantity, add-to-cart, buy-now, wishlist, related and recent items.
- products.js: shared catalog metadata.
- app.js: interactions and WhatsApp enquiry generation.
- styles.css, tailwind.input.css, tailwind.css: residual styles, Tailwind input and compiled utilities.
- assets: local product imagery, photos, logo, font files and GSAP vendor scripts.
- package.json and package-lock.json: development tools and exact dependency versions.

## Before public launch

The supplied WhatsApp number is configured, but account ownership or live delivery was not independently verified. Confirm with the store owner. The browser creates a WhatsApp enquiry with estimated totals; it does not send any message automatically.

The product photos are illustrative AI assets approved for demo use. Replace them with verified SKU photographs and update prices, descriptions, sizes, stock, colors, delivery, exchange policies, address and opening hours with confirmed store information before accepting customer orders. The supplied sale banner advertises up to 70% off; demo products currently show up to 50% off. Confirm the offer's qualifying items and terms. This static site does not include a stock database, payment gateway, backend order processing or customer authentication.

To change the contact number, update the static tel: and wa.me links in the ten HTML pages, and WA_NUMBER in app.js. For actual garment images, replace assets/products/p1.webp through p8.webp; retain the same paths or update products.js and corresponding HTML paths.

## Licenses

Archivo: see assets/fonts/LICENSE.
GSAP: see assets/vendor/NOTICE.txt and the preserved license headers.
Original supplied hero and logo assets retained. Product and category photography are generated illustrations.

## Verification
- Tailwind compilation, JavaScript syntax, 10 HTML files, internal links and duplicate ID checks.
- Browser test with ordinary motion settings: local Archivo font loaded, GSAP and ScrollTrigger 3.12.5 registered and animations exercised, eight local product and zoom images decoded, checkout link and encoded enquiry captured without sending an actual message. No external automatic requests, failed resource requests, HTTP errors or JS page errors in the tested path.
- Six homepage viewport widths from 320 to 1440 pixels checked for horizontal overflow.
- Visual QA found and corrected an empty cart message showing with filled carts; hidden state now takes precedence over display utilities. Cart totals and delivery are explicitly estimates.


## V8 — Personal style and outfit matching
- The existing shop.html includes the optional Find your style assistant; no duplicate product filter page or homepage filter.
- Colour filters are multi-select (OR across colours, AND with category, price, size, search and saved items). Colour labels and swatches use the actual colour of the illustrative product artwork rather than implying nonexistent variants.
- Undertone (warm, cool, neutral, not sure) and optional self-selected skin depth provide simple contrast and palette preferences. Featured sorting prioritizes suitable colours, but other options stay visible by default. A separate checkbox limits listings to suggested colours. Reset and active filter chips are available. These inputs are in page memory only; no selfie, identity inference, server request or persistence.
- Choose an owned top or pants and one of 14 colour groups, or choose a catalog product. Suggested colour palettes and the first actual matching product are displayed; match filters show the complementary garment type. All eight details pages link to the appropriate matching results. Matching, regular colours and normal filters can be shared by URL; skin preferences are not placed in URLs.
- Current catalogue has eight illustrative SKUs including two jeans, not a wide selection of chinos or trousers. Suggested colours that aren't stocked are explicitly labelled as styling ideas, not invented products. Matching rules are subjective styling heuristics, not scientific predictions or restrictions.
- User-supplied exact Google Maps embed loads on the explicit Load interactive map action only, preserving the zero-auto-external-request behavior. A direct link to the supplied store CID remains available. Live display of the third-party map requires internet; it was not verified against Google in automated tests.
- Research references: Baymard Institute, Consider Promoting Important Filters (https://baymard.com/research-articles/promoting-product-filters), Filtering UX: Display Applied Filters in an Overview (https://baymard.com/research-articles/how-to-design-applied-filters), and Jacamo Men's Colour Analysis (https://www.jacamo.co.uk/pages/mens-colour-analysis-what-colours-suit-you). Retail style advice is used as an inspiration only.

### V8 verification
Browser checks passed: colour filters and removable chips; palette ranking and optional filtering; no skin preference sent or persisted; two-way shirt/pants matching for catalogue products and owned colour choices; all eight product detail match links; URL restoration; mobile filter integration; responsive widths 320–1440; Google Maps iframe attribute assigned only after click. There were no JS page errors in these tested paths.
# sk-47menswear
