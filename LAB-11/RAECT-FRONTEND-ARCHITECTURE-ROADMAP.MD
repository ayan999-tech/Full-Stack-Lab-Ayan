# VERDANT MARKET — React Frontend Architecture & Implementation Roadmap

**Status:** Approved planning baseline; implementation not started at time of planning.

**Purpose:** Repository-level architecture specification for Codex CLI. Read this document in full before writing code. It describes the intended product, visual preservation rules, feature architecture, API integration, implementation sequence and verification gates. It is not an instruction to rebuild the certified backend.

**Delivery constraint:** Exactly three planned Codex execution prompts, grouping the thirteen engineering phases (0–12) below. Each prompt must finish with a verified checkpoint and handoff. The three-prompt limit is a planning constraint, not a guarantee of execution time or successful completion.

## 1. Mission and scope

Transform the existing static HTML/CSS Verdant Market storefront into a modular, interactive React e-commerce SPA with dedicated feature screens, reusable components, React state, routing and real NestJS REST API integration. Preserve the original brand identity, hero, login and signup visual composition, Bootstrap grid, CSS colors and interactions. Expand the UI with consistent new pages, not a replacement theme.

React owns presentation, user interaction, client-side validation, navigation and orchestration. NestJS remains authoritative for identity, permissions, prices, stock, cart totals and order transitions. Never move trusted business rules exclusively into the browser.

The backend is the previously verified database-free academic implementation. No database, ORM, Redis, external persistence, live payment processing, shipping infrastructure, email delivery, upload infrastructure or deployment is included. Server data and sessions are volatile and single-instance. Observe telemetry remains unverified. The prior environment used Node v24.11.1, below the reported Nest schematics 24.x engine floor v24.15.0; verify current tool compatibility rather than assume it. Do not globally change Node without authorization.

## 2. Source inventory and forensic baseline

Inputs reviewed: `index.html` (596 lines), `login.html` (65), `signup.html` (61), `styles.css` (918): 1,640 source lines in the supplied copies. Three HTML pages, eleven main homepage sections, no script elements in the supplied HTML. There are three actual form elements in index (seller, quick shop and checkout), plus login and signup, for five forms total. Bootstrap 5.3.3 CSS is loaded from CDN, then custom CSS. Images are remote Unsplash references. Verify the live workspace before implementation; these files are a planning snapshot, not a guarantee that nothing has changed.

| Original source area | Observed gap | Destination |
|---|---|---|
| index navbar | Anchor links, static mobile toggler, search without behavior, bag count 2 | Navbar, router, search and cart context |
| #home | Signature hero, navigation to anchors, static marketing metrics | Home HeroBanner, preserve composition |
| Category cards | Six images, static counts and same shop target | Home showcase and category pages |
| #new | Static Nomad Desk Kit feature, price and limited-edition claim | FeaturedCollection and new arrivals |
| #shop | Eight duplicated product cards, hardcoded prices and badges | ProductCard, ProductGrid, Home and Shop |
| Promo strip | Static 10% offer and signup link | MembershipBanner, truthful copy |
| #add-product | Public seller form, only three category options, file input, static preview | Protected admin create/edit form |
| #add-cart | One hardcoded headphone detail, color/quantity selects, anchor submission | Dynamic ProductDetailsPage |
| #cart | Hardcoded products, quantities, subtotal, discount and total | CartPage |
| #edit-cart | Static table, nonfunctional quantity buttons and remove links | Merge into CartPage |
| #checkout | Address and card inputs, static totals and always-present demo confirmation | Checkout and actual order confirmation |
| #about | Static testimonials, ratings and buyer claims | About/editorial section, clearly illustrative |
| Footer | Anchor and .html links, prototype wording | Shared Footer with real navigation |
| login.html | Form action redirects to index, forgot link has no implementation, remember checkbox | LoginPage with API and session behavior |
| signup.html | Form action redirects to index, no password matching logic | SignupPage with API and validation |

Source sections: index hero lines 32–59, catalog/category/feature 60–249, promo 250–262, seller 263–318, quick shop 319–358, cart/edit 359–447, checkout 448–521, testimonials 522–565, footer 567–593. Login form lines 29–47; signup form 20–44. CSS tokens 1–15; hero 222–331; cards 334–527; forms/cart 551–681; auth 734–817; animation and breakpoints 820–918. These references are to the supplied snapshots.

## 3. Visual preservation contract

### 3.1 Protected design system

| Token | Value |
|---|---|
| --teal | #042f32 |
| --teal2 | #0a4547 |
| --mint | #d6ffcb |
| --ivory | #f8f7f1 |
| --sage | #eef5e9 |
| --coral | #ff8066 |
| --sand | #e8cfa8 |
| --ink | #172326 |
| --slate | #647174 |
| --line | #dce6de |
| --shadow | 0 18px 50px rgba(4, 47, 50, .1) |
| --radius | 1.25rem |
| --pill | 999px |
| --ease | 250ms cubic-bezier(.2, .7, .2, 1) |

