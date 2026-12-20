# Visual preservation evidence

## Protected source baseline

- Archived original files are recoverable in `docs/frontend/legacy-reference/` and are not served.
- Active original CSS is `src/styles/styles.css`, byte-for-byte from the legacy `styles.css`.
- Recorded and current SHA-256: `1F45642159D7D8D4EDED24A71796BBED100F0B2C868B318E929842FBA65FCB27`.
- Bootstrap CSS remains imported before original CSS in `src/main.jsx` (Bootstrap 5.3.3).
- New UI additions live in `storefront.css`, `accessibility.css` where present, `account.css`, `commerce.css`, and `admin.css`; original token values and global design rules are not redefined.

## Protected design mapping

| Region | Legacy selectors/content | Current React owner | Observed result |
|---|---|---|---|
| Brand/V mark | `.brand-mark`, wordmark | `BrandLogo` | Rotated mint mark and coral shadow retained |
| Sticky nav | `.site-nav`, `.nav-link`, search and pill | `Navbar` | Dark teal blur, links, mobile expansion; cart count is local demo quantity |
| Hero | `.hero`, decorative shapes, original copy/photo/sticker/buttons | `HeroBanner` | Two-column composition, hierarchy, colors, shape/sticker and calls to action retained |
| Categories | `.category-card`, overlay/photo/title | `CategoryCard` | Same photographic card/overlay structure and responsive grid |
| Product cards | `.product-card`, `.product-photo`, `.product-body`, `.wish` | `ProductCard` | Existing card geometry, typography, image ratio and heart/hover styling reused |
| Auth | `.auth-visual`, `.auth-content`, `.auth-form` | `AuthLayout`, `AuthVisual`, login/signup pages | Desktop split and mobile signup order retained |
| Footer | `.footer` | `Footer` | Dark teal columns and brand footer retained |

## Screenshot evidence and limitations

`npm run test:visual` was run on 2026-12-14. It captured legacy/React homepage, login and signup at 1440×900 and 390×844 in `tests/visual/captures/`. The runner now exercises the local seed and does not mock or call catalog APIs. I visually inspected the React homepage desktop, login desktop and signup mobile captures.

Remote legacy images did not load in the browser capture (`0/N` legacy `<img>` elements loaded). React pages use the repository's successful local fallback image when remote image URLs fail; their tally therefore reflects fallback loading, not successful Unsplash delivery. Thus, layout, copy, color, class-based composition and auth panel ordering are visibly preserved, but photographic parity with the original Unsplash assets is **not verified**. No pixel-diff score is claimed. The exact desktop/mobile screenshot artifacts are the evidence; do not interpret fallback imagery as an approved replacement for the remote hero photo.

## Content changes that protect truthfulness

- Removed unsupported numerical storefront claims from the hero while retaining its metric-like visual rhythm with editorial labels.
- Removed the fabricated fixed-price Nomad Desk Kit offer, unsupported discount/limited stock claim, fake review/rating claims, static bag quantity and payment form from active storefront content.
- Replaced the membership discount promise with a truthful signup invitation.
- Reused the original photo URLs in source/presentation metadata and retained safe local fallback behavior.

No changes were made to protected stylesheet bytes. Current visual differences are limited to truthful business copy, dynamic demo catalog content, stateful navigation and fallback imagery when remote photos are unreachable.
