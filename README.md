# phoneez 📱⚡

> **Every iPhone. Every generation. One effortless store.**
> Full-stack e-commerce application — Node.js · Express · MongoDB · EJS

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [Project Structure](#project-structure)
5. [Environment Variables](#environment-variables)
6. [Database Seeding](#database-seeding)
7. [API Reference](#api-reference)
8. [Authentication](#authentication)
9. [Architecture Diagrams](#architecture-diagrams)
10. [Brand & Design System](#brand--design-system)
11. [Scripts](#scripts)
12. [Testing](#testing)
13. [Deployment](#deployment)
14. [Contributing](#contributing)
15. [License](#license)

---

## Overview

**phoneez** is a production-grade iPhone store built as a full-stack monolith using the MVC pattern. It provides:

- 🛍️ **Storefront** — Browse, filter, sort, and search 20 iPhone models (series 13–17)
- 🛒 **Cart** — Persistent server-side cart embedded in the User document
- 💳 **Checkout** — Order placement with address capture and financial calculations
- 👤 **Auth** — Session-based registration, login, and profile management
- ⭐ **Reviews** — Per-user product reviews with automatic rating recalculation
- 🔧 **Admin** — Dashboard, product CRUD, and order status management
- 🔒 **Security** — Helmet, rate limiting, CSRF-safe sessions, input sanitisation

---

## Tech Stack

| Layer      | Technology                      | Purpose                        |
| ---------- | ------------------------------- | ------------------------------ |
| Runtime    | Node.js ≥ 18                    | JavaScript server runtime      |
| Framework  | Express 4                       | HTTP routing and middleware    |
| Database   | MongoDB 7                       | Document store                 |
| ODM        | Mongoose 8                      | Schema, validation, query API  |
| Templating | EJS                             | Server-side HTML rendering     |
| Sessions   | express-session + connect-mongo | Persistent user sessions       |
| Auth       | bcryptjs                        | Password hashing (cost 12)     |
| Security   | Helmet, hpp, mongoSanitize      | HTTP header hardening          |
| Validation | express-validator               | Request validation chains      |
| Logging    | Winston                         | Structured application logging |
| Dev        | Nodemon                         | Auto-restart on file change    |

---

## Quick Start

### Prerequisites

- Node.js ≥ 18.0.0
- MongoDB running locally **or** a MongoDB Atlas connection string
- Git

### 1. Clone & install

```bash
git clone https://github.com/yourorg/phoneez.git
cd phoneez
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env — set MONGODB_URI and SESSION_SECRET at minimum
```

### 3. Seed the database

```bash
npm run seed
```

This inserts 20 iPhone products, 1 admin user, and 2 sample customers.

| Credential        | Value               |
| ----------------- | ------------------- |
| Admin email       | `admin@phoneez.com` |
| Admin password    | `Admin@phoneez123`  |
| Customer email    | `jane@example.com`  |
| Customer password | `Customer@123`      |

> ⚠️ Change all default credentials before deploying to production.

### 4. Start the server

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server starts at **http://localhost:3000**

---

## Project Structure

```
phoneez/
│
├── server/                      # All backend code
│   ├── app.js                   # Express app entry point
│   ├── config/
│   │   └── db.js                # MongoDB connection + retry logic
│   ├── controllers/             # Request handlers (thin layer)
│   │   ├── authController.js    # Register, login, logout, profile
│   │   ├── cartController.js    # Cart CRUD operations
│   │   ├── orderController.js   # Place orders, history, admin mgmt
│   │   ├── productController.js # Product CRUD + search + featured
│   │   └── reviewController.js  # Product reviews
│   ├── middleware/
│   │   ├── auth.js              # requireAuth, requireAdmin, loadUser
│   │   ├── errorHandler.js      # Global error handler + 404
│   │   └── validate.js          # express-validator rule sets
│   ├── models/
│   │   ├── Product.js           # iPhone schema + static search()
│   │   ├── User.js              # User schema + cart sub-doc
│   │   ├── Order.js             # Order lifecycle schema
│   │   └── Review.js            # Review schema + rating recalc
│   ├── routes/
│   │   ├── authRoutes.js        # /api/auth/*
│   │   ├── cartRoutes.js        # /api/cart/*
│   │   ├── orderRoutes.js       # /api/orders/*
│   │   ├── productRoutes.js     # /api/products/*
│   │   └── pageRoutes.js        # SSR page routes (EJS)
│   └── utils/
│       ├── apiResponse.js       # Standardised JSON envelope helpers
│       └── logger.js            # Winston logger config
│
├── client/                      # Frontend assets + EJS views
│   ├── public/
│   │   ├── css/                 # Stylesheets
│   │   └── js/                  # Client-side JS
│   └── views/
│       ├── partials/            # EJS partials (nav, footer, head)
│       ├── auth/                # login.ejs, register.ejs
│       ├── admin/               # dashboard.ejs, products.ejs, orders.ejs
│       ├── home.ejs
│       ├── catalog.ejs
│       ├── product.ejs
│       ├── cart.ejs
│       ├── checkout.ejs
│       ├── account.ejs
│       └── error.ejs
│
├── scripts/
│   └── seed.js                  # DB seeder (20 products + users)
│
├── logs/                        # Generated at runtime (gitignored)
│   ├── error.log
│   └── combined.log
│
├── docs/                        # All documentation
│   ├── README.md                # ← You are here
│   ├── API.md                   # Full API reference
│   ├── ARCHITECTURE.md          # System architecture + diagrams
│   ├── BRAND.md                 # Typography & design system
│   ├── DATABASE.md              # Schema reference + ER diagram
│   ├── DEPLOYMENT.md            # Production deployment guide
│   └── DEVELOPER_HANDBOOK.md   # Developer workflow & conventions
│
├── .env.example                 # Environment variable template
├── .gitignore
└── package.json
```

---

## Environment Variables

| Variable          | Required | Default                             | Description                              |
| ----------------- | -------- | ----------------------------------- | ---------------------------------------- |
| `NODE_ENV`        | No       | `development`                       | `development` / `production` / `test`    |
| `PORT`            | No       | `3000`                              | HTTP server port                         |
| `MONGODB_URI`     | **Yes**  | `mongodb://localhost:27017/phoneez` | MongoDB connection string                |
| `SESSION_SECRET`  | **Yes**  | —                                   | Strong random string for session signing |
| `SESSION_NAME`    | No       | `phoneez_session`                   | Session cookie name                      |
| `SESSION_MAX_AGE` | No       | `604800000`                         | Session TTL in ms (7 days)               |
| `CORS_ORIGIN`     | No       | `http://localhost:3000`             | Allowed CORS origin                      |
| `RATE_LIMIT_MAX`  | No       | `200`                               | Max requests per 15-min window           |
| `ADMIN_EMAIL`     | No       | `admin@phoneez.com`                 | Seeded admin email                       |
| `ADMIN_PASSWORD`  | No       | `Admin@phoneez123`                  | Seeded admin password                    |

Generate a secure session secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Database Seeding

```bash
# Seed (safe — skips if data already exists)
npm run seed

# Force re-seed
node scripts/seed.js --force

# Wipe everything, then seed fresh
node scripts/seed.js --clear
```

---

## API Reference

See [docs/API.md](./docs/API.md) for the complete REST API reference.

**Base URL:** `http://localhost:3000/api`

| Method   | Endpoint             | Auth   | Description                      |
| -------- | -------------------- | ------ | -------------------------------- |
| `POST`   | `/auth/register`     | Public | Create account                   |
| `POST`   | `/auth/login`        | Public | Start session                    |
| `POST`   | `/auth/logout`       | User   | End session                      |
| `GET`    | `/auth/me`           | User   | Current user                     |
| `GET`    | `/products`          | Public | List products (filter/sort/page) |
| `GET`    | `/products/:id`      | Public | Single product                   |
| `POST`   | `/products`          | Admin  | Create product                   |
| `PUT`    | `/products/:id`      | Admin  | Update product                   |
| `DELETE` | `/products/:id`      | Admin  | Delete product                   |
| `GET`    | `/cart`              | User   | Get cart                         |
| `POST`   | `/cart`              | User   | Add to cart                      |
| `PUT`    | `/cart/:productId`   | User   | Update qty                       |
| `DELETE` | `/cart/:productId`   | User   | Remove item                      |
| `POST`   | `/orders`            | User   | Place order                      |
| `GET`    | `/orders`            | User   | My orders                        |
| `GET`    | `/orders/:id`        | User   | Order detail                     |
| `PUT`    | `/orders/:id/cancel` | User   | Cancel order                     |

---

## Authentication

phoneez uses **session-based authentication** (not JWT). Sessions are stored in MongoDB via `connect-mongo`.

**Flow:**

1. `POST /api/auth/login` → server sets a signed session cookie
2. Cookie sent automatically on all subsequent requests
3. `loadUser` middleware reads `session.userId` and attaches `req.user`
4. `requireAuth` middleware checks `req.user` before protected routes

**Security measures:**

- Passwords hashed with bcrypt (cost factor 12)
- Session ID regenerated on login (prevents session fixation)
- `httpOnly` cookies (XSS protection)
- `secure` cookies in production (HTTPS only)
- Auth rate limiter: 20 attempts per 15 minutes

---

## Architecture Diagrams

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for full system diagrams including:

- Request lifecycle
- Component interaction
- Database schema (ER diagram)
- Authentication flow
- Order lifecycle state machine
- Deployment topology

---

## Brand & Design System

See [docs/BRAND.md](./docs/BRAND.md) for:

- Typography system (font pairings + scale)
- Full colour palette with hex codes
- Spacing + radius tokens
- Component usage guidelines

---

## Scripts

| Command              | Description                    |
| -------------------- | ------------------------------ |
| `npm start`          | Start production server        |
| `npm run dev`        | Start dev server with nodemon  |
| `npm run seed`       | Seed database with sample data |
| `npm run seed:clear` | Wipe DB and re-seed            |
| `npm test`           | Run Jest test suite            |

---

## Testing

```bash
npm test
```

Tests use **Jest** + **Supertest** against a separate `phoneez_test` MongoDB database (configured via `MONGODB_URI_TEST` in `.env`).

---

## Deployment

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for full instructions covering:

- VPS deployment with PM2
- Docker + Docker Compose
- MongoDB Atlas setup
- Nginx reverse proxy
- SSL with Let's Encrypt

---

## License

MIT © 2026 phoneez