Preserve Inter/system font stack (do not assume Inter is downloaded), heading hierarchy and letter spacing, 6.5rem default section spacing, pill buttons, card borders/shadows, hover lifts, image zoom, navbar blur, original V mark with rotated mint square and coral shadow, footer, auth layout and existing responsive breakpoints (991px and 575px). Preserve the original `styles.css` byte-for-byte by default; import Bootstrap 5.3.3 before it. New pages use scoped additive CSS loaded afterward, without changing protected selectors globally. Document any unavoidable visual or accessibility exception and compare against baseline. No Tailwind, replacement theme, generic dashboard kit or indiscriminate CSS rewrite.

### 3.2 Hero and authentication freeze

Hero: retain “Objects with purpose.”, existing headline wrapping/treatment, original workspace photograph URL from index.html, dark teal background, mint shapes, asymmetric rounded frame, floating animation, coral NEW SEASON EDIT sticker, CTA styling, two-column layout and mobile behavior. Preserve original composition and copy except necessary truthful treatment of static metrics and working route links. Do not add previously unused classes such as `.hero-copy` merely because they exist in CSS if doing so changes appearance. Preserve login visual-left/form-right and signup form-left/visual-right desktop layouts and original mobile ordering, images, headings and decorative shapes. Add validation feedback and accessible controls without redesigning.

### 3.3 Visual expansion grammar

Use dark teal editorial headers, coral eyebrow labels, ivory page canvas, sage secondary panels, white bordered cards, mint CTAs, existing radius/shadow and product imagery. New UI: breadcrumbs, filter panels, responsive tables, account navigation, admin sidebar, order timeline, status indicators, dialogs, notifications, skeletons and empty/error states. Use existing palette and semantic states; never rely on color alone. Take baseline screenshots at representative desktop/mobile widths before migration; compare protected regions after migration with animations stabilized and image/font loading controlled. Remote image availability may affect screenshots; retain actual original imagery or document an approved fallback. Wireframes below specify composition, not pixel-perfect screenshots.

## 4. Technology and dependency decisions

React + JavaScript ES6+ + JSX; Vite; React Router; Bootstrap 5.3.3; original CSS; native Fetch API; useState, useEffect, useContext, useReducer when warranted, useRef; Vitest, React Testing Library, Playwright; ESLint and Prettier. Verify compatible installed versions and Node engines in the actual workspace; pin reproducible versions through lockfile. No Next.js, SSR, Redux or another CSS framework by default. Use React-controlled mobile navigation rather than competing DOM mutation mechanisms. Add dependencies only for actual needs. Do not import backend secrets into Vite variables.

## 5. Layered architecture

```mermaid
flowchart TD
    U[Browser and user] --> A[React entry and providers]
    A --> R[Router and access boundaries]
    R --> L[Layouts and pages]
    L --> F[Feature and shared components]
    F --> H[Hooks and context state]
    H --> S[Feature API services]
    S --> C[Central HTTP client]
    C --> N[Verified NestJS REST API]
    N --> M[Middleware, guards, interceptors, pipes]
    M --> B[Controllers and services]
    B --> I[Process-local in-memory state]
```

Responses flow back to the client and update state/rendering; errors are handled through the backend exception path and client feedback. Diagram is conceptual: hooks may be called by pages and providers, and services are not independently registered lifecycle stages. Components render and capture events; hooks coordinate state and operations; API services encode endpoint contracts; HTTP client handles transport; backend enforces authoritative rules. Avoid circular imports, giant App.jsx, duplicated data-fetching logic or arbitrary abstractions.

### 5.1 Proposed source tree

```text
verdant-frontend/
  index.html                     # Vite entry, original HTML preserved separately
  package.json
  package-lock.json
  vite.config.js
  eslint.config.js
  .env.example
  .gitignore
  README.md
  public/assets/{images,icons}/
  src/
    main.jsx
    App.jsx
    app/AppProviders.jsx
    routes/{AppRoutes,ProtectedRoute,AdminRoute}.jsx
    layouts/{StorefrontLayout,AuthLayout,AccountLayout,AdminLayout}.jsx
    components/
      navigation/
      branding/
      buttons/
      forms/
      feedback/
      common/
    features/
      home/{pages,components}/
      products/{pages,components,hooks}/
      products/products.api.js
      categories/
      auth/
      users/
      wishlist/
      cart/
      checkout/
      orders/
      admin/
      about/
      system/
    context/{AuthContext,CartContext,WishlistContext,NotificationContext}.jsx
    hooks/
    services/httpClient.js
    config/
    constants/
    utils/
    styles/{styles,accessibility,storefront,account,admin}.css
  tests/{setup,integration,e2e,visual}/
  docs/frontend/
```

This is a proposed organization, not an obligation to create empty folders. Each feature owns pages, components, hooks and API functions as applicable; admin reuses domain APIs and components rather than duplicating them. Keep shared contexts only where needed. Verify actual frontend directory; do not assume the name above is already present. Preserve legacy source in a version-control checkpoint or safe reference directory before replacing the root index entry.

## 6. Routes, layouts and feature screens (28 total)

