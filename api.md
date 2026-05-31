# phoneez — REST API Reference

**Base URL:** `http://localhost:3000/api`
**Content-Type:** `application/json`
**Authentication:** Session cookie (`phoneez_session`)

---

## Response Envelope

Every API response follows the same shape:

### Success

```json
{
  "success": true,
  "message": "Products retrieved",
  "data": { ... },
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 12,
    "pages": 2,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Name is required", "Price must be a positive number"]
}
```

### HTTP Status Codes Used

| Code  | Meaning                                          |
| ----- | ------------------------------------------------ |
| `200` | OK — request succeeded                           |
| `201` | Created — resource created                       |
| `400` | Bad Request — invalid input                      |
| `401` | Unauthorized — not logged in                     |
| `403` | Forbidden — insufficient role                    |
| `404` | Not Found — resource doesn't exist               |
| `409` | Conflict — duplicate (e.g. email already exists) |
| `422` | Unprocessable — validation failed                |
| `429` | Too Many Requests — rate limited                 |
| `500` | Internal Server Error                            |

---

## Authentication

### POST /api/auth/register

Create a new customer account. Automatically starts a session.

**Request body:**

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "Password@123"
}
```

**Validation rules:**

- `name` — required, max 60 chars
- `email` — valid email format
- `password` — min 8 chars, must contain uppercase letter and number

**Response `201`:**

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "customer"
  }
}
```

**Errors:** `409` email already exists · `422` validation failed

---

### POST /api/auth/login

Authenticate and start a session. Rate limited to 20 attempts per 15 minutes.

**Request body:**

```json
{
  "email": "jane@example.com",
  "password": "Password@123"
}
```

**Response `200`:**

```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "customer",
    "returnTo": null
  }
}
```

**Errors:** `401` invalid credentials

---

### POST /api/auth/logout

Destroy session and clear cookie. Requires authentication.

**Response `200`:**

```json
{ "success": true, "message": "Logged out successfully" }
```

---

### GET /api/auth/me

