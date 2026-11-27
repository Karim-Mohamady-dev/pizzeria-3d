# Pizzeria — 3D Pizza Ordering Site

An original rebuild from a video description (a reel by "Umair Web app developer" showing a dark "PIZZERIA" pizza ordering concept with the tagline "Hot. Fresh. Irresistible."). All code, copy and visuals were written from scratch for this project — no source code, images or assets from the original video were used.

## What it is

A dark-themed pizza ordering site. A large CSS/SVG pizza slowly rotates in the hero next to dough-ball visuals, under the big "PIZZERIA" wordmark and the "Hot. Fresh. Irresistible." tagline.

## Features

- **Hero** — wordmark, tagline, rotating SVG pizza, dough-ball visual, stats (delivery time, rating, fresh-made).
- **Menu** — 6 pizzas (Margherita, Pepperoni, BBQ Chicken, Veggie Supreme, Four Cheese, Spicy Diavola), each with an SVG pizza preview, description and live S/M/L size pricing.
- **Toppings picker** — 8 toppings (pepperoni, mushrooms, olives, peppers, onions, extra cheese, basil, jalapeño), each with a fixed price; the pizza visual updates to show the chosen toppings.
- **Build your own** — pick a base (Classic / Thin & Crispy / Stuffed Crust, different prices), pick toppings, live total, add to cart.
- **Cart drawer** — line items with size/base/toppings summary, quantity +/−, remove, subtotal, delivery fee (free over $25), total. Persists in `localStorage`.
- **Order tracking** — after demo checkout, a stepper (Ordered → Preparing → Baking → On its way → Delivered) advances automatically every ~8 seconds, clearly labelled as a demo; start a new order afterwards.
- **Bilingual** — full English / Arabic UI with RTL support, language toggle in the header, choice saved in `localStorage`.

## Demo data

All prices, menus and orders are demo data. The site is labelled in the UI and footer as "Demo restaurant — no real orders or payments". Checkout is a demo only — nothing is ordered or charged.

## Run it

```bash
npm run dev      # development server
npm run build    # typecheck + production build (outputs dist/)
npm run preview  # serve the production build
```

Stack: React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`. No external images — the pizza and dough visuals are pure CSS/SVG.