Use four nested layouts: StorefrontLayout (navbar/content/footer), AuthLayout (split visual/form), AccountLayout (storefront shell plus account navigation), AdminLayout (sidebar/header/content). Public routes permit browsing; authenticated routes require validated session; admin routes require verified server role. Route guards are UX, not server security. Use an internal safe return path after login; reject external redirect targets. Handle direct URLs, browser history, refresh, titles, focus and 404. Configure SPA fallback for local development and document future hosting needs without deploying.

### 6.1 Public storefront (8)

| Route | Page | Design and behavior |
|---|---|---|
| / | HomePage | Original hero, six-category showcase, featured editorial, popular grid, membership strip, editorial and footer. Move seller/cart/checkout out. Live catalog and category counts, real links. |
| /shop | ShopPage | Teal editorial title, search/sort row, filter sidebar or mobile drawer, responsive original cards. Search names/descriptions, category, price range, stock, featured, sort by name/price; clear filters, counts, no-results, loading. URL search params; local filtering when API lacks it. |
| /categories | CategoriesPage | Original photographic category cards in expanded responsive grid. Actual categories and derived product counts. |
| /categories/:categoryName | CategoryPage | Breadcrumbs, category heading/intro, matching grid, search/sort, real count, empty category and unknown category handling. Encode names correctly. |
| /new-arrivals | NewArrivalsPage | Sage editorial banner, featured presentation and recently created products. Use createdAt for recency and isFeatured separately; no invented Nomad product or price. |
| /products/:productId | ProductDetailsPage | Breadcrumbs, large product image and form panel, real description/price/stock, controlled quantity, add to bag, wishlist, related products. Handle bad IDs, missing products, stock conflicts. No fake variants. |
| /about | AboutPage | Brand storytelling, existing editorial photography and review-card style; label prototype testimonials/ratings or omit unsupported claims. |
| /wishlist | WishlistPage | Saved product cards, remove, add to bag, empty state. Browser-local non-sensitive IDs, not server-synced; reconcile deleted products. |

### 6.2 Authentication (2)

| Route | Page | Design and behavior |
|---|---|---|
| /login | LoginPage | Preserve split screen. Controlled email/password, visibility toggle, validation, pending state, real login, safe feedback for invalid credentials/rate limits, guest browse, signup link. Forgot/reset unsupported; no fake email. Remember control reflects documented session policy or is clearly disabled. |
| /signup | SignupPage | Preserve split screen. Name/email/password/confirm/terms controls, matching validation, visibility toggle, submit state, duplicate handling, real registration, navigate according to actual auth response. Do not send confirm/terms fields unless contract supports them. No public admin registration. |

### 6.3 Authenticated customer (8)

| Route | Page | Design and behavior |
|---|---|---|
| /cart | CartPage | Merge display/edit into one page. Existing white cart cards, qty-box controls, sticky dark summary on desktop. Get/add/update/remove/clear, count and totals from API, unavailable items, empty state, stock conflicts, pending controls. |
| /checkout | CheckoutPage | Original form/summary composition with review steps, account details and demo-order explanation. Fetch latest cart, reject empty, submit once, no real payment or unsupported shipping fields, failure retains cart. |
| /orders/:orderId/confirmation | OrderConfirmationPage | Sage success panel, reference/status/items and actual order retrieval, payment not processed, links to history/shop. Never infer success merely from URL. |
| /account | AccountPage | Teal welcome banner, profile/order/wishlist/security cards and recent actual orders. |
| /account/profile | ProfilePage | Existing form styling, supported fields only, prefill/update, validation, feedback. |
| /account/orders | OrderHistoryPage | Actual user's orders, summaries and statuses, loading/empty/error, details links. |
| /account/orders/:orderId | OrderDetailsPage | Snapshot items, historical totals, real status and allowed cancellation; timeline follows actual state machine; no fake tracking. |
| /account/security | SecurityPage | Current/new/confirm password, backend change, session invalidation handling, safe feedback. |

### 6.4 Administration (8)

| Route | Page | Design and behavior |
|---|---|---|
| /admin | AdminDashboardPage | Teal Studio sidebar, ivory content, sage highlights, actual counts/recent orders/inventory, no fake metrics. |
| /admin/products | ManageProductsPage | Responsive table, search, stock, create/edit/delete with confirmation, refresh after mutation. |
| /admin/products/new | CreateProductPage | Original seller form and live preview, controlled fields, categories from API, image URL (not upload), validate supported DTO, save actual product. |
| /admin/products/:productId/edit | EditProductPage | Shared product form/preview, prefill, protected update, handle missing/conflict. |
| /admin/categories | ManageCategoriesPage | List/create/rename/delete, normalized uniqueness and referenced-category conflict feedback. |
| /admin/orders | ManageOrdersPage | All actual orders, filter by supported status, details navigation. |
| /admin/orders/:orderId | AdminOrderDetailsPage | Actual items/total/status, only allowed transitions, mutation confirmation and refresh. |
| /admin/users | ManageUsersPage | Safe list and detail inspection via API (inline/detail dialog), no unsupported role/account mutation. |

### 6.5 System (2)

