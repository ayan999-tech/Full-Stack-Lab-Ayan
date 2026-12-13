# State ownership — standalone demo

| State | Owner | Persistence |
|---|---|---|
| Products, categories, demo users, bags, stock and orders | `demoRepository` snapshot via `useDemoData` | Versioned `localStorage` key |
| Active user identity | `AuthProvider` | User ID in tab-scoped `sessionStorage` |
| Credential verifier records | `authService` | Salted SHA-256 verifier by normalized email in separate versioned demo key |
| Wishlist IDs | `WishlistProvider` | Device/browser `localStorage`, separate versioned key |
| Notifications | `NotificationProvider` | In-memory only |
| Shop search and filters | URL query parameters | Browser history / shareable URL |
| Mobile nav, field visibility, quantity, form feedback | Owning component | Component state |

`useDemoData` subscribes to repository publication with `useSyncExternalStore`; pages derive counts, filters and line totals from one snapshot. The repository verifies inventory/quantity at mutation time, stores order item name/price snapshots in integer cents, validates all lines before checkout, decrements stock and empties the bag in one state publication, and restores stock only for eligible cancelled orders.

The local identity/session and role model is an academic demonstration only. Storage is user-editable, passwords entered in the UI must be synthetic, and SHA-256 is not a production password-storage design. Do not migrate these local keys into a trusted auth/session mechanism.
