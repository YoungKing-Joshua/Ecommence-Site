# TradeSwift

Online store for Ghana (prices in GHS). Next.js (App Router), TypeScript, Tailwind CSS v4 and SQLite.
The UI follows the reference in `design/` (kept locally, not committed).

The previous static HTML site lives on the `legacy` branch and is what GitHub Pages serves.

## Features

- Home, product listing, product detail, cart and checkout, order confirmation
- Filters (category, price, rating, search), sorting, pagination, all driven by the URL
- Cart saved in the browser. The server re-prices every order from the database and checks stock and sizes
- Free delivery over GHS 500, otherwise GHS 25. Promo code `SWIFT10` gives 10% off
- Payment choices: mobile money, card, pay on delivery. **No payment gateway is connected yet**, orders are recorded as `pending`
- Admin at `/admin`: dashboard, product create/edit/delete, order list with status changes (cancelling returns stock)

## Run it

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # http://localhost:3000
```

The SQLite database is created at `data/tradeswift.db` on first run and seeded with 39 products.
Delete that file to reseed. Set `DATABASE_PATH` to store it elsewhere.

Other scripts: `npm run build`, `npm start`, `npm test` (pricing and stock rules), `npm run lint` (type check),
`npm run images` (re-download placeholder photos, needs `PIXABAY_API_KEY`).

## Before going live

- Replace every placeholder photo. They are listed in [CREDITS.md](CREDITS.md)
- Set strong `ADMIN_PASSWORD` and `SESSION_SECRET` in the host environment (the app refuses to start in production without them)
- Run on a host with a persistent disk, since SQLite is a local file (not serverless platforms)
- Connect a real payment provider and replace the placeholder ratings and review counts