`/403` AccessDeniedPage and `*` NotFoundPage: branded illustrations, helpful text and safe navigation. Shared inline states for network error/retry, loading skeleton, empty cart/list/results, session expiration and conflicts. No dead buttons or routes.

## 7. Component library and visual mapping

| Component | Responsibility / CSS foundation |
|---|---|
| BrandLogo, Navbar, Footer | `.brand-mark`, `.site-nav`, `.footer`; active links, mobile menu, search and reactive bag/account |
| HeroBanner | `.hero`, `.hero-art`, `.hero-sticker`; protected |
| CategoryShowcase, CategoryCard | `.category-card`, `.category-overlay`; actual names/counts |
| FeaturedCollection, MembershipBanner | `.featured-card`, `.feature-copy`, `.promo-strip` |
| PopularProducts, ProductGrid, ProductCard | `.product-card`, `.product-photo`, `.product-body`, `.price`, `.mini-btn`, `.wish` |
| ProductFilters, ProductSearch, SortSelect, ActiveFilters | Scoped filter UI and URL state |
| SectionHeading, Button | `.eyebrow`, `.btn-brand`, `.btn-mint`, `.btn-outline-brand` |
| FormField, FormPanel | `.form-control`, `.form-select`, `.form-label`, `.form-panel` |
| AuthVisual | `.auth-visual`, `.auth-content`, `.auth-form`, `.benefit-line` |
| QuantitySelector, CartItem, OrderSummary | `.qty-box`, `.cart-item`, `.summary-card`, `.summary-line`, `.summary-total` |
| ProductForm, ProductPreview | `.add-product`, `.preview-card`; derive preview from inputs |
| ResponsiveTable | `.edit-table`, accessible headers and scroll |
| EditorialSection | `.review-card`, `.avatar`, `.stars` with truthful content |
| Breadcrumbs, StatusBadge, OrderTimeline | Additive styles with original tokens |
| ConfirmDialog, Toast, EmptyState, Skeleton, ProductGridSkeleton, EmptyResults | Shared feedback and accessibility |

Use semantic buttons for actions and links for navigation. Components accept props and callbacks; use stable IDs as list keys; avoid raw HTML injection. Do not create wrappers that add no meaningful responsibility.

## 8. State management and data flow

| State | Owner | Source of truth |
|---|---|---|
| User, token, auth status | AuthContext | Backend session and current-user API |
| Cart, mutation state | CartContext | Backend cart |
| Totals and bag count | Derived from cart | Backend-authoritative data; define total quantity vs distinct items |
| Catalog/categories/orders | Feature data hooks | Backend |
| Wishlist | WishlistContext | Browser-local IDs only |
| Filters and IDs | URL / page | React Router |
| Inputs, quantity, menu/dialog | Component useState | User interaction |
| Product preview | Derived from form | React |
| Notifications | NotificationContext | Operation results |

Use useState for controlled inputs and UI; useEffect for external synchronization with cleanup and stale-response protection; useContext for shared state; useReducer only when transitions justify it; useRef for focus and non-rendering refs. Derive values instead of duplicating state. No global context for every API resource. Provider ordering: Auth above Cart; notifications accessible where needed; router context available for route-aware behavior. Clear private data on identity change, expiry and logout, and prevent old in-flight results from populating a new user's state.

### 8.1 Mutation lifecycle

Idle → pending → success or error → ready. Disable conflicting submissions, show clear pending status, reconcile from authoritative response or refetch, preserve prior valid state on failure. Cancel stale reads with AbortController or equivalent; do not blindly retry unsafe mutations. Coordinate rapid quantity changes and checkout; a network failure after checkout may have committed, so reconcile cart/orders before allowing a repeat. Avoid effect-driven duplicate POSTs. Handle React development StrictMode appropriately. No fake local commerce state when backend is unavailable.

### 8.2 Customer and admin journeys

Guest: home → shop/category/search → product details → login/register if adding to protected cart → return to intended safe destination → add → cart → checkout → actual confirmation → account orders/cancellation. Public browsing and local wishlist do not require auth. No guest-cart sync required. Admin: login → protected Studio → real dashboard → product/category operations → order details/status → safe feedback/refetch → storefront. Customer attempting admin route gets 403 UX; server guards enforce authorization regardless.

## 9. API integration contract

Proposed configurable local API base `http://127.0.0.1:3001` (last known successful backend port). Verify actual runtime and CORS origins. Use a Vite development proxy if appropriate or allowed exact origins; no wildcard credentialed CORS. Do not silently edit certified backend; document blockers and request approval for necessary backend changes. Inspect current Swagger/source DTOs, token fields, error shapes, status codes and order transitions before wiring features. The following 33 routes were observed in prior startup logs; exact bodies/statuses remain subject to live contract inspection.

