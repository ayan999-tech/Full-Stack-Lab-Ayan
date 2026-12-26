# Data dictionary (intended initial migration)

All timestamps are `timestamptz` with UTC-compatible PostgreSQL semantics. Identity columns generate integer IDs. Nullable means SQL NULL is allowed.

| Table | Columns and purpose |
|---|---|
| users | `id integer` PK; `name varchar(100)` required; `email text` required and unique on `lower(trim(email))`; `password_hash text` required and excluded by default ORM selection; `role varchar(20)` default customer, customer/admin check; `active boolean` default true; `created_at`, `updated_at timestamptz` required, now defaults. |
| auth_sessions | `id uuid` PK; `user_id integer` required FK users cascade; `token_hash varchar(64)` required unique; `created_at timestamptz` now; `expires_at timestamptz` required; `revoked_at timestamptz` nullable. |
| categories | `id integer` PK; `name varchar(60)` required, nonblank, normalized unique; `created_at`, `updated_at timestamptz` required. |
| products | `id integer` PK; `category_id integer` required FK restrict; `name varchar(120)` required; `price numeric(12,2)` required, 0–1bn; `stock integer` required 0–1m; `description varchar(2000)` required; `image_url text` required; `is_featured boolean` default false; `created_at`, `updated_at timestamptz`; `deleted_at timestamptz` nullable. |
| carts | `id integer` PK; `user_id integer` required unique FK users cascade; creation/update timestamps. |
| cart_items | `id integer` PK; `cart_id integer` FK cascade; `product_id integer` FK restrict; `quantity integer` check 1–100; timestamps; unique(cart_id, product_id). |
| orders | `id integer` PK; `user_id integer` FK users restrict; `total numeric(16,2)` required nonnegative; `status varchar(20)` default pending and enumerated check; created/updated timestamps; nullable `cancelled_at`. |
| order_items | `id integer` PK; `order_id integer` FK cascade; `product_id integer` FK restrict; `product_name varchar(120)` historical snapshot; `unit_price numeric(12,2)` nonnegative; `quantity integer` positive; `line_total numeric(16,2)` check equals unit_price × quantity. |
| application_seed_state | `seed_key varchar(100)` PK; `applied_at timestamptz` required, default now. Records one-time initialization seed execution so repeat runs do not recreate removed records. |

This describes migration source only. Live PostgreSQL catalog introspection has not been run.
