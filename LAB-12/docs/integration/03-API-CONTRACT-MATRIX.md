# API contract matrix

Contracts below reflect current controllers and frontend adapters. Request DTO field validation is defined in backend DTO/validation code; use those DTOs as the authoritative source.

| Method and route | Access | Request / response notes |
|---|---|---|
| POST `/auth/register` | Public | `{name,email,password}`; returns safe created user |
| POST `/auth/login` | Public | `{email,password}`; returns `{accessToken,tokenType,expiresIn}` |
| POST `/auth/logout` | JWT | Revokes current session; returns message |
| GET `/users/me` | JWT | Safe current-user record |
| PATCH `/users/me` | JWT | `{name}`; updated safe user |
| PATCH `/users/me/password` | JWT | `{currentPassword,newPassword}`; revokes sessions |
| GET `/users` | Admin | Safe user list |
| GET `/users/:id` | Admin | Safe user record |
| GET `/products` | Public | Product array; numeric IDs and prices, category string |
| GET `/products/featured` | Public | Featured active products |
| GET `/products/category/:category` | Public | Active products for category name |
| GET `/products/:id` | Public | Product detail |
| POST `/products` | Admin | Product DTO including name, category, price, stock, description, imageUrl, isFeatured |
| PUT `/products/:id` | Admin | Product update DTO |
| DELETE `/products/:id` | Admin | Soft delete |
| GET `/categories` | Public | Category array |
| GET `/categories/:id` | Public | Category record |
| POST `/categories` | Admin | Category create DTO |
| PATCH `/categories/:id` | Admin | Category update DTO |
| DELETE `/categories/:id` | Admin | Rejects referenced categories |
| GET `/cart` | JWT customer | Current user's cart with items, current products, quantities and totals |
| POST `/cart/items` | JWT customer | `{productId,quantity}`; returns cart |
| PATCH `/cart/items/:productId` | JWT customer | `{quantity}`; returns cart |
| DELETE `/cart/items/:productId` | JWT customer | Removes item and returns cart |
| DELETE `/cart` | JWT customer | Clears current cart |
| POST `/orders` | JWT customer | Empty body; creates order from authoritative cart |
| GET `/orders/my-orders` | JWT customer | Current user's order list |
| GET `/orders` | Admin | All orders |
| GET `/orders/:id` | JWT owner or admin | Order with historical item snapshots |
| PATCH `/orders/:id/cancel` | JWT owner/admin | Cancellation only in eligible state; returns order |
| PATCH `/orders/:id/status` | Admin | `{status}`; validates state transition |
| GET `/` | Public | Application identity |
| GET `/health` | Public | Database readiness |
| GET `/health/live` | Public | Process liveness |

Authentication errors are 401, role failures are 403, missing records are 404 and expected conflicts/validation failures use Nest exceptions. Actual response formats should be confirmed against a live API; database and live HTTP contract verification are blocked in this execution.