| Method | Backend path | Frontend use |
|---|---|---|
| GET | / | Application info |
| GET | /health | Connectivity |
| GET | /products | Catalog |
| GET | /products/featured | Featured |
| GET | /products/category/:category | Category products |
| GET | /products/:id | Product details |
| POST | /products | Admin create |
| PUT | /products/:id | Admin update |
| DELETE | /products/:id | Admin delete |
| GET | /categories | Categories |
| GET | /categories/:id | Category details |
| POST | /categories | Admin create |
| PATCH | /categories/:id | Admin update |
| DELETE | /categories/:id | Admin delete |
| GET | /cart | Current bag |
| POST | /cart/items | Add item |
| PATCH | /cart/items/:productId | Quantity |
| DELETE | /cart/items/:productId | Remove |
| DELETE | /cart | Clear |
| POST | /orders | Demo checkout |
| GET | /orders/my-orders | History |
| GET | /orders | Admin list |
| GET | /orders/:id | Owner/admin details |
| PATCH | /orders/:id/cancel | Eligible cancellation |
| PATCH | /orders/:id/status | Admin transition |
| GET | /users/me | Profile |
| PATCH | /users/me | Update profile |
| GET | /users | Admin list |
| GET | /users/:id | Admin details |
| POST | /auth/register | Signup |
| POST | /auth/login | Login |
| POST | /auth/logout | Logout |
| PATCH | /users/me/password | Change password |

HTTP client: configurable base, JSON serialization, bearer token only to trusted API, handle 204/empty/non-JSON safely, normalize safe errors and preserve request IDs, distinguish 400/401/403/404/409/429/500/network failures, cancellation and no automatic unsafe retries. A login 401 is invalid credentials, not necessarily a global session-expiry event. On protected 401 clear only the affected current session, not a newer login. Never assume token is JWT: backend uses opaque expiring sessions per certification. Verify API response shape rather than hardcode imagined envelopes. Use synthetic local accounts and controlled inventory for testing.

### 9.1 Capability boundaries

| Concept | Treatment |
|---|---|
| Product variants/colors | No documented support; omit functional selection unless actual contract supports it |
| Wishlist | Browser-local, not server-synced; no sensitive storage |
| Category imagery | Frontend display metadata mapped by normalized name, fallback for new category |
| Discounts/old prices/ratings/reviews/member counts | No fabricated live values; clearly illustrative if retained |
| New arrivals | createdAt; separate from featured flag |
| File upload | Use supported imageUrl; safe HTTP(S) image source, no upload claims |
| Payment | Demo order only; remove card/expiry/CVV collection entirely |
| Shipping/address/tax/delivery estimates | Do not present as processed unless supported by actual contract |
| Password reset | Unsupported; do not fake email |
| Admin user mutation | Only existing supported operations |
| Persistence | Server process-local; restart clears account/session/cart/order state |

## 10. Security, accessibility and responsive behavior

Keep passwords only in form state; never log passwords, tokens, hashes or personal payloads. Use memory-first token storage; if reload continuity is selected, document browser-readable sessionStorage risks and expiry behavior. No persistent remember-me by default; no auth tokens in URL. Verify identity using current-user API; don't infer privilege from editable client data. Logout invalidates server session when reachable and clears local private state; distinguish network failure from confirmed server revocation. Protect against stale cross-user requests, unsafe redirect URLs, XSS and untrusted image schemes. Client configuration is public; no admin credentials or backend secrets bundled. Server authorization remains mandatory. No real card collection.

Maintain existing mobile breakpoints; use representative widths around 375, 768, 1024 and 1440px for testing. Mobile collapsible menu, stacked detail/cart/checkout, adaptive grids, responsive account/admin navigation and tables, touch targets, no unintended overflow. Preserve desktop sticky summary and disable where existing breakpoint does. Semantic HTML, labels, visible focus, keyboard navigation, meaningful alt text, accessible dialogs with focus restoration, status announcements, associated field errors, reduced motion, page titles, route focus and logical headings. Assess contrast for new UI and document necessary accessibility adjustments to protected design. Test keyboard and browser behavior, not only screenshots.

## 11. Thirteen engineering phases (0–12)

| Phase | Work | Completion gate |
|---|---|---|
| 0 Audit and design freeze | Inspect live frontend/backend, legacy sections, assets, CSS, contracts; baseline screenshots/checkpoint; document scope | Verified inventory and protected visual baseline |
| 1 React initialization | Vite/React/JS, compatible versions, Bootstrap then original CSS, scripts, env, lint | App runs/builds; original CSS preserved |
| 2 Component extraction | JSX translation, props, shared components, static reference fixtures only for parity | Hero/auth/core components match baseline |
| 3 Routing/layouts | Four layouts, routes, links, access boundary infrastructure, history/direct URLs | Navigable architecture; temporary unfinished routes clearly marked |
| 4 Storefront | Home, shop, categories, new arrivals, details, about; search/filter/sort, live read API | Public catalog functional with real API and states |
| 5 Auth/account | Controlled forms, session state, login/signup/logout, profile/security, protected routes | Real auth and access behavior verified |
| 6 Cart/wishlist | Cart context, badge, quantities, remove/clear, local wishlist | Real mutations and state synchronization verified |
| 7 Checkout/orders | Review, submit, confirmation, history/details/cancel | Actual order, failure retention, no payment claims |
| 8 Admin | Dashboard, products/create/edit, categories, orders, users | Real authorized management and denial verified |
| 9 Integration reconciliation | Central HTTP client introduced early; validate all real contracts, remove mock runtime data, CORS and cross-feature refresh | End-to-end connected workflows |
| 10 Visual/accessibility | Compare protected designs, responsive and keyboard checks, new UI consistency | No unapproved visual regressions |
| 11 Automated verification | Unit/component/hooks/routing/integration/browser/visual tests, fix defects | Required scenarios and quality gates pass |
| 12 Final assessment | Final audit, coverage, traceability, documentation, limitations | Evidence-supported verdict |

