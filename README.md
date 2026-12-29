# Bloom store (Next.js)

Online shop for Bloom: kaftans and scrunchies, with a coming-soon section for nails and mehendi stickers.

- **Frontend:** Next.js (App Router) + React + TypeScript. Same design as the HTML demo.
- **Backend:** Next.js API routes. Orders are validated on the server (prices always come from the catalogue), saved to a database, and shown in an admin page.
- **Payments:** Cash on delivery and bank transfer work now. JazzCash, Easypaisa and card are wired in as placeholders that need merchant accounts (see "Going live with payments").

## 1. Run it on your computer

You need Node.js 20 or newer (nodejs.org).

```bash
npm install
cp .env.example .env.local     # on Windows: copy .env.example .env.local
npm run dev
```

Can't see `.env.example`? Files starting with a dot are hidden by default. A normal copy is included as `env-example.txt`:
copy its contents into a new file named `.env.local` (in the same folder as `package.json`).

Open http://localhost:3000. Orders are saved to `.data/store.json` while you develop.
The order dashboard is at http://localhost:3000/admin (log in with `ADMIN_PASSWORD` from `.env.local`).

## 2. Where things are

| What | Where |
| --- | --- |
| Products, prices, photos | `src/lib/products.ts` and `public/products/` |
| Free delivery amount, delivery fee, cities, bank details, WhatsApp | `src/lib/config.ts` and `.env.local` |
| Page design (colours, fonts, spacing) | `src/app/globals.css` |
| Home page sections and the print picker | `src/components/Home.tsx` |
| Header, menu, footer and help text | `src/components/Storefront.tsx` |
| Product page | `src/components/ProductView.tsx` |
| Which payment methods are switched on, review screenshots | `src/lib/config.ts` |
| Checkout form | `src/components/Checkout.tsx` |
| Order rules and price calculation (server) | `src/lib/orders.ts` |
| Payment methods | `src/lib/payments.ts` |
| Database (orders, email signups) | `src/lib/db.ts` |
| API routes | `src/app/api/...` |
| Admin dashboard | `src/app/admin/page.tsx` |

### Change a name or price
See `HOW-TO-EDIT.txt` (plain-language steps). In short: edit `name:` and `price:` in `src/lib/products.ts`,
save, then Commit and Push in GitHub Desktop. Netlify redeploys automatically.

### Add a product
1. Put the photos in `public/products/` (portrait photos about 800x1200 look best).
2. Add an entry to `PRODUCTS` in `src/lib/products.ts`. The first image is the cover in the shop grid.
3. The four sample scrunchies (`sample: true`) are hidden on the live shop by `SHOW_SAMPLE_PRODUCTS = false` in `src/lib/config.ts`. Add real scrunchies the same way as kaftans.

## 3. Put it online (Netlify, free plan)

1. **Database.** Create a free Postgres database at neon.tech. Copy its **pooled** connection string (it starts with `postgresql://`)
   and keep it for `DATABASE_URL`. Without it, a live site cannot keep orders safely.
2. **Code on GitHub.** Install GitHub Desktop, choose *File > Add local repository*, pick this folder, commit, and
   *Publish repository* (keep it Private). `.env.local` is ignored on purpose, so your passwords are not uploaded.
3. **Netlify.** Sign up at netlify.com with your GitHub account. Choose *Add new project > Import an existing project > GitHub*
   and pick the repository. Netlify detects Next.js by itself (`netlify.toml` pins Node 22).
   Before deploying, add these *Environment variables*:
   `ADMIN_PASSWORD`, `ADMIN_SECRET`, `DATABASE_URL`, and optionally `RESEND_API_KEY`, `ORDER_ALERT_TO`, `ORDER_ALERT_FROM`,
   `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_BANK_NAME`, `NEXT_PUBLIC_BANK_TITLE`, `NEXT_PUBLIC_BANK_ACCOUNT`, `NEXT_PUBLIC_BANK_IBAN`.
   Click *Deploy*. You get a link like `your-site.netlify.app`.
4. **Test it.** Open the link, place a cash-on-delivery order, then open `/admin` on the same link. Mark test orders `cancelled`.
5. After changing an environment variable, trigger a new deploy (*Deploys > Trigger deploy*), because the public settings are read at build time.
6. **Watch your usage.** Netlify's free plan runs on monthly credits and pauses the site when they run out.
   Check *Usage* in the Netlify dashboard now and then. Check Netlify's current terms before you launch.

## 4. Connect your Namecheap domain to Netlify

1. In Netlify open your project, go to *Domain management*, and add your domain (`yourdomain.com`).
   Netlify recommends making the `www` version the primary one when your DNS stays at another provider. Do that.
2. In Namecheap go to *Domain List > Manage*. On the *Domain* tab, nameservers should be *Namecheap BasicDNS*. Open *Advanced DNS*.
3. Delete the default parking records (the `www` CNAME to `parkingpage.namecheap.com` and the URL Redirect record for `@`).
4. Add two records:
   - **A Record:** Host `@`, Value `75.2.60.5`, TTL Automatic.
   - **CNAME Record:** Host `www`, Value `your-site.netlify.app` (your real Netlify site name, no https://), TTL Automatic.
5. Back in Netlify, check the DNS status and wait. It can take minutes to a few hours.
   Netlify then issues the free HTTPS certificate automatically.
   If Netlify shows different values on your Domain management page, use the ones it shows.

## 5. Going live with payments

Checkout already creates a real order and tells the customer what to do next. For cash on delivery and bank transfer that is complete.
To take money online you need merchant accounts, then add the API calls in `src/lib/payments.ts`:

- **JazzCash** and **Easypaisa:** apply for a merchant account with each. Add the API call in the `jazz` / `easy` blocks and a webhook route that marks the order `paid`.
- **Cards:** use a Pakistani gateway such as PayFast or Safepay (hosted checkout page). Return its URL as `redirectUrl`.
  Never collect card numbers on your own pages.

Until then, the admin page lets you mark orders `paid` by hand after you confirm a transfer.

## 6. Good to know

- The admin login is a single shared password. Use a long one. For a larger team, add proper accounts later.
- The first-order free scrunchie is a message on the site. Nothing in the code checks "first order" yet.
- Customer reviews, the hello@bloom.pk email and the Help links in the footer are placeholder text. Edit the Help and contact text in `src/components/Storefront.tsx`, and add review screenshots in `src/lib/config.ts`.
