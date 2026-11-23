# C-Mopol Frontend Testing & Integration Guide

A comprehensive, step-by-step manual for testing, verifying, and troubleshooting all frontend user journeys, store interactions, cart workflows, and backend API connections in **C-Mopol GH**.

---

## Table of Contents
1. [Environment Setup & Prerequisites](#1-environment-setup--prerequisites)
2. [How to Add Products to Categories (Postman & Seed Script)](#2-how-to-add-products-to-categories)
   - [Method A: One-Command Automated Seeding (Fastest)](#method-a-one-command-automated-seeding)
   - [Method B: Manual Product Addition via Postman](#method-b-manual-product-addition-via-postman)
   - [Category IDs & Slugs Reference Table](#category-ids--slugs-reference-table)
   - [Postman JSON Payloads for All 7 Categories](#postman-json-payloads-for-all-7-categories)
3. [Test Suite 1: Guest Cart Flow & Migration on Sign In / Log In](#test-suite-1-guest-cart-flow--migration-on-sign-in--log-in)
4. [Test Suite 2: In-Stock vs. Pre-Order Product Logic](#test-suite-2-in-stock-vs-pre-order-product-logic)
5. [Test Suite 3: Cart Page Pricing, Delivery vs. Pickup & Coupons](#test-suite-3-cart-page-pricing-delivery-vs-pickup--coupons)
6. [Test Suite 4: Real-Time Search, Filtering & Sorting](#test-suite-4-real-time-search-filtering--sorting)
7. [Test Suite 5: Sticky Header Pinning & Dropdown Behavior](#test-suite-5-sticky-header-pinning--dropdown-behavior)
8. [Test Suite 6: Product Details Page & Breadcrumb Navigation](#test-suite-6-product-details-page--breadcrumb-navigation)
9. [Test Suite 7: Mobile Drawer & Responsive Breakpoints](#test-suite-7-mobile-drawer--responsive-breakpoints)
10. [Console Testing Scripts & State Reset](#10-console-testing-scripts--state-reset)

---

## 1. Environment Setup & Prerequisites

### 1.1 Start the Backend Server
In your root terminal:
```bash
npm run dev
```
- **Backend URL**: `http://localhost:5000`
- Confirm console output shows:
  ```
  ✅ MongoDB connected: 127.0.0.1
  🚀 Server running in development mode on port 5000
  ```

### 1.2 Start the Frontend Dev Server
In a second terminal:
```bash
cd frontend
npm run dev
```
- **Frontend URL**: `http://localhost:3000` (or `http://localhost:5173`)

### 1.3 Open Browser Developer Tools
In Google Chrome / Safari / Firefox:
- Press `F12` or `Cmd + Option + I` on Mac.
- Keep the **Console**, **Network**, and **Application** (Storage > Local Storage & Cookies) tabs open for inspecting states during testing.

---

## 2. How to Add Products to Categories

The frontend displays real products from the backend by querying `GET /api/v1/products?category=<slug>`.
To see products appear under their respective categories, products must be created with the matching Category `_id`.

### Method A: One-Command Automated Seeding

A dedicated seeding script is ready in the root workspace. It automatically queries the database for your 7 categories and populates realistic products (with authentic prices, Unsplash images, and in-stock / pre-order statuses) matching the design screenshots.

Run this command in the backend terminal:
```bash
npm run seed:products
```

**Expected Terminal Output:**
```
Connecting to MongoDB...
Connected to MongoDB!
Found 7 categories in database: [ 'audio', 'chargers', 'cables', 'power-banks', 'storage', 'gaming', 'best-sellers' ]
✓ Created: [CHARGERS] Oraimo Fast Charger (20W, Type-C) (In Stock) - GH₵ 80
✓ Created: [CHARGERS] Anker 30W Charger (USB-C + USB-A) (Pre-order) - GH₵ 150
✓ Created: [AUDIO] Oraimo FreePods 4 (In Stock) - GH₵ 320
...
Product Seeding Complete!
Newly Created: 27 | Updated: 0
```
Once run, refresh any frontend page (e.g. `http://localhost:3000/category/chargers` or the homepage) to see all products live!

---

### Method B: Manual Product Addition via Postman

If you prefer to add products one by one using Postman:

#### Step 1: Log in as Administrator in Postman
Product creation is an admin-restricted endpoint (`POST /api/v1/products`). You must authenticate first.

- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/auth/login`
- **Headers**:
  - `Content-Type`: `application/json`
- **Body (raw JSON)**:
  ```json
  {
    "email": "admin@cmopol.com",
    "password": "Admin@123456"
  }
  ```
- **Send the request**: You will receive HTTP 200 with user details. Postman automatically stores the `accessToken` in its cookie jar for subsequent requests.

#### Step 2: Create a Product
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/products`
- **Headers**:
  - `Content-Type`: `application/json`
- **Body (raw JSON)**: Use the templates below, replacing `"category"` with the Category `_id` obtained from your terminal.

---

### Category IDs & Slugs Reference Table

| Category Name | Slug in Frontend URL | Where It Appears on Frontend |
|---|---|---|
| **Audio** | `audio` | `http://localhost:3000/category/audio` |
| **Chargers** | `chargers` | `http://localhost:3000/category/chargers` |
| **Cables** | `cables` | `http://localhost:3000/category/cables` |
| **Power Banks** | `power-banks` | `http://localhost:3000/category/power-banks` |
| **Storage** | `storage` | `http://localhost:3000/category/storage` |
| **Gaming** | `gaming` | `http://localhost:3000/category/gaming` |
| **Best Sellers** | `best-sellers` | Homepage "Best Sellers" section & `/category/best-sellers` |

---

### Postman JSON Payloads for All 7 Categories

> [!TIP]
> Paste your category's 24-character hexadecimal `_id` into the `"category"` field.

#### 1. Chargers Category
```json
{
  "name": "Oraimo Fast Charger (20W, Type-C)",
  "slug": "oraimo-fast-charger-20w-type-c",
  "description": "High-speed 20W USB-C wall charger with AniFast smart technology. Compact and portable.",
  "price": 80,
  "compareAtPrice": 100,
  "category": "YOUR_CHARGERS_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 50,
  "isPreOrder": false,
  "sku": "CHG-ORA-20W",
  "isActive": true
}
```

#### 2. Pre-Order Charger (Shows "Pre-order" Badge in Frontend)
```json
{
  "name": "Anker 30W Charger (USB-C + USB-A)",
  "slug": "anker-30w-charger-usb-c-usb-a",
  "description": "Next-gen GaN II dual port fast wall charger. Charges iPhone, Samsung, and MacBook Air.",
  "price": 150,
  "category": "YOUR_CHARGERS_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 0,
  "isPreOrder": true,
  "sku": "CHG-ANK-30W-PRE",
  "isActive": true
}
```

#### 3. Audio Category
```json
{
  "name": "Oraimo FreePods 4",
  "slug": "oraimo-freepods-4",
  "description": "True Wireless Stereo earbuds with Active Noise Cancellation (ANC), Transparency mode, and 32h playtime.",
  "price": 320,
  "compareAtPrice": 420,
  "category": "YOUR_AUDIO_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 40,
  "isPreOrder": false,
  "sku": "AUD-ORA-FP4",
  "isActive": true
}
```

#### 4. Cables Category
```json
{
  "name": "USB-C Cable 1m (Fast Charging)",
  "slug": "usb-c-cable-1m-fast-charging",
  "description": "Reinforced nylon-braided USB-C to USB-A cable supporting up to 3A fast charging.",
  "price": 45,
  "category": "YOUR_CABLES_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 100,
  "isPreOrder": false,
  "sku": "CAB-USBC-1M",
  "isActive": true
}
```

#### 5. Power Banks Category
```json
{
  "name": "Oraimo Power Bank 20000mAh",
  "slug": "oraimo-power-bank-20000mah",
  "description": "Massive 20000mAh capacity with dual fast charging outputs and LED battery display.",
  "price": 180,
  "compareAtPrice": 220,
  "category": "YOUR_POWER_BANKS_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1609592424364-a6c6e3dca16e?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 35,
  "isPreOrder": false,
  "sku": "PB-ORA-20K",
  "isActive": true
}
```

#### 6. Storage Category
```json
{
  "name": "SanDisk Ultra Dual Drive USB-C 128GB",
  "slug": "sandisk-ultra-dual-drive-usb-c-128gb",
  "description": "2-in-1 flash drive with reversible USB Type-C and traditional Type-A connectors.",
  "price": 110,
  "category": "YOUR_STORAGE_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 45,
  "isPreOrder": false,
  "sku": "STR-DUAL-128G",
  "isActive": true
}
```

#### 7. Gaming Category
```json
{
  "name": "Wireless Gaming Controller for Phone & PC",
  "slug": "wireless-gaming-controller-for-phone-pc",
  "description": "Ergonomic Bluetooth gaming controller with phone holder clip, dual vibration, and turbo function.",
  "price": 160,
  "category": "YOUR_GAMING_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 25,
  "isPreOrder": false,
  "sku": "GAM-CTRL-WIR",
  "isActive": true
}
```

#### 8. Best Sellers Category (Shows on Homepage)
```json
{
  "name": "Oraimo AirPods Pro Wireless Earbuds",
  "slug": "best-seller-oraimo-airpods-pro",
  "description": "Top-selling wireless earbuds across Ghana. High-fidelity audio with deep bass.",
  "price": 320,
  "compareAtPrice": 380,
  "category": "YOUR_BEST_SELLERS_CATEGORY_ID",
  "images": [
    "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80"
  ],
  "stock": 80,
  "isPreOrder": false,
  "sku": "BS-ORA-AIRPRO",
  "isActive": true
}
```

---

## Test Suite 1: Guest Cart Flow & Migration on Sign In / Log In

### Objective
Verify that a guest (unauthenticated user) can add items to their shopping cart while browsing the store, and that upon logging in or signing up, all guest items are seamlessly transferred to their backend database cart.

### Test Procedure

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Guest User
    participant Browser as Browser LocalStorage
    participant Cart as CartContext
    participant Backend as Backend API (MongoDB)

    Guest->>Cart: Clicks "Add to Cart" on Category Page
    Cart->>Browser: Saves item to 'c_mopol_cart' in LocalStorage
    Cart-->>Guest: Updates cart badge count in Nav Bar
    Note over Guest,Browser: Guest is not logged in yet

    Guest->>Cart: Navigates to /login and logs in
    Note over Cart,Backend: isAuthenticated becomes TRUE
    Cart->>Browser: Reads pending items from 'c_mopol_cart'
    loop For each guest item
        Cart->>Backend: POST /api/v1/cart/items (migrates item)
    end
    Cart->>Backend: GET /api/v1/cart (retrieves unified cart)
    Backend-->>Cart: Returns full database cart
    Cart-->>Guest: Cart page renders merged items from user account
```

1. **Start as a Guest (Logged Out)**:
   - Ensure you are logged out. Open an Incognito/Private window or clear cookies for `localhost`.
   - In the top right header, verify the account icon says **Account** (not a user's first name).
   - In DevTools > Application > Local Storage, clear any existing `c_mopol_cart` entry.

2. **Add Products to Cart as Guest**:
   - Navigate to `http://localhost:3000/category/chargers`.
   - Click **Add to Cart** on "Oraimo Fast Charger (20W, Type-C)".
   - Observe the button briefly show a checkmark (`Added!`).
   - Look at the top navigation bar: The cart icon badge updates to **`1`**.
   - Navigate to `http://localhost:3000/category/cables`.
   - Click **Add to Cart** on "USB-C Cable 1m (Fast Charging)".
   - Cart badge updates to **`2`**.

3. **Inspect LocalStorage**:
   - Open DevTools > **Application** > **Storage** > **Local Storage** > `http://localhost:3000`.
   - Check key `c_mopol_cart`:
     ```json
     [
       {
         "name": "Oraimo Fast Charger (20W, Type-C)",
         "price": 80,
         "quantity": 1,
         "status": "In Stock"
       },
       {
         "name": "USB-C Cable 1m (Fast Charging)",
         "price": 45,
         "quantity": 1,
         "status": "In Stock"
       }
     ]
     ```

4. **Verify Guest Cart Page**:
   - Click the cart icon in the header (or visit `http://localhost:3000/cart`).
   - Verify page title: **Your Cart (2 items)**.
   - Verify subtotal: `GH₵ 125` (80 + 45).
   - Verify delivery fee: `GH₵ 25`.
   - Verify total: `GH₵ 150`.

5. **Authenticate (Log In or Register)**:
   - Click the Account icon in the top header (navigates to `/login`).
   - Enter your account credentials:
     - Email: `customer@cmopol.com` (or create a new test customer account)
     - Password: `Password@123`
   - Click **Sign In**.

6. **Verify Automatic Cart Migration**:
   - In DevTools > **Network** tab, filter by `cart`:
     - You will see `POST /api/v1/cart/items` requests migrating the guest items to the backend.
     - Followed by `GET /api/v1/cart` returning the server-persisted cart.
   - Navigate back to `http://localhost:3000/cart`.
   - Both items remain present in the cart, perfectly merged into the user account.

7. **Cross-Session Database Verification**:
   - Open Postman and run `GET http://localhost:5000/api/v1/cart` using the customer's session.
   - Verify the cart items are returned directly from MongoDB.
   - Refresh the browser: Cart contents persist without data loss.

---

## Test Suite 2: In-Stock vs. Pre-Order Product Logic

### Objective
Ensure that products marked with `isPreOrder: true` correctly display an orange "Pre-order" badge, while standard in-stock products display a green "In Stock" badge across the Product Details and Cart pages.

### Test Steps
1. Navigate to `http://localhost:3000/category/chargers`.
2. Locate "Anker 30W Charger (USB-C + USB-A)" (seeded with `isPreOrder: true`).
3. Click on the product card to navigate to `/product/anker-30w-charger-usb-c-usb-a`.
4. Verify the stock indicator above the Add to Cart button displays:
   - **`Pre-order`** badge with orange background and status indicator.
5. Click **Add to Cart**.
6. Navigate to `http://localhost:3000/cart`.
7. Verify that beneath the product title in the cart table:
   - "Anker 30W Charger" shows the **`Pre-order`** badge.
   - "Oraimo Fast Charger" shows the **`In Stock`** badge.

---

## Test Suite 3: Cart Page Pricing, Delivery vs. Pickup & Coupons

### Objective
Verify that toggling delivery options dynamically updates order totals, and coupon codes apply proper percentage and fixed discounts.

### Test Steps: Delivery vs. Pickup
1. On `http://localhost:3000/cart` with items in the cart:
2. By default, **Delivery** is active:
   - Order Summary shows: `Delivery Fee: GH₵ 25`.
   - Delivery Address selector is visible with "Accra, Greater Accra".
3. Click the **Pickup** button:
   - **Expected Result**: The `Delivery Fee` line and pricing **disappear completely** from the Order Summary (not just changed to "Free").
   - The total immediately decreases by `GH₵ 25`.
   - The delivery address dropdown hides cleanly.
4. Click **Delivery** again:
   - The `Delivery Fee: GH₵ 25` reappears and the total increases by `GH₵ 25`.

### Test Steps: Coupon Code Redemption
1. In the "Apply coupon code" input box:
   - Enter `CMOPOL10` and click **Apply**.
   - Verify discount is applied: **`Discount (CMOPOL10 - 10%): -GH₵ <value>`**.
   - Total recalculates accordingly.
2. Enter `SAVE20` and click **Apply**:
   - Verify fixed discount: **`Discount (SAVE20): -GH₵ 20`**.
3. Enter an invalid code like `INVALID99` and click **Apply**:
   - Verify error message displays: `"Invalid or expired coupon code."`.

---

## Test Suite 4: Real-Time Search, Filtering & Sorting

### Objective
Verify client-side search, brand filtering, price bounds, and sort dropdowns on Category pages.

### Test Steps
1. Navigate to `http://localhost:3000/category/chargers`.
2. **Search Input**:
   - Type `Samsung` into the search bar.
   - Verify product grid dynamically updates to show only Samsung chargers.
   - Clear the input; all chargers return.
3. **Price Range Filter**:
   - Select **Under GH₵ 50**: Only products priced below 50 appear (or empty message if none).
   - Select **GH₵ 50 - GH₵ 100**: Products priced between 50 and 100 appear.
   - Select **All Prices**: Filter resets.
4. **Brand Filter**:
   - Check **Oraimo**: Only Oraimo products appear.
   - Check **Samsung** alongside Oraimo: Products from both brands appear.
   - Click **Clear All**: All filters reset to defaults.
5. **Sort Dropdown**:
   - Select **Price: Low to High**: Products sort ascending by price.
   - Select **Price: High to Low**: Products sort descending by price.
   - Select **Most Popular**: Products return to default popularity order.

---

## Test Suite 5: Sticky Header Pinning & Dropdown Behavior

### Objective
Ensure that both the Main Brand Header and Category Navigation Bar stay sticky at the top during scrolling across all pages.

### Test Steps
1. Navigate to the Homepage (`http://localhost:3000`).
2. Notice the initial view:
   - Top navy bar (`TopUtilityBar`): "Nationwide Delivery..."
   - Main Header (`MainHeader`): Logo, Search, Account, Cart
   - Categories Bar (`CategoriesNav`): "All Categories", "Home", "Audio", "Chargers"...
3. Slowly scroll down the page:
   - `TopUtilityBar` scrolls off the screen naturally.
   - When the top of `MainHeader` reaches the top of the browser window (`top: 0`), **it pins firmly in place**.
   - The white brand header and dark blue categories bar remain stuck together as a single unified sticky unit.
   - Content from the hero banner, flash deals, categories, and products scrolls smoothly underneath without overlapping or breaking z-index.
4. Click **All Categories**:
   - The category flyout menu opens downwards.
   - Click anywhere outside the dropdown menu on the screen (or press `Escape`):
   - The dropdown closes immediately.
5. Repeat scroll verification on `/category/chargers`, `/product/oraimo-freepods-4`, and `/cart`.

---

## Test Suite 6: Product Details Page & Breadcrumb Navigation

### Objective
Verify product image galleries, color selection, quantity controls, and breadcrumbs.

### Test Steps
1. Navigate to `http://localhost:3000/product/oraimo-freepods-4`.
2. **Breadcrumb**:
   - Verify breadcrumb path: `Home > Audio > Earphones > Oraimo FreePods 4`.
   - Click `Home` to verify navigation to `/`.
   - Click `Audio` to verify navigation to `/category/audio`.
3. **Color Picker**:
   - Click on Black, White, or Purple color swatches.
   - Verify active ring highlight moves to the selected color.
4. **Quantity Stepper**:
   - Default quantity is `1`.
   - Click `+` to increase to `2`, `3`.
   - Click `-` to decrease back down to `1`. (Cannot go below 1).
5. **Tabs**:
   - Click **Specifications** tab: Shows technical specifications table.
   - Click **Reviews** tab: Shows verified customer reviews.
   - Click **Description** tab: Returns to product highlights and in-depth description.

---

## Test Suite 7: Mobile Drawer & Responsive Breakpoints

### Objective
Verify layout adaptability and slide-in side navigation drawer on mobile viewports.

### Test Steps
1. In browser DevTools, toggle Device Toolbar (`Cmd + Shift + M` / `Ctrl + Shift + M`).
2. Select **iPhone 14 Pro** (393 × 852) or set viewport width to `375px`.
3. Verify that on mobile:
   - Hamburger icon appears in the header.
   - Search bar adjusts to full width.
   - Desktop category text bar is replaced with mobile-friendly scrollable chips.
4. Click the **Hamburger menu icon**:
   - Mobile navigation drawer slides in smoothly from the left.
   - Background is dimmed with a semi-transparent backdrop.
   - Click any category link (e.g., "Chargers & Adapters"): Drawer closes and page navigates.
   - Click the 'X' button or click the backdrop overlay: Drawer closes smoothly.

---

## 10. Console Testing Scripts & State Reset

You can copy and paste these snippets directly into your browser's Developer Console (`Cmd + Option + J` or `F12`) to quickly inspect or reset application state during testing:

### Quick State Inspector
```javascript
console.log('=== C-MOPOL FRONTEND STATE ===');
console.log('Local Cart Items:', JSON.parse(localStorage.getItem('c_mopol_cart') || '[]'));
console.log('Item Count:', (JSON.parse(localStorage.getItem('c_mopol_cart') || '[]')).reduce((s, i) => s + (i.quantity || 1), 0));
console.log('User Auth Token:', document.cookie.split('; ').find(row => row.startsWith('accessToken=')) ? 'Logged In' : 'Guest (Logged Out)');
```

### Complete State Reset (Fresh Guest Test)
```javascript
// Clears local cart and storage
localStorage.removeItem('c_mopol_cart');
// Clears session storage
sessionStorage.clear();
console.log('✅ Local storage cleared. Reloading page...');
window.location.reload();
```