Phases are milestones, not rigid coding order: API client, testing and accessibility begin early; integration reconciliation and final audit occur later.

## 12. Three-prompt execution strategy

The following packages consolidate all thirteen phases into exactly three planned coding-agent prompts. Do not confuse a prompt with a single coding operation: each package contains implementation, targeted tests, documentation and a handoff. Read this roadmap and existing repository instructions at the start of every package; resume from actual state, not assumptions.

### Prompt 1 — React foundation, visual migration and public storefront (phases 0–4)

**Goal:** Establish the architectural foundation and a working public React storefront without losing the existing design.

1. Verify frontend working directory, backend location, repo instructions, current dependencies and source files. Preserve legacy sources and capture desktop/mobile baseline screenshots. Audit backend contracts read-only. Record actual Node compatibility and local ports.
2. Initialize Vite/React JavaScript, Bootstrap 5.3.3, protected CSS, scripts, configuration, lint and test foundations. Keep original UI assets and CSS; use scoped additions only.
3. Convert the existing hero, navbar/footer, auth visual layouts, category/product cards and reusable primitives to JSX. Establish component hierarchy and responsive navigation; make the hero CTAs and menu functional.
4. Establish routing, four layout shells, safe access-boundary infrastructure and system pages. Do not claim unfinished protected pages are working; omit or clearly label incomplete navigation until implemented. Preserve login/signup design in this package; real auth belongs to Prompt 2.
5. Create Home, Shop, Categories, Category collection, New arrivals, Product details and About. Establish central HTTP client and public product/category APIs now. Implement live listing, search/filter/sort, real counts, stock display, product links, loading/empty/error states. Temporary reference fixtures are permitted for visual migration or tests, never as hidden runtime fallback.
6. Run build/lint/format and targeted component/routing/public API tests; visually compare homepage/hero/login/signup against the baseline. Write architecture, route inventory, contract findings and progress checkpoint. Prepare the auth/cart interfaces for Prompt 2 without pretending their operations are implemented.

**Exit gate:** Working public storefront powered by actual catalog APIs (or explicit external connectivity blocker), original protected appearance retained, React build and applicable tests pass, architecture ready for the customer and admin features. Handoff includes exact remaining routes, file changes, verified contracts, commands/results, blockers and next tasks.

### Prompt 2 — Complete customer and administrator business functionality (phases 5–9)

**Goal:** Complete the functional React e-commerce experience and integrate it with the existing NestJS backend.

1. Read Prompt 1 checkpoint and verify the current project. Finish real authentication, registration, login, logout, session expiry, guarded routes, account profile and password changes. Preserve existing auth visuals.
2. Implement shared cart state and browser-local wishlist. Activate hearts, quantities, add-to-bag, remove/clear, totals and navbar count. Guest add actions guide login; no fake cart or unauthorized operations.
3. Complete checkout, order confirmation, order history/details, cancellation and state reconciliation. Use real order APIs; no payment details or unsupported shipping charges. Protect against repeat submissions and ambiguous network outcomes.
4. Implement AdminLayout and all eight admin pages. Actual dashboard counts, product creation/editing with live preview and image URL, category management, order list/details/status changes and safe user list/details. Verify customer denial and administrator permissions through real backend requests.
5. Reconcile all supported API contracts, loading/error paths, authentication state, refresh after mutations and frontend-only capabilities. Remove temporary runtime fixtures from all connected workflows; keep fixtures solely in tests. Resolve frontend integration issues without unauthorized backend changes.
6. Add and execute customer/admin journey tests and targeted regression checks during development. Run build/lint/format, verify the 28 planned routes, update API and state documents and write a handoff listing any remaining defects and exact evidence.

**Exit gate:** All required customer and administrator feature workflows function with the real backend; routes, state and contracts are coherent; no false payment/order successes or cross-user state leakage. Any blocked workflow remains explicitly open for Prompt 3.

### Prompt 3 — Final visual refinement, full-stack verification and frontend certification (phases 10–12)

**Goal:** Close all remaining functional and visual gaps, independently verify the full application, and deliver an evidence-supported final assessment. This is not another wholesale redesign.

