# ShopNow — E-Commerce Project

A small online electronics store built for the E-Commerce course (Ajman University).
Plain HTML/CSS/JavaScript, hosted on **GitHub Pages**, with **Supabase** (PostgreSQL + Auth) as the backend.

**Live site:** https://ahmad-tarawneh.github.io/ecommerce-project/

## Architecture

```
Browser ──DNS──► ahmad-tarawneh.github.io (GitHub Pages, HTTPS)  → HTML / CSS / JS files
        └──────► cbvrnabpninsidmeuodx.supabase.co (HTTPS)       → REST API (PostgREST) + Auth
```

## Labs

| Lab | What was built | Files |
|-----|----------------|-------|
| 4 | Catalogue loaded from Supabase | `js/app.js`, `product-detail.html` |
| 5 | localStorage cart, register / login / logout, checkout gate | `js/cart.js`, `js/auth.js`, `cart.html`, `login.html`, `register.html` |
| 6 | Checkout form, `order` + `order_item` inserts, RLS, confirmation page | `checkout.html`, `js/checkout.js`, `order-confirmation.html`, `sql/lab6_orders.sql` |
| 7 | REST API tests with curl (GET / filters / POST / PATCH / DELETE) | `docs/lab7-api-tests.sh` |
| 8 | KPI queries + Google Sheets dashboard | `sql/lab8_analytics.sql`, `sql/lab8_sample_data.sql` |
| 9 | Client-side "smart" search with keyword scoring and "under N" prices | `js/smart-search.js` |
| 10 | GitHub Pages deployment + security review and fixes | `sql/lab10_security.sql`, `escapeHTML()` in `js/supabase-client.js` |

## Running locally

Open the folder with any static server (for example the VS Code *Live Server* extension) and browse to `index.html`.
The Supabase URL and the public *publishable* key are in `js/supabase-client.js`; access is controlled by Row Level Security policies in the database, not by hiding the key.