Get the current authenticated user with populated cart.

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "customer",
    "cartCount": 2,
    "cart": [
      {
        "product": {
          "_id": "...",
          "name": "iPhone 17 Pro Max",
          "price": 1299,
          "images": ["https://..."],
          "slug": "iphone-17-pro-max"
        },
        "qty": 1,
        "color": "Black Titanium"
      }
    ]
  }
}
```

---

### PUT /api/auth/me

Update profile (name and/or email only).

**Request body:**

```json
{ "name": "Jane Doe", "email": "janedoe@example.com" }
```

**Response `200`:** Updated user object.

---

### PUT /api/auth/password

Change password. Requires current password verification.

**Request body:**

```json
{
  "currentPassword": "OldPassword@123",
  "newPassword": "NewPassword@456"
}
```

**Errors:** `401` current password incorrect · `422` new password too short

---

## Products

### GET /api/products

List all products with optional filtering, sorting, and pagination.

**Query parameters:**

| Param     | Type    | Default  | Description                                               |
| --------- | ------- | -------- | --------------------------------------------------------- |
| `series`  | number  | —        | Filter by iPhone series (13–17)                           |
| `search`  | string  | —        | Text search (name, chip, display)                         |
| `sort`    | string  | `newest` | `newest` · `price-asc` · `price-desc` · `name` · `rating` |
| `page`    | number  | `1`      | Page number                                               |
| `limit`   | number  | `12`     | Items per page (max 50)                                   |
| `inStock` | boolean | —        | `true` / `false`                                          |

**Example:**

```
GET /api/products?series=17&sort=price-asc&page=1&limit=8
```

**Response `200`:**

```json
{
  "success": true,
  "message": "Products retrieved",
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "iPhone 17 Pro Max",
      "slug": "iphone-17-pro-max",
      "variant": "Pro Max",
      "series": 17,
      "year": 2025,
      "price": 1299,
      "oldPrice": null,
      "images": ["https://...", "https://...", "https://...", "https://..."],
      "colors": [
        { "hex": "#3A3A3A", "name": "Black Titanium" },
        { "hex": "#E8DCC8", "name": "Desert Titanium" }
      ],
      "specs": {
        "chip": "A19 Pro",
        "display": "6.9\" Super Retina XDR",
        "camera": "200MP Triple",
        "battery": "5100 mAh",
        "storage": "256GB, 512GB, 1TB",
        "weight": "227g"
      },
      "badge": "NEW",
      "featured": true,
      "inStock": true,
      "ratingsAverage": 4.8,
      "ratingsCount": 42,
      "discountPercent": 0
    }
  ],
  "meta": {
    "total": 4,
    "page": 1,
    "limit": 8,
    "pages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

### GET /api/products/featured

Returns up to 8 featured, in-stock products sorted by newest.

**Response `200`:** Array of product objects (same shape as above).

---

### GET /api/products/series

Returns aggregated series data — useful for building filter UI.

**Response `200`:**

```json
{
  "success": true,
  "data": [
    { "_id": 17, "count": 4, "minPrice": 799 },
    { "_id": 16, "count": 4, "minPrice": 799 },
    { "_id": 15, "count": 4, "minPrice": 649 },
    { "_id": 14, "count": 4, "minPrice": 549 },
    { "_id": 13, "count": 4, "minPrice": 449 }
  ]
}
```

---

### GET /api/products/:id

Get a single product by MongoDB `_id` **or** `slug`.

```
GET /api/products/iphone-17-pro-max
GET /api/products/64f1a2b3c4d5e6f7a8b9c0d1
```

**Response `200`:** Single product object.
**Errors:** `404` product not found

---

### POST /api/products

Create a new product. **Admin only.**

**Request body:**

```json
{
  "name": "iPhone 17 Pro Max",
  "variant": "Pro Max",
  "series": 17,
  "year": 2025,
  "price": 1299,
  "oldPrice": null,
  "images": [
    "https://url1.jpg",
    "https://url2.jpg",
    "https://url3.jpg",
    "https://url4.jpg"
  ],
  "colors": [
    { "hex": "#3A3A3A", "name": "Black Titanium" },
    { "hex": "#E8DCC8", "name": "Desert Titanium" }
  ],
  "specs": {
    "chip": "A19 Pro",
    "display": "6.9\" Super Retina XDR",
    "camera": "200MP Triple",
    "battery": "5100 mAh",
    "storage": "256GB, 512GB, 1TB",
    "weight": "227g"
  },
  "badge": "NEW",
  "featured": true,
  "inStock": true
}
```

**Response `201`:** Created product with auto-generated `slug`.

---

### PUT /api/products/:id

Full replacement update. **Admin only.**

**Response `200`:** Updated product object.

---

### PATCH /api/products/:id

Partial update. **Admin only.** Only these fields are patchable: `price`, `oldPrice`, `badge`, `featured`, `inStock`, `stockCount`, `images`.

**Request body:**

```json
{ "price": 999, "badge": "SALE", "oldPrice": 1299 }
```

---

### DELETE /api/products/:id

Delete a product permanently. **Admin only.**

**Response `200`:** `{ "success": true, "message": "Product deleted" }`

---

## Product Reviews

### GET /api/products/:productId/reviews

Get all reviews for a product.

**Response `200`:**

```json
{
  "data": [
    {
      "_id": "...",
      "rating": 5,
      "title": "Incredible camera",
      "body": "The 200MP sensor is game-changing.",
      "user": { "_id": "...", "name": "Jane Smith" },
      "createdAt": "2025-05-01T10:00:00.000Z"
    }
  ]
}
```

---

### POST /api/products/:productId/reviews

Submit a review. **Authenticated users only.** One review per user per product.

**Request body:**

```json
{ "rating": 5, "title": "Amazing phone", "body": "Highly recommend." }
```

**Errors:** `409` already reviewed · `404` product not found

---

### DELETE /api/products/:productId/reviews/:id

Delete a review. Only the review author **or** an admin can delete.

---

## Cart

All cart endpoints require authentication.

### GET /api/cart

Get the current user's cart with populated product details.

**Response `200`:**

```json
{
  "data": {
    "items": [
      {
        "product": {
          "_id": "...",
          "name": "iPhone 17 Pro Max",
          "price": 1299,
          "images": ["..."]
        },
        "qty": 1,
        "color": "Black Titanium",
        "lineTotal": 1299
      }
    ],
    "subtotal": 1299,
    "itemCount": 1
  }
}
```

---

### POST /api/cart

Add an item to the cart. If the same product+color already exists, increments quantity.

**Request body:**

```json
{
  "productId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "qty": 1,
  "color": "Black Titanium"
}
```

**Errors:** `404` product not found · `400` out of stock · `400` max 5 units

---

### PUT /api/cart/:productId

Update quantity for a cart item. Send `qty: 0` to remove the item.

**Request body:**

```json
{ "qty": 2 }
```

---

### DELETE /api/cart/:productId

Remove a specific item from the cart.

---

### DELETE /api/cart

Clear the entire cart.

---

## Orders

### POST /api/orders

Place an order from the current cart. Calculates tax (8%) and shipping (free over $100, otherwise $9.99). Clears the cart after success.

**Request body:**

```json
{
  "shippingAddress": {
    "name": "Jane Smith",
    "line1": "123 Main Street",
    "line2": "Apt 4B",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "US",
    "phone": "+1-555-0100"
  },
  "paymentMethod": "demo",
  "notes": "Please leave at door"
}
```

**Response `201`:**

```json
{
  "data": {
    "orderId": "64f1a2b3...",
    "orderNumber": "PZ-20250001",
    "total": 1414.92
  }
}
```

**Errors:** `400` empty cart · `400` item out of stock

---

### GET /api/orders

Get the current user's order history (paginated).

**Query params:** `page`, `limit`

---

### GET /api/orders/:id

Get a single order. Users can only access their own orders.

**Response `200`:** Full order document including all items, address, and financial details.

---

### PUT /api/orders/:id/cancel

Cancel an order. Cannot cancel orders that are already `shipped` or `delivered`.

**Request body (optional):**

```json
{ "reason": "Changed my mind" }
```

---

## Admin — Orders

### GET /api/orders/admin/all

Get all orders across all users. **Admin only.** Supports `?status=pending` filter.

### GET /api/orders/admin/stats

Dashboard stats: revenue, order counts by status, recent orders. **Admin only.**

**Response `200`:**

```json
{
  "data": {
    "statusCounts": [
      { "_id": "pending", "count": 3 },
      { "_id": "delivered", "count": 47 }
    ],
    "revenue": 58420.50,
    "ordersCount": 50,
    "recentOrders": [ ... ]
  }
}
```

### PATCH /api/orders/admin/:id/status

Update order status. **Admin only.**

**Request body:**

```json
{
  "status": "shipped",
  "trackingNumber": "1Z999AA10123456784"
}
```

Valid statuses: `pending` · `confirmed` · `processing` · `shipped` · `delivered` · `cancelled` · `refunded`

---

## Rate Limits

| Endpoint group            | Window     | Max requests |
| ------------------------- | ---------- | ------------ |
| All `/api/*`              | 15 minutes | 200          |
| `POST /api/auth/login`    | 15 minutes | 20           |
| `POST /api/auth/register` | 15 minutes | 20           |

When rate limited, the API returns:

```json
{
  "success": false,
  "message": "Too many requests — please try again later."
}
```

with status `429` and a `Retry-After` header.
