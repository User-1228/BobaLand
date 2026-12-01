# BobaLand

A cozy, pastel-pink 2D bubble tea shop simulation game built with **p5.js**, inspired by hand-drawn Procreate UI designs.

## Features

- **Local Player Profiles:** Sign up or log in with separate per-user progress saved in `localStorage`, plus a Settings menu to log out or reset progress.
- **Shop Management Dashboard:** View player level, coins, gems, business day counter, interactive scrollable **Pre-Orders**, and **Menu**, **Toppings**, **Upgrade**, and **New Day** controls.
- **Drink Unlock Progression:** Start with Level 1 classics and unlock additional Milk Teas, Fruit Teas, Fresh Teas, Seasonal Drinks, and Specialty Drinks as you level up.
- **Illustrated Working Day Counter:** Prepare cold (plastic cup) and warm (paper cup) bubble tea orders using interactive tea dispensers, fruit bins, topping bins, ice/sugar stations, and straws, then drag the completed cup to the customer to serve.
- **Forgiving Scoring & Day Summary:** Partial-reward order checking (`100%` / `75%` / `50%` / `25%`), a 2-minute workday countdown timer, and an End-of-Day Results screen.

## How to Play

1. **Log In or Sign Up** on the welcome screen to create or load your shop profile.
2. Browse recipes in **Menu**, unlock toppings in **Toppings**, or upgrade equipment in **Upgrade**.
3. Click **New Day** for a 2-minute shift (or click a **Pre-Order** on the left panel to fulfill a specific order).
4. Build each customer's drink:
   - Click **Cold Cup (Plastic)** or **Warm Cup (Paper)** and choose `Regular` or `Large`.
   - Select a **Tea Base**, **Fruit** (if requested), **Toppings**, **Ice Level**, **Sugar Level**, and **Straws**.
   - **Drag the cup** from the coaster to the customer (or click **Serve →**).

## Running Locally

Because BobaLand is a static HTML/CSS/JavaScript project, you can run it with any local static server:

```bash
python3 -m http.server 8085
```

Then open `http://localhost:8085` in your browser.

## Hosting on GitHub Pages

All asset paths are relative and external libraries (`p5.js` and Google Fonts) are loaded over HTTPS, so BobaLand can be hosted directly from a GitHub repository via **Settings → Pages → Deploy from a branch**.
