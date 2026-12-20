# Academic submission and demonstration guide

## Submission contents

Include both application source trees, lockfiles, migrations, seed source, environment examples, tests and this documentation. Exclude `.env`, `.env.test`, `node_modules`, `dist`, `coverage`, logs and database credential exports from any archive. Do not include real customer data. No archive was created in this execution.

## Demonstration outline

1. Introduce the React, Axios, NestJS, TypeORM and PostgreSQL architecture.
2. Show the preserved storefront and catalog.
3. Register/login a synthetic user and explain JWT/session binding.
4. Browse products and use the persistent cart.
5. Place an academic order and explain the checkout transaction.
6. Show order history and eligible cancellation.
7. Use a separate synthetic administrator to manage catalog and order status.
8. Explain customer isolation, role guards, schema relationships and test evidence.

Do not use real secrets in a class demonstration. Do not describe academic order placement as payment processing. The live demonstration should only be represented as verified after PostgreSQL and browser tests are run.