1. Read the two checkpoints, audit the actual source and reproduce baseline build/test/coverage results. Inspect implementation and remaining requirements, not just file presence.
2. Complete any remaining in-scope features from Prompt 2; correct verified defects minimally. Verify original CSS integrity, hero/auth visual parity, consistent new pages, responsive layouts, accessibility, keyboard/focus behavior and feedback states. Compare screenshots with stabilized animations/fonts/images; document intentional differences.
3. Expand unit, component, hook, routing, integration, browser E2E and visual regression tests. Use actual local backend for real full-stack claims; keep mocks isolated to tests. Test expiry/logout, guest/customer/admin access, API failure, stock conflicts, rapid actions, checkout/cancellation, browser navigation and mobile behavior.
4. Run final build, lint, format, full frontend suites and coverage, browser tests, dependency audits and connected smoke tests. Verify backend remained unchanged or document separately authorized corrections and rerun backend regression checks if changed. Use an isolated test backend; avoid mutating existing user demonstration data. Run intensive commands sequentially as needed.
5. Compare final results with quality gates, assess residual uncovered paths, review all routes/features, reconcile documentation and publish the final frontend report with actual evidence and explicit limitations. No fourth prompt is planned; use the remaining execution budget for highest-risk verification, and report real blockers rather than inventing success.

**Exit gate:** All mandatory workflows verified, protected visuals preserved, final checks pass, agreed coverage objectives met, no unresolved critical/high defects, scope compliance established, and final report supports the verdict. If these cannot be achieved, return an incomplete or blocked verdict with a reproducible handoff.

### Cross-prompt checkpoint protocol

At each checkpoint: record completed phases, source changes, actual commands and exit results, test counts, coverage where measured, remaining requirements, visual comparisons, risks and next dependency-ready task in `docs/frontend/08-EXECUTION-STATUS.md`. Preserve user edits and legacy reference; do not perform destructive Git operations or automatic global installs. Do not commit or deploy without authorization. If interrupted, leave precise resumption notes. The user supplies the three master prompts in separate Codex runs; this roadmap is the common specification.

## 13. Testing and final quality gates

Use Vitest for utilities, reducers, formatting, validation, HTTP parsing and hooks; React Testing Library for accessible component interactions and routing; integration tests for shared state and API services; Playwright for actual browser workflows and visual comparisons. Test isolation is mandatory: use synthetic credentials, separate in-memory backend instance or controlled reset, restore mocks/timers and close processes. Do not depend on an external Observe account. Verify both mocked failure branches and real backend interaction; distinguish the evidence.

| Required scenario | Expected result |
|---|---|
| Home/login/signup at desktop and mobile | Protected visual composition retained |
| Shop link, direct routes, back/forward | Valid navigation and route state |
| Search, filters, sorting and reset | Correct product results/counts and URL behavior |
| Category and product details | Correct data; invalid/missing/empty states |
| Guest attempts add/checkout | Safe login guidance; no protected mutation |
| Signup invalid/mismatch/duplicate | Clear validation and actual API feedback |
| Login valid/invalid/rate-limited | Correct session or error, no leaked credentials |
| Login then reload | Documented memory/session behavior |
| Profile/password updates | Real updates; invalidation handled |
| Add/update/remove/clear cart | Cart, totals and bag count reconcile with backend |
| Rapid quantity mutations | No stale state or inconsistent final cart |
| Out-of-stock/deleted product | Accurate error and recoverable cart UI |
| Valid checkout | Actual backend order and cleared cart |
| Empty or failed checkout | No fake success; preserve valid cart |
| Duplicate or ambiguous checkout | Prevent repeat submission; reconcile after uncertainty |
| Order confirmation/history/details | Authorized actual order and immutable snapshot values |
| Cancel eligible order | Correct server status and inventory reflection |
| Customer attempts admin route/API | Access denied; no unauthorized mutation |
| Admin product/category CRUD | Real mutations and catalog refresh; conflicts shown |
| Admin order status transition | Only supported transitions, authoritative status |
| Admin user listing/detail | No password hash or secret exposure |
| Session expiry/logout/account switch | Clear private state, reject stale requests |
| Backend offline/malformed response | Safe message/retry; no invented data |
| Mobile navigation and tables | Functional responsive behavior, no unexpected overflow |
| Keyboard, focus, dialogs, form feedback | Accessible interaction |

Proposed quality objectives (project goals, not official React standards):

| Metric | Target |
|---|---|
| Production build, lint, formatting | Pass |
| Required unit/component/integration/browser tests | Pass |
| Full-source statements | >= 90% |
| Full-source branches | >= 85% |
| Full-source functions | >= 90% |
| Full-source lines | >= 90% |
| Broken required navigation | 0 |
| Unresolved critical/high application defects | 0 |
| Unapproved protected visual regressions | 0 |
| Known runtime dependency vulnerabilities | 0 at final audit, or explicitly blocked |

Coverage denominator must include relevant source, not just imported files. Never exclude important code, weaken assertions, skip required tests or fabricate evidence. Document residual paths and risks. Audit development dependencies as well; use compatible targeted updates, not indiscriminate forced upgrades. Coverage is not proof of absence of defects. Preserve the certified backend baseline (109 tests; 96.26% statements, 92.53% branches, 98.24% functions, 97.44% lines as of Nov 29, 2026) as historical evidence, not newly executed results.

## 14. Risk register and implementation safeguards

