# API reference

All state is in process memory. Request/validation errors use `{ statusCode, code, message, requestId, path, timestamp }`. Product response shapes remain direct objects and arrays. See [OpenAPI contract](./openapi.yaml) for request and response summaries.

## Public endpoints

| Method | Path | Behavior |
|---|---|---|
| GET | `/` | Existing plain-text greeting |
| GET | `/health` | Sanitized service status and process uptime |
| POST | `/auth/register` | Create a customer; name, email, and password (10–128 chars) |
| POST | `/auth/login` | Return 1-hour opaque bearer session |
| GET | `/products` | List products |
| GET | `/products/featured` | List featured products |
| GET | `/products/category/:category` | Filter by category |
| GET | `/products/:id` | Get a product |
| GET | `/categories` | List categories |
| GET | `/categories/:id` | Get a category |

## Authenticated endpoints

Send `Authorization: Bearer <accessToken>` for protected operations.

| Method | Path | Access |
|---|---|---|
| POST | `/auth/logout` | Authenticated session |
| GET/PATCH | `/users/me` | Own profile (name update only) |
| PATCH | `/users/me/password` | Verify current password, replace password hash, revoke the user's sessions |
| GET | `/users`, `/users/:id` | Admin only; safe public user records |
| GET/POST/DELETE | `/cart`, `/cart/items` | Own cart; item updates use `PATCH /cart/items/:productId` |
| POST | `/orders` | Checkout own cart |
| GET | `/orders/my-orders` | Own orders |
| GET | `/orders/:id` | Owner or admin |
| PATCH | `/orders/:id/cancel` | Owner or admin; pending/confirmed only |
| GET | `/orders` | Admin only |
| PATCH | `/orders/:id/status` | Admin only; forward status transitions |
| POST/PUT/DELETE | `/products` and `/products/:id` | Admin only |
| POST/PATCH/DELETE | `/categories` and `/categories/:id` | Admin only |

Registration cannot set roles. An optional development administrator is seeded only when `DEV_ADMIN_EMAIL` and `DEV_ADMIN_PASSWORD` are both set, `NODE_ENV` is not `production`, and the password has at least 16 characters. Do not use a demo password in a shared environment. Setting `NODE_ENV=production` disables this seed path.

The Swagger UI is available at `/api` in non-production mode, with its generated JSON at `/api-json` and YAML at `/api-yaml`. Product input fields are `name`, `category`, `price`, `stock`, `description`, `imageUrl`, and `isFeatured`; creation requires all fields. Price is from 0 to 1,000,000,000 with at most two decimals; stock is a non-negative integer. Unknown fields are rejected. IDs must be positive safe integers. Category rename/delete is rejected while an existing product references that category.

Cart quantities are positive integers up to 100. Checkout validates stock again, snapshots name and unit price, deducts stock synchronously within this process, then clears the cart. Repeating a completed checkout request finds an empty cart and returns 400; no idempotency key is implemented. Cancellation restores stock once and is allowed only while pending/confirmed. This workflow does not authorize or collect payment.

Authentication attempts are limited per source IP in a one-minute in-memory window (10 register/login requests); state resets on restart and is not shared among instances. Product/user/order/category collections and sessions have in-memory caps. CORS defaults to the two local development origins and does not allow credentials.
