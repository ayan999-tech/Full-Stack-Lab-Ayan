# Frontend audit — Prompt 01

## Workspace and runtime

- Authorized root: `C:\Users\DELL\Desktop\Full-Stack-Lab\LAB-11`; confirmed as the active working directory.
- Node: v24.11.1. npm: 11.6.2. No package manifest existed at first inspection.
- No `AGENTS.md` exists in LAB-11 or its parent directory chain.
- The Git worktree is rooted above LAB-11; the four original UI files and roadmap were untracked (`LAB-11/...`) and had no committed recovery baseline. No Git commits or backend writes were made.
- Legacy references now live in `docs/frontend/legacy-reference/`, outside served `public/` and `src/` paths.
- Backend check: `127.0.0.1:3001` connection refused for `/`, `/health`, `/products`, `/products/featured` and `/categories`. Swagger and exact DTO response contracts could not be inspected.

## Legacy inventory

| File | Lines (observed) | Bytes | SHA-256 | Findings / destination |
|---|---:|---:|---|---|
| `index.html` | 596 | 41,212 | `23100C4CC6DA879FE0F6551C153255E267BD6BDCE9DAD3B85F78A3C6ED495314` | Navbar, hero, six category cards, one editorial feature, eight hand-coded products, promo, seller form/preview, quick-shop, static cart/edit, card checkout, testimonials and footer. Active entry is now Vite; original is archived. |
| `login.html` | 65 | 3,871 | `5B0C6DC6A17EBB3A6EB975FBD6C28D4F5436E89797E62501F04024795ADC048D` | Split visual/form layout; inert reset link and redirect form. Replaced by `/login`; original is archived. |
| `signup.html` | 61 | 4,017 | `F55AA1348E65A782B7AB79510A9AADAA6ACECA6379522D5BB654C9F7BF99C25F` | Mirrored split auth layout, no matching logic. Replaced by `/signup`; original is archived. |
| `styles.css` | 918 | 15,679 | `1F45642159D7D8D4EDED24A71796BBED100F0B2C868B318E929842FBA65FCB27` | Protected source copied byte-for-byte to `src/styles/styles.css`; original archived. |

Historical sections match the roadmap inventory: marketing hero/categories/products; prototype seller/cart/checkout operations; unverified reviews; and static auth redirects. All production navigation anchors and `.html` links were removed from the migrated UI. Bootstrap 5.3.3 preceded the original stylesheet in legacy HTML; the React entry preserves that cascade order through imports.

## Design / source dependency audit

- Protected CSS tokens and typography remain unchanged; breakpoint rules at 991px and 575px are present in the archived and active CSS copies.
- Remote Unsplash URLs remain for the signature hero, authentication panels and category photography; product imagery uses API image URLs, with a shared workspace fallback.
- No locally bundled fonts or image assets were found. Bootstrap is now installed locally rather than loaded from CDN.
- Static counts, old prices, sale badges, ratings, dispatch and discount claims were removed or rewritten as neutral editorial content. No old `#cart`, `#checkout` or seller-action destination remains active.
- The hero’s original dark teal, text, CTA classes, photo, sticker, geometric pseudo-elements and existing `.hero-art` image animation are retained. Static “4.9/5”, “48h”, “01%” metrics were replaced with non-quantified editorial descriptors to avoid unsupported claims.

## Migration matrix

| Legacy region | Original selectors / content | React destination | Scope decision |
|---|---|---|---|
| Header | `.site-nav`, `.brand-mark`, `.nav-search`, `.cart-pill` | `Navbar`, `BrandLogo` | Router links, URL search, controlled mobile menu, neutral zero bag indicator. |
| Hero | `.hero`, `.hero-art`, `.hero-sticker`, `.btn-mint` | `HeroBanner` | Preserved copy, composition, image, geometry and CTAs; metrics made truthful. |
| Six category cards | `.category-card`, `.category-overlay` | `CategoryCard`, `CategoryGrid` | Actual API category identities; original images are presentation metadata; counts derived from products. |
| Featured editorial | `.featured-card`, `.feature-copy` | `FeaturedCollection` | Real featured product when available, otherwise editorial collection link; no invented kit/price. |
| Eight product cards | `.product-card`, `.product-photo`, `.product-body`, `.product-meta`, `.price` | `ProductCard`, `ProductGrid` | API-driven cards; unsupported discounts, stars, wish/cart actions omitted. |
| Membership strip | `.promo-strip` | `MembershipBanner` | Original mint composition; no unverified 10% promise. |
| Seller form and preview | `.add-product`, `.preview-card` | Archived for Prompt 02 admin create/edit | Not part of public homepage. |
| Quick shop | `.qty-box`, product image/form | `ProductDetailsPage` | Dynamic route, actual data and working quantity selector; add/wishlist actions honestly deferred. |
| Cart, edit and checkout | `.cart-item`, `.edit-table`, `.summary-card` | Archived for Prompt 02 | No fake cart totals; card collection UI removed from active app. |
| Testimonials | `.review-card`, `.stars`, `.avatar` | Brand editorial cards | No fabricated review or rating claims. |
| Login/signup | `.auth-visual`, `.auth-content`, `.auth-form`, `.benefit-line` | `AuthLayout`, auth pages, `AuthVisual`, `PasswordField` | Original split layouts retained; local validation only. |
| Footer | `.footer` | `Footer` | Real Router links and current React technology label. |

## Known limitations

No live backend payloads, server CORS behavior or product/category response shapes were available: read-only probes of the known local routes were connection-refused. Browser captures were subsequently made at 1440×900 and 390×844 for archived source and React pages under `tests/visual/captures/`. Because the legacy entry had already been replaced, these are source-replay comparisons, not a before-change capture. External image hosts were unreachable in the browser; the React pages use their local broken-image fallback, so photographic parity cannot be certified. Full original source hashes are listed above and match the archived copies.
