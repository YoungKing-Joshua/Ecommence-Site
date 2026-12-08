# TradeSwift

An online store for Ghana: browse, filter, add to cart, check out, and manage products and orders from an admin area. Prices are in GHS.

> The original static HTML site is preserved on the [`legacy`](https://github.com/YoungKing-Joshua/Ecommence-Site/tree/legacy) branch, which GitHub Pages still serves.
>
> **Live site: https://tradeswift-chi.vercel.app** (Vercel + Neon Postgres). Admin: `/admin`.

## Case study

**What it is.** TradeSwift started as a plain HTML/CSS/JS storefront with hard-coded products and a staff login that checked a public JSON file. I rebuilt it as a real application: a catalogue in a database, a cart that cannot be tricked into the wrong price, orders that reduce stock, and a password-protected admin. The visual design follows a reference set of four screens (home, products, product detail, cart and checkout).

**Stack.** Next.js 16 (App Router, server components and server actions), TypeScript, Tailwind CSS v4, PostgreSQL through Prisma 7. Deployable on Vercel.

**Key features**
- Home, product listing, product detail, combined cart and checkout, order confirmation
- Filters (category, price range, rating, search), sorting and pagination, all stored in the URL so pages can be shared
- Cart kept in the browser. At checkout the server ignores client prices and re-prices every line from the database, checks sizes and stock, and applies the promo code and delivery rule (free over GHS 500, otherwise GHS 25)
- Stock is decremented atomically, so two shoppers racing for the last item cannot both get it. A test covers this
- Admin: dashboard (orders today, revenue, top products, low stock), create/edit/delete products with photo upload (several photos, a main one, JPG/PNG/WebP, resized to WebP, stored in Vercel Blob), searchable and filterable products and orders, order status changes (pending, paid, shipped, delivered, cancelled; cancelling returns stock), a contact-message inbox and low-stock warnings
- Customer accounts (sign up, log in, order history, one saved address) with scrypt-hashed passwords and a signed, httpOnly, secure cookie. Guest checkout still works
- Order confirmation email to the customer and a new-order alert to the admin through Resend. With no key set the email is logged and the order carries on
- Reviews (stars and text, one per account per product), a wishlist (saved to the account, or in the browser for guests), "Track my order" by order number and phone
- About, Contact (saved to the database), Delivery and returns, a custom 404, page titles and descriptions, `sitemap.xml` and `robots.txt`
- Hardening: order numbers are 100-bit random (`TS-XXXXX-XXXXX-XXXXX-XXXXX`); `/order/<ref>` shows only the summary, status and a masked phone unless you are the account that placed it or the admin; `/track` (order number plus phone) shows everything. Contact, sign-up, login, tracking and admin login are rate limited in Postgres, so limits hold across serverless instances; repeated failed logins lock for 10 to 15 minutes
- The admin password can be changed under Admin > Settings. Only a scrypt hash is stored, and changing it signs out other devices. The `ADMIN_PASSWORD` env var is the starting password and the recovery fallback: delete the row in `AdminCredential` to go back to it
- Cart drawer: the header cart icon and every Add to cart slide in a cart from the right (focus trapped, Escape or overlay closes, free-delivery progress bar). Real estate and vehicles use a "Make an enquiry" form that lands in the admin Messages inbox, and the server refuses to order them through the cart
- Blue system in CSS variables (`--color-navy`, `--color-card-blue` both #1E3A8A, `--color-navy-hover` #172E6E); category cards and New arrivals strips are deep blue at rest and lift 2px while darkening on hover
- Demo only: no payment gateway. Checkout says "Demo store. No real payments are taken."
- Accessible by default: labelled forms, 44px touch targets, visible focus, contrast of at least 4.5:1

**What I fixed after reviewing it in a browser.** I screenshotted every page at 1440px and 390px wide and compared them with the design. The desktop layout matched. Mobile did not:

| Problem found | Fix |
|---|---|
| Cart icon and Admin button dropped onto their own row under the search box | Logo, cart and Admin share the first row, search sits below |
| One giant product card per row, so the home page was about 5,800px tall | Two-column grids on phones, smaller card images |
| The filter sidebar pushed the products far down the page | Filters sit behind a toggle on small screens |
| Cart lines took three rows each | Image and name side by side, quantity and total beneath |
| Product photo was cropped on the detail page | Photo is shown whole |

I also audited all 39 placeholder photos. Twelve did not match their product (a supercar for a family sedan, a stranger's portrait for a polo shirt, a bedroom for an air conditioner) and were replaced; in five of those the product was renamed to match the only suitable photo (for example the Ankara dress became Ankara fabric). Two more products were renamed without a new photo. See [CREDITS.md](CREDITS.md).

**Before and after** (the "before" column is the first build, the "after" column is the current one)

| | Before | After |
|---|---|---|
| Home, desktop | ![Home before, desktop](docs/screenshots/before/home.desktop.jpg) | ![Home after, desktop](docs/screenshots/after/home.desktop.jpg) |
| Cart drawer, desktop | | ![Cart drawer, desktop](docs/screenshots/after/cart-drawer.desktop.jpg) |

| | Before | After |
|---|---|---|
| Home, mobile | ![Home before, mobile](docs/screenshots/before/home.mobile.jpg) | ![Home after, mobile](docs/screenshots/after/home.mobile.jpg) |
| Products, mobile | ![Products before, mobile](docs/screenshots/before/products.mobile.jpg) | ![Products after, mobile](docs/screenshots/after/products.mobile.jpg) |
| Cart and checkout, mobile | ![Cart before, mobile](docs/screenshots/before/cart-checkout.mobile.jpg) | ![Cart after, mobile](docs/screenshots/after/cart-checkout.mobile.jpg) |

More shots for every page are in [`docs/screenshots`](docs/screenshots). Regenerate them with `npx tsx scripts/screenshots.ts <folder>` while the app is running on port 3100.

**Honest limits.** No payment gateway is connected: card and mobile money orders are saved as `pending`. The starting ratings and review counts are placeholders (real reviews are averaged into them). Product photos are temporary stock images. The admin uses one shared password.

## Environment variables

| Variable | Needed | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection (set by the Neon integration on Vercel) |
| `ADMIN_PASSWORD`, `SESSION_SECRET` | yes in production | Admin login and cookie signing (also used for customer sessions) |
| `BLOB_READ_WRITE_TOKEN` | for photo upload | Added automatically by `vercel blob create-store`. Without it, uploads fail in production and fall back to `public/uploads` locally |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL` | for emails | Resend key, the verified sender, and where new-order and new-message alerts go. Any one missing means that email is only logged |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical site URL for sitemap and links (defaults to the Vercel production URL) |

## Run it locally

```bash
npm install
cp .env.example .env.local     # set DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET
npx prisma dev -d -n tradeswift   # optional: local Postgres, no Docker (prints a URL for DATABASE_URL)
npx prisma migrate deploy      # create the tables
npm run seed                   # 39 demo products (add -- --reset to wipe products and orders first)
npm run dev                    # http://localhost:3000, admin at /admin
```

Scripts: `npm test` (pricing, stock and concurrency checks on a throwaway Postgres schema), `npm run lint` (type check),
`npm run images` (re-download placeholder photos, needs `PIXABAY_API_KEY`).

## Deploy on Vercel

This is how the live site was deployed, entirely from the command line. The Vercel CLI is run with `npx`, so nothing needs installing.

1. **Log in and create the project** (the first command opens a browser to approve):
   ```bash
   npx vercel@latest login
   npx vercel@latest link --yes --project tradeswift
   ```
2. **Create the database.** Accept Neon's marketplace terms once (`npx vercel@latest integration accept-terms neon --yes`), then:
   ```bash
   npx vercel@latest integration add neon --name tradeswift-db --no-env-pull
   ```
   `--no-env-pull` stops it overwriting your local `.env.local`. It adds `DATABASE_URL` (pooled, used by the app) and `DATABASE_URL_UNPOOLED` (direct, used by migrations; `prisma.config.ts` picks it up automatically).
3. **Set the secrets.** Use a fresh strong password, not your local one:
   ```bash
   npx vercel@latest env add ADMIN_PASSWORD --environment production --value "<new password>" --sensitive --yes
   npx vercel@latest env add SESSION_SECRET --environment production --value "<48 random characters>" --sensitive --yes
   ```
   The app refuses to start in production without both.
4. **Migrate and seed once.** Pull the database URLs into a file outside the repo, load them into your shell, then run:
   ```bash
   npx vercel@latest env pull ../tradeswift-prod.env --environment production --yes
   # set DATABASE_URL and DATABASE_URL_UNPOOLED from that file, then:
   npx prisma migrate deploy
   npm run seed
   ```
   Later deploys re-apply any new migrations automatically, because `vercel-build` runs `prisma migrate deploy`.
5. **Create the photo store** (once): `npx vercel@latest blob create-store tradeswift-photos --access public --yes --environment production --environment preview`. This adds `BLOB_READ_WRITE_TOKEN` to the project.
6. **Deploy:**
   ```bash
   npx vercel@latest deploy --prod --yes
   ```

Notes from the real deploy:
- Connecting the GitHub repo fails until the Vercel GitHub app is installed on the repo (`npx vercel@latest git connect` answers "Failed to connect"), so deploys are manual with the deploy step. To get a deploy on every push to `main`: open https://github.com/apps/vercel, install it on `YoungKing-Joshua/Ecommence-Site` (Only select repositories), then run `npx vercel@latest git connect --yes` in this folder. Or in the Vercel dashboard: project tradeswift > Settings > Git > Connect Git Repository.
- Vercel Authentication was enabled on the project, but the production `vercel.app` URL was publicly reachable anyway. Check with a signed-out browser after deploying.
- Admin login limits now live in Postgres (see above), so they hold across instances.
## Before going live

- Replace every placeholder photo listed in [CREDITS.md](CREDITS.md)
- Connect a payment provider and replace the placeholder ratings
- Replace the shared admin password with proper staff accounts
- Set `RESEND_API_KEY`, `EMAIL_FROM` (a verified domain) and `ADMIN_EMAIL` so order emails are actually sent
