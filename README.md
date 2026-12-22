<div align="center">

<img src="assets/logo.png" alt="Spinora by Shaivika Groups" width="420">

# Spinora — Laundry, Handled.

**Book • Pickup • Wash • Track • Deliver**

A hyperlocal laundry pickup & delivery marketplace by **Shaivika Groups** —
book a pickup, we match a verified neighbourhood laundry, our rider collects
and returns your clothes, tracked end to end with OTP handovers.
No shop visits. No coordination. No guesswork.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Spinora-7C3AED?style=for-the-badge)](https://shaivika-laundry-ondemand.vercel.app)
[![Status](https://img.shields.io/badge/Status-Bengaluru_Pilot-06B6D4?style=for-the-badge)](#-roadmap)
[![Made by](https://img.shields.io/badge/Made_by-Shaivika_Groups-4C1D95?style=for-the-badge)](#-author)

**🌐 Live:** [shaivika-laundry-ondemand.vercel.app](https://shaivika-laundry-ondemand.vercel.app)
&nbsp;•&nbsp; **📍 Pilot:** HSR Layout, Bengaluru
&nbsp;•&nbsp; **💰 Prices from ₹99/kg**

<img src="docs/screenshots/home-desktop.png" alt="Spinora home page" width="100%">

</div>

---

## 📑 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Three Marketplace Models](#-three-marketplace-models)
- [Pricing](#-pricing)
- [How It Works](#-how-it-works)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Business Model](#-business-model)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🧺 About

**Spinora** is an asset-light, hyperlocal laundry marketplace. Instead of
building laundries, Spinora connects customers with verified neighbourhood
laundry partners and a dedicated rider network — one platform for booking,
pickup, washing, tracking and doorstep delivery.

The pilot runs in **HSR Layout, Bengaluru**, with transparent published
prices, OTP-verified handovers at both ends, and live order tracking from
pickup to delivery.

| | |
|---|---|
| **Brand** | Spinora by Shaivika Groups |
| **Category** | Hyperlocal laundry marketplace (B2C + C2C + B2B) |
| **Pilot area** | HSR Layout, Bengaluru |
| **Turnaround** | 24 hours (Wash & Fold) |
| **Payment** | Pay on delivery (UPI or cash) |
| **Design** | Purple Motion + Liquid Glass, fully responsive |

---

## ✨ Features

### 👤 For Customers
- **Book in four quick steps** — service, weight, pickup slot, details
- **Live order tracking** — every status change, pickup to delivery
- **OTP-verified handovers** — a code confirms both pickup and delivery
- **Transparent pricing** — published per-kg / per-piece rates, live estimate
  before you order, free delivery above ₹499
- **Coupons, favourites & repeat booking** — rate your partner, book again
  in one tap
- **No app download** — works in any mobile or desktop browser

### 🏪 For Laundry Partners
- Accept orders, confirm received weight/items and ready time
- Partner-specific pricing and ratings in the C2C model
- **70% revenue share** on every order
- B2B contract requests accepted straight from the partner dashboard

### 🛵 For Riders
- Pickup and delivery runs with OTP confirmation at each handover
- **₹30 per leg** (₹60 two-way per order)
- Clear status flow — collect, hand over, return, close

### 🛠️ For Admin
- Orders, dispatch reassignment and settlements in one console
- Partner / rider payouts, B2B stats and complaint handling
- Demo-data reset for pilot testing

### 🎨 Design Highlights
- **Purple Motion + Liquid Glass** design system — frosted glass booking
  card, floating pill navigation, mobile glass tab bar with a liquid-droplet
  indicator
- **3D orbit hub** with a rotating washing-drum porthole, scroll-driven
  pickup → wash → fresh showcase, spatial garment-rail partner browsing
- Dirty → Fresh before/after slider, particle "always fresh" engine,
  animated smoke wordmark footer
- **Fully responsive** — audited from 320px phones to 1920px desktops,
  zero horizontal overflow, reduced-motion safe

---

## 🔀 Three Marketplace Models

One platform, three ways to wash:

| Model | Who it's for | How it works |
|---|---|---|
| **B2C** | Everyday customers | Spinora auto-matches the nearest verified partner — name, distance and pickup ETA shown before you confirm |
| **C2C** | Customers who prefer a specific laundry | Choose your partner by rating, distance, partner price and reviews; favourite them for repeat booking |
| **B2B** | Hostels, PGs, hotels, salons & offices | Bulk and recurring schedules, volume discounts, one monthly consolidated invoice |

**B2B volume discounts:** 15% at 20 kg • 20% at 50 kg • 25% at 100 kg

---

## 💰 Pricing

| Service | Price | Turnaround |
|---|---|---|
| 🧺 **Wash & Fold** | ₹99 / kg | 24 hours |
| 👔 **Wash & Iron** | ₹149 / kg | 24–36 hours |
| ✨ **Dry Clean** | ₹199 / piece | 48 hours |
| 💎 **Premium Care** | ₹249 / kg | 36 hours |

- **Two-way delivery:** ₹60 — **free above ₹499**
- **Express turnaround:** +50%
- **Subscription packs:** ₹999 / ₹1,899 / ₹3,499
- **Pay on delivery** — UPI or cash, no advance payment

---

## 🔄 How It Works

```
Book  →  Match  →  Pickup  →  Process  →  Return  →  Close
```

1. **Book** — pick a service, weight and pickup slot; get an Order ID and
   pickup OTP instantly
2. **Match** — Spinora matches the nearest verified partner (B2C), or you
   choose your own (C2C)
3. **Pickup** — rider collects your laundry; the pickup OTP confirms handover
4. **Process** — partner confirms weight/items, washes and marks ready
5. **Return** — rider delivers fresh clothes to your door
6. **Close** — delivery OTP closes the order; rate your experience

---

## 📱 Screenshots

| Booking (mobile) | Menu (mobile) |
|---|---|
| <img src="docs/screenshots/book-mobile.png" alt="Book a pickup on mobile" width="320"> | <img src="docs/screenshots/menu-mobile.png" alt="Liquid glass mobile menu" width="320"> |

<img src="docs/screenshots/pricing-desktop.png" alt="Spinora pricing page" width="100%">

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (single-page app) |
| **Design** | Purple Motion + Liquid Glass, Sora + Inter typography |
| **State (pilot)** | Browser `localStorage` — zero paid services |
| **Hosting** | Vercel (production, clean routes: `/book`, `/track`, `/partner`, `/delivery`, `/admin`, `/pricing`, `/faq`, `/business`) |
| **Brand assets** | SVG logo + favicon set, transparent PNG, Open Graph image |

> **Pilot note:** order state currently lives in the browser, so orders don't
> sync across devices yet. The production step moves state to Firebase —
> see the [Roadmap](#-roadmap).

---

## 🚀 Getting Started

### Try it live
👉 **[shaivika-laundry-ondemand.vercel.app](https://shaivika-laundry-ondemand.vercel.app)** — no sign-up needed.

### Run the full demo (one browser, 2 minutes)
1. **Book** (`/book`) — place an order, note the Order ID + pickup OTP
2. **Laundry Partner** (`/partner`) — accept the order
3. **Delivery** (`/delivery`) — enter the pickup OTP, confirm pickup
4. **Laundry Partner** — enter received weight + ready time → mark ready
5. **Delivery** — start delivery, enter the delivery OTP → order closes
6. **Track** (`/track`) — watch every status change and rate the order
7. **Admin** (`/admin`) — orders, dispatch, settlements, complaints

### Run locally
```bash
git clone https://github.com/SHARABUMANOJKUMAR/laundry-ondemand-shaivika.git
cd laundry-ondemand-shaivika

# Any static server works, for example:
npx serve .
# then open http://localhost:3000
```

No build step, no dependencies — open `index.html` through a static server
and the full marketplace runs.

---

## 📁 Project Structure

```
laundry-ondemand/
├── index.html          # App shell — header, hero, all views
├── styles.css          # Purple Motion + Liquid Glass design system
├── app.js              # Core app — routing, booking, tracking
├── app2.js             # Partner / delivery / admin flows
├── assets/             # Logo (SVG/PNG), favicons, OG image
├── docs/screenshots/   # README screenshots
├── book/  track/  partner/  delivery/  admin/
├── pricing/  faq/  business/   # Clean-route entry pages
└── vercel.json         # Vercel routing & cache headers
```

---

## 📈 Business Model

Spinora is **asset-light**: partners own the machines, riders own the runs,
Spinora owns the customer experience and the platform.

| Per ₹300 order | Amount |
|---|---|
| Laundry partner (70%) | ₹210 |
| Delivery (two-way) | ₹60 |
| Platform contribution | ₹15 |

- **Marketplace commission** on every order, across B2C, C2C and B2B
- **Neighbourhood hubs** — dense partner coverage per area for fast pickup
- **Referral network** — ₹30 per completed referred order
- **Subscriptions & B2B contracts** for recurring, predictable revenue

---

## 🗺️ Roadmap

- [x] Marketplace web app — B2C, C2C and B2B models live
- [x] Partner, rider and admin dashboards
- [x] OTP handovers, live tracking, coupons, ratings
- [x] HSR Layout pilot on Vercel
- [ ] Firebase Auth + Firestore — real accounts, cross-device sync
- [ ] Cashfree / UPI online payments
- [ ] WhatsApp order notifications
- [ ] Expand: Koramangala → Bellandur → Bengaluru
- [ ] India's most trusted laundry marketplace 🇮🇳

---

## 👤 Author

<div align="center">

**Sarabu Manoj Kumar**
AI Engineer & Team Lead, Shaivika Groups

[![GitHub](https://img.shields.io/badge/GitHub-SHARABUMANOJKUMAR-181717?style=for-the-badge&logo=github)](https://github.com/SHARABUMANOJKUMAR)

**Spinora by Shaivika Groups**
*Building Technology. Empowering People. Creating Innovation.*

</div>