| Risk | Control |
|---|---|
| Theme drift | Immutable original CSS baseline, same Bootstrap order, protected screenshot regions |
| Unnecessary complexity | Native hooks, feature ownership, minimal abstractions |
| Giant page components | Reuse markup and extract meaningful hooks/components |
| Duplicate business state | Backend authority and derived UI state |
| API incompatibility | Actual DTO/OpenAPI and real response inspection |
| False checkout success | Require real order and ownership verification |
| Credential leakage | Memory-first session policy, no logs/secrets in bundle |
| Admin privilege confusion | Server guards plus UI route restrictions |
| Cart and auth races | Serialize conflicting mutations, cancel stale reads, isolate identity |
| Broken mobile UI | Responsive and keyboard/browser testing |
| Unsupported legacy controls | Capability inventory, honest labels or removal |
| Backend regression | Read-only contract inspection, separate approval for necessary changes |
| Time constraint | Three packages, incremental tests, checkpoints and risk-based prioritization |
| Remote assets unavailable | Preserve source URLs, controlled visual fixtures, approved fallback |

## 15. Documentation and deliverables

Maintain these project-local Markdown files (existing roadmap may be placed in root or `docs/frontend/`; do not duplicate conflicting specifications):

| File under docs/frontend/ | Content |
|---|---|
| 01-FRONTEND-AUDIT.md | Actual legacy and workspace analysis |
| 02-FRONTEND-ARCHITECTURE.md | Final architecture, components and decisions |
| 03-DESIGN-PRESERVATION.md | Protected design, screenshot comparisons and approved differences |
| 04-ROUTING-AND-PAGES.md | Routes, access rules and completion status |
| 05-STATE-MANAGEMENT.md | State ownership, hooks, auth and cart synchronization |
| 06-API-INTEGRATION.md | Actual contracts, request/response/error shapes and capability boundaries |
| 07-IMPLEMENTATION-ROADMAP.md | Phase and prompt-package traceability to this baseline |
| 08-EXECUTION-STATUS.md | Running checkpoint, commands, results and remaining tasks |
| 09-FRONTEND-VERIFICATION.md | Tests, coverage, visual/accessibility/security checks and findings |
| 10-FINAL-FRONTEND-REPORT.md | Final evidence, scope, limitations and verdict |

Also deliver the complete source, lockfile, environment example without secrets, README with verified start/build/test commands, automated tests, visual references and actual verification outputs. Keep the frontend root separate from the backend; verify paths before modifying anything. No frontend code was produced by this planning document.

## 16. Definition of done and final assessment

- All 28 proposed routes are implemented or any deviation explicitly justified and approved; required navigation is functional.
- Original hero, authentication layouts, palette, typography, card styling and responsive identity are preserved; new screens match the visual language.
- Components, hooks, context, routes and API services have clear ownership and no redundant source of business truth.
- Public browsing, authentication, customer account, cart, demo order lifecycle and authorized administration work with real NestJS APIs.
- Wishlist is explicitly local; unsupported claims, payment credential fields, fake shipment tracking and unsupported actions are not presented as live capabilities.
- Security, accessibility, loading/error/empty states, stale data protection and responsive behavior are verified.
- All required quality checks and coverage goals are met, no critical/high defects remain open, residual risks and test limitations are documented.
- Backend certification scope is respected: no database, external persistence, real payment, deployment or unauthorized backend changes.

Final verdict must be evidence-supported: `VERIFIED COMPLETE — REACT FRONTEND WITH DATABASE-FREE NESTJS INTEGRATION`, `IMPLEMENTED — VERIFICATION INCOMPLETE`, `PARTIALLY COMPLETE — BLOCKERS REMAIN`, or `FRONTEND DEVELOPMENT BLOCKED`. This is an internal academic assessment, not commercial or external security certification.

## 17. Planning assumptions and reference material

The architecture is based on the four supplied frontend source files and prior backend startup logs/certification reports, not a fresh running application or independent rendering. Actual frontend directory, installed package versions, current API payloads, server settings and asset availability remain to be confirmed in Prompt 1. The 28 routes, four layouts, local wishlist, memory-first auth policy, Vite/JavaScript selection, separate admin area and quality goals are approved planning choices from the preceding roadmap, not claims about existing source.

Useful implementation references: React Thinking in React (https://react.dev/learn/thinking-in-react), React Managing State (https://react.dev/learn/managing-state), Vite guide (https://vite.dev/guide/), React Router (https://reactrouter.com/), Bootstrap 5.3 (https://getbootstrap.com/docs/5.3/), NestJS request lifecycle (https://docs.nestjs.com/faq/request-lifecycle). Consult compatible documentation when coding. Prior backend evidence: `docs/backend/12-FINAL-BACKEND-CERTIFICATION.md` and `docs/backend/13-FINAL-VERIFICATION-GAP-CLOSURE.md` in the backend project.

**Final directive:** Preserve the soul of Verdant Market while transforming its static prototype into a functional, modular React e-commerce application. Execute the three packages in order, verify each checkpoint, and never claim unverified functionality.
