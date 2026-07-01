# Dealora — Modern E-Commerce Platform

A responsive e-commerce web application with product browsing, search, cart, wishlist, and user authentication — built with vanilla HTML, CSS, and JavaScript, using browser LocalStorage for data persistence.

## Live Features

- **Product catalog** — 8 demo products, browsable and searchable in real time
- **Product detail view** — click any product for full details
- **Cart** — add/remove items, adjust quantity, live total calculation
- **Wishlist** — save items for later, toggle on/off from any view
- **Authentication** — signup/login with per-user data (each account has its own cart & wishlist)
- **Dashboard** — profile info, cart/wishlist summary
- **Guest support** — cart/wishlist works before login, then merges into your account on signup

## Tech Stack

- **Frontend:** HTML5, CSS3, vanilla JavaScript (no frameworks)
- **Data persistence:** Browser LocalStorage — no backend server required
- **Structure:** Single-page app; views are toggled via JavaScript rather than page reloads

## How to Run

No build step or server needed:

1. Clone this repo
2. Open `index.html` directly in any browser

   *(or, for a local server: run `npx serve .` in the project folder and visit the printed URL)*

## Project Structure

```
dealora/
├── index.html      # all views (home, product, cart, wishlist, login, signup, dashboard)
├── css/style.css    # all styling
└── js/app.js        # product data, auth, cart/wishlist logic, view routing
```

## How It Works (for interview reference)

- All views live in `index.html` as hidden `<section>` elements; `showView()` in `app.js` toggles which one is visible — this is a simplified single-page app pattern.
- User accounts are stored in `localStorage` under `dealora_users` as an array of `{name, email, password}` objects. **Note:** passwords are stored in plain text here since there's no backend — fine for a demo, but a real production app would hash passwords server-side and never store them in the browser.
- Cart and wishlist are stored per-user, keyed by email (`dealora_cart_<email>`), so switching accounts doesn't mix up data.
- A logged-out visitor still gets a working cart/wishlist under a `"guest"` key; on signup, that guest data is copied into their new account.

## Known Limitations (be upfront about these)

- No real backend — data lives only in the browser that created it (clearing browser storage wipes everything)
- No payment processing — checkout is a demo confirmation only
- No image assets — product images are represented with emoji placeholders
- Passwords aren't encrypted (LocalStorage has no secure storage mechanism)

## Future Scope

Migrate to a full-stack version with Node.js/Express + MongoDB for real persistent accounts, proper password hashing, and multi-device access.

## Team

Originally scoped as a 4-member college project (Boddupally Chandana, Gunganti Sahasrachandrika, Pakala Rakesh, Kanukuntla Harshavardhan; Guide: Mr. VSSPLN Balaji Lanka). This repository is my individual rebuild of the concept, written solo to have working, demoable code I can walk through in interviews.
