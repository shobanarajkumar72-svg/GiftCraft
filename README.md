# GiftCraft — Personalized Gift E-Commerce Prototype

A fully interactive front-end prototype of a personalized gift e-commerce site,
built as plain HTML / CSS / vanilla JavaScript with a hash-based router and
in-memory state (no backend, no database).

## Run it

No build step needed. Either:

- Double-click `index.html` to open it directly in a browser, or
- Serve it locally so routing/fonts behave exactly like production:
  ```
  cd project
  python3 -m http.server 8080
  ```
  then visit `http://localhost:8080`.

## Structure

```
project/
├── index.html      # shell page, loads css/style.css and js/app.js
├── css/
│   └── style.css    # design tokens + all component/page styles
└── js/
    └── app.js        # data, state, router, all page render functions
```

`app.js` is organized top to bottom as:

1. **DATA** — product catalog, categories, font/design template options
2. **STATE** — cart, wishlist, orders, customizer state, filters
3. **ROUTER** — hash-based routing (`#/home`, `#/product/:id`, `#/customize/:id`, etc.)
4. **CART / WISHLIST LOGIC**
5. **SHARED COMPONENTS** — header, footer, product card
6. **PAGES** — Home, Categories, Shop, Product Detail, Live Customizer,
   Wishlist, Cart, Checkout, Confirmation, Tracking, Account, Offers,
   About, Contact, Admin
7. **RENDER** — the switch statement that maps a route to a page function

## What's real vs. mocked

This is a **front-end-only** build — everything works in the browser, but:

- **State is in-memory.** Cart, wishlist, orders, and saved designs reset on
  page reload (no localStorage is used, since it isn't reliable in some
  sandboxed embed contexts — swap in `localStorage`/`IndexedDB` freely if you
  host this yourself).
- **The Live Gift Customizer** (`#/customize/:id`) is genuinely functional:
  photo upload via `FileReader`, live `<canvas>` rendering of the mug with
  your photo, name, message, font, text color, product color, and text
  position, updated on every keystroke.
- **"AI" recommendations** (Smart Gift Finder + Ask AI box) run a small
  keyword/budget-matching function client-side — not a real model call.
  Wire it to a real LLM API (e.g. the Anthropic API) by replacing `askAI()`
  in `app.js` with a `fetch` call.
- **Checkout/payment** is simulated — "Place Order" generates a mock order
  ID and moves you to the confirmation/tracking screens. No real payment
  gateway is integrated.
- **Admin panel** (`#/admin`) is a light read/demo view over the same mock
  product data, not wired to real CRUD or auth.

## Extending toward the original full-stack spec

The original brief called for Angular + Node/Express + MongoDB with JWT auth,
real payments, and a separate protected admin app. This repo is the visual
and interaction spec for that build — a natural next step is to:

1. Port each page function in `app.js` into an Angular component, and the
   `state` object into Angular services (`CartService`, `WishlistService`, etc.)
2. Build a REST API (`/api/products`, `/api/orders`, `/api/customizations`, ...)
   in Express, backed by MongoDB collections matching the shapes already
   used in `app.js` (`product`, `customization`, `order`).
3. Replace the mock `askAI()` and `runFinder()` logic with real API calls.
4. Move the admin view behind real authentication and role-based access.
