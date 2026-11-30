# Glowly: skincare shop

![Glowly preview](preview.webp)

**Live:** https://glowinga.netlify.app/

A complete skincare e-commerce site built with React, Vite, Tailwind CSS, React Router and Framer Motion. All data lives in `localStorage`, so carts, orders, subscriptions and reviews persist on the device and sync between tabs.

## For shoppers

- **Routine builder**: add products to a morning and evening routine, drag to reorder, and get live checks:
  - clashing actives (retinol with acids, vitamin C with acids);
  - night products used in the morning;
  - a missing SPF;
  - wrong layering order.
  
  It also gives a routine health score, a suggested alternating schedule for retinol and acids, saved routines, and adds the whole routine to the bag in one click.
- **Skin quiz**: four questions build a complete routine that is already conflict-free (all 448 answer combinations are checked).
- **Ingredient glossary**: 21 ingredients, each with what it does, what it is good for, what it pairs with and what to keep it apart from, plus links to the products that contain it.
- **Shop**:
  - filters for category, skin type, concern, price, key ingredient and stock;
  - search across products and ingredients;
  - wishlist and recently viewed.
- **Product pages**:
  - sizes and subscribe & save (10% off, every 4–12 weeks);
  - "complete the routine" suggestions;
  - customer reviews with ratings, helpful votes and verified badges.
- **Bag and checkout**:
  - free-delivery progress bar and two free samples over €25;
  - standard, express or pickup delivery and gift wrap with a card message;
  - discount codes (`GLOW15`, `WELCOME10`) and Glow points.
- **Orders**: tracking moves along by itself in the demo, and an order can be cancelled while it is still unpacked.
- **Account**:
  - orders and wishlist;
  - subscriptions: skip, send now, pause, change frequency or cancel;
  - saved routines;
  - Glow points history: 1 point per euro and 10 per review, 100 points = €5.

## Store dashboard (`#/admin`, demo PIN `7531`)

- **Overview**: revenue chart, best sellers, low-stock alerts and the latest orders.
- **Orders**: fulfilment from packed to shipped to delivered.
- **Products**: price and stock editing.
- **Subscriptions**: upcoming shipments.
- **Reviews**: moderation.
- **Discount codes**: create and switch off codes.
- **Customers** and **inbox**.
- **Settings → Load sample data**.

## Run locally

```bash
npm run setup   # install dependencies in app/
npm run dev     # http://localhost:5173
npm run build   # writes the site to the repository root
```

The built site sits in the repository root, so Netlify (see `netlify.toml`) and GitHub Pages can both publish it as-is.

Demo project: payments are simulated (card 4242 4242 4242 4242). Product photos from Pexels.
