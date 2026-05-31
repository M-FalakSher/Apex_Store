/**
 * ================================================================
 * DB.JS — phoneez In-Memory Database
 * ================================================================
 * Acts as a lightweight SQL-like data layer entirely in the browser.
 * No backend required — all product data lives here as structured
 * objects, queryable via a small API (select, where, orderBy).
 *
 * In a real production setup, this would be replaced by:
 *   - A REST API backed by PostgreSQL / MySQL
 *   - Or a Supabase / Firebase real-time DB
 *
 * TABLE OF CONTENTS:
 *   1. SCHEMA DEFINITION (inline docs)
 *   2. PRODUCTS TABLE   (iPhone 13 → 17 Pro Max)
 *   3. COLORS TABLE     (color options per model)
 *   4. SPECS TABLE      (detailed tech specs)
 *   5. DATABASE API     (select, where, orderBy helpers)
 * ================================================================
 */

/* ----------------------------------------------------------------
   SQL SCHEMA REFERENCE (what this file emulates):

   CREATE TABLE products (
     id            INTEGER PRIMARY KEY,
     series        INTEGER,          -- 13 | 14 | 15 | 16 | 17
     name          TEXT NOT NULL,
     variant       TEXT,             -- "Pro Max" | "Pro" | "Plus" | null
     price         INTEGER,          -- USD starting price
     old_price     INTEGER,          -- for sale badges
     chip          TEXT,
     display       TEXT,
     camera        TEXT,
     battery       TEXT,
     storage       TEXT,             -- comma-sep options
     weight        TEXT,
     year          INTEGER,
     badge         TEXT,             -- "NEW" | "PRO" | "SALE" | null
     images        TEXT[],           -- array of 4 image URLs
     colors        TEXT[],           -- color hex codes
     color_names   TEXT[],
     in_stock      BOOLEAN
   );
---------------------------------------------------------------- */

// ================================================================
// 2. PRODUCTS TABLE — All iPhones from 13 to 17 Pro Max
//    Images use a proxy to Unsplash for clean product mockups.
//    4 images per product: front, angle, back, lifestyle
// ================================================================
const DB_PRODUCTS = [

    /* ──────────────────────────────────────────────────────────────
       iPHONE 17 SERIES  (2025)
    ────────────────────────────────────────────────────────────── */
    {
        id: 1001, series: 17, name: "iPhone 17 Pro Max", variant: "Pro Max",
        price: 1299, old_price: null, chip: "A19 Pro", display: "6.9\" Super Retina XDR",
        camera: "200MP Triple", battery: "5100 mAh", storage: "256GB, 512GB, 1TB",
        weight: "227g", year: 2025, badge: "NEW",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-9inch?wid=400&hei=400&fmt=p-jpg&.v=1724927627566",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-9inch_AV1?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=400&h=400&fit=crop&crop=center",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop"
        ],
        colors: ["#3A3A3A", "#E8DCC8", "#4A6741", "#8B9EA8"],
        color_names: ["Black Titanium", "Desert Titanium", "Green Titanium", "Blue Titanium"],
        in_stock: true
    },
    {
        id: 1002, series: 17, name: "iPhone 17 Pro", variant: "Pro",
        price: 1099, old_price: null, chip: "A19 Pro", display: "6.3\" Super Retina XDR",
        camera: "200MP Triple", battery: "4700 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "199g", year: 2025, badge: "NEW",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-3inch?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-3inch_AV2?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop"
        ],
        colors: ["#3A3A3A", "#E8DCC8", "#4A6741", "#8B9EA8"],
        color_names: ["Black Titanium", "Desert Titanium", "Green Titanium", "Blue Titanium"],
        in_stock: true
    },
    {
        id: 1003, series: 17, name: "iPhone 17 Plus", variant: "Plus",
        price: 899, old_price: null, chip: "A19", display: "6.9\" Super Retina XDR",
        camera: "48MP Dual", battery: "4900 mAh", storage: "128GB, 256GB, 512GB",
        weight: "220g", year: 2025, badge: "NEW",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-plus-finish-select-202409-pink?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-finish-select-202409-pink_AV1?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#B8D8E8", "#1A2A3A", "#E8E8E0"],
        color_names: ["Pink", "Sky Blue", "Midnight", "Starlight"],
        in_stock: true
    },
    {
        id: 1004, series: 17, name: "iPhone 17", variant: null,
        price: 799, old_price: null, chip: "A19", display: "6.1\" Super Retina XDR",
        camera: "48MP Dual", battery: "4400 mAh", storage: "128GB, 256GB, 512GB",
        weight: "188g", year: 2025, badge: "NEW",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-finish-select-202409-6-1inch?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-finish-select-202409-6-1inch_AV1?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#B8D8E8", "#1A2A3A", "#E8E8E0"],
        color_names: ["Pink", "Sky Blue", "Midnight", "Starlight"],
        in_stock: true
    },

    /* ──────────────────────────────────────────────────────────────
       iPHONE 16 SERIES  (2024)
    ────────────────────────────────────────────────────────────── */
    {
        id: 901, series: 16, name: "iPhone 16 Pro Max", variant: "Pro Max",
        price: 1199, old_price: null, chip: "A18 Pro", display: "6.9\" Super Retina XDR",
        camera: "48MP Triple", battery: "4685 mAh", storage: "256GB, 512GB, 1TB",
        weight: "228g", year: 2024, badge: "PRO",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-deserttitanium?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-blacktitanium?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop"
        ],
        colors: ["#3A3A3A", "#E8DCC8", "#4A6741", "#D4C5B2"],
        color_names: ["Black Titanium", "Desert Titanium", "Natural Titanium", "White Titanium"],
        in_stock: true
    },
    {
        id: 902, series: 16, name: "iPhone 16 Pro", variant: "Pro",
        price: 999, old_price: null, chip: "A18 Pro", display: "6.3\" Super Retina XDR",
        camera: "48MP Triple", battery: "3582 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "199g", year: 2024, badge: "PRO",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-3inch-deserttitanium?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-3inch-blacktitanium?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop"
        ],
        colors: ["#3A3A3A", "#E8DCC8", "#8B9DA8", "#D4C5B2"],
        color_names: ["Black Titanium", "Desert Titanium", "Blue Titanium", "White Titanium"],
        in_stock: true
    },
    {
        id: 903, series: 16, name: "iPhone 16 Plus", variant: "Plus",
        price: 899, old_price: null, chip: "A18", display: "6.7\" Super Retina XDR",
        camera: "48MP Dual", battery: "4674 mAh", storage: "128GB, 256GB, 512GB",
        weight: "223g", year: 2024, badge: null,
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-7inch-ultramarine?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-7inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop"
        ],
        colors: ["#3B4E8C", "#F2C4CE", "#1A2A3A", "#9BC4A0", "#E8E8E0"],
        color_names: ["Ultramarine", "Pink", "Black", "Teal", "White"],
        in_stock: true
    },
    {
        id: 904, series: 16, name: "iPhone 16", variant: null,
        price: 799, old_price: null, chip: "A18", display: "6.1\" Super Retina XDR",
        camera: "48MP Dual", battery: "3561 mAh", storage: "128GB, 256GB, 512GB",
        weight: "170g", year: 2024, badge: null,
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-1inch-ultramarine?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-1inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop"
        ],
        colors: ["#3B4E8C", "#F2C4CE", "#1A2A3A", "#9BC4A0", "#E8E8E0"],
        color_names: ["Ultramarine", "Pink", "Black", "Teal", "White"],
        in_stock: true
    },

    /* ──────────────────────────────────────────────────────────────
       iPHONE 15 SERIES  (2023)
    ────────────────────────────────────────────────────────────── */
    {
        id: 801, series: 15, name: "iPhone 15 Pro Max", variant: "Pro Max",
        price: 999, old_price: 1199, chip: "A17 Pro", display: "6.7\" Super Retina XDR",
        camera: "48MP Triple", battery: "4422 mAh", storage: "256GB, 512GB, 1TB",
        weight: "221g", year: 2023, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-blacktitanium?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop"
        ],
        colors: ["#8B9DA8", "#D4C5B2", "#3A3A3A", "#C8C0B4"],
        color_names: ["Blue Titanium", "Natural Titanium", "Black Titanium", "White Titanium"],
        in_stock: true
    },
    {
        id: 802, series: 15, name: "iPhone 15 Pro", variant: "Pro",
        price: 849, old_price: 999, chip: "A17 Pro", display: "6.1\" Super Retina XDR",
        camera: "48MP Triple", battery: "3274 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "187g", year: 2023, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-blacktitanium?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop"
        ],
        colors: ["#8B9DA8", "#D4C5B2", "#3A3A3A", "#C8C0B4"],
        color_names: ["Blue Titanium", "Natural Titanium", "Black Titanium", "White Titanium"],
        in_stock: true
    },
    {
        id: 803, series: 15, name: "iPhone 15 Plus", variant: "Plus",
        price: 749, old_price: 899, chip: "A16 Bionic", display: "6.7\" Super Retina XDR",
        camera: "48MP Dual", battery: "4383 mAh", storage: "128GB, 256GB, 512GB",
        weight: "201g", year: 2023, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-7inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-7inch-yellow?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#F5E6A3", "#1A2A3A", "#4A7C6F", "#E8E8E0"],
        color_names: ["Pink", "Yellow", "Black", "Green", "White"],
        in_stock: true
    },
    {
        id: 804, series: 15, name: "iPhone 15", variant: null,
        price: 649, old_price: 799, chip: "A16 Bionic", display: "6.1\" Super Retina XDR",
        camera: "48MP Dual", battery: "3349 mAh", storage: "128GB, 256GB, 512GB",
        weight: "171g", year: 2023, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-yellow?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#F5E6A3", "#1A2A3A", "#4A7C6F", "#E8E8E0"],
        color_names: ["Pink", "Yellow", "Black", "Green", "White"],
        in_stock: true
    },

    /* ──────────────────────────────────────────────────────────────
       iPHONE 14 SERIES  (2022)
    ────────────────────────────────────────────────────────────── */
    {
        id: 701, series: 14, name: "iPhone 14 Pro Max", variant: "Pro Max",
        price: 849, old_price: 1099, chip: "A16 Bionic", display: "6.7\" Super Retina XDR",
        camera: "48MP Triple", battery: "4323 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "240g", year: 2022, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-7inch-deeppurple?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-7inch-gold?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop"
        ],
        colors: ["#4A3660", "#FAE7CF", "#2C2C2E", "#E8E8DC"],
        color_names: ["Deep Purple", "Gold", "Space Black", "Silver"],
        in_stock: true
    },
    {
        id: 702, series: 14, name: "iPhone 14 Pro", variant: "Pro",
        price: 749, old_price: 999, chip: "A16 Bionic", display: "6.1\" Super Retina XDR",
        camera: "48MP Triple", battery: "3200 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "206g", year: 2022, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-1inch-deeppurple?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-1inch-gold?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop"
        ],
        colors: ["#4A3660", "#FAE7CF", "#2C2C2E", "#E8E8DC"],
        color_names: ["Deep Purple", "Gold", "Space Black", "Silver"],
        in_stock: true
    },
    {
        id: 703, series: 14, name: "iPhone 14 Plus", variant: "Plus",
        price: 649, old_price: 899, chip: "A15 Bionic", display: "6.7\" Super Retina XDR",
        camera: "12MP Dual", battery: "4325 mAh", storage: "128GB, 256GB, 512GB",
        weight: "203g", year: 2022, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-7inch-blue?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-7inch-purple?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop"
        ],
        colors: ["#2C4E7A", "#5C4A8A", "#F7D7B0", "#EF5B3A", "#E8E8DC"],
        color_names: ["Blue", "Purple", "Yellow", "(PRODUCT)RED", "Starlight"],
        in_stock: true
    },
    {
        id: 704, series: 14, name: "iPhone 14", variant: null,
        price: 549, old_price: 799, chip: "A15 Bionic", display: "6.1\" Super Retina XDR",
        camera: "12MP Dual", battery: "3279 mAh", storage: "128GB, 256GB, 512GB",
        weight: "172g", year: 2022, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-blue?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-purple?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop"
        ],
        colors: ["#2C4E7A", "#5C4A8A", "#F7D7B0", "#EF5B3A", "#E8E8DC"],
        color_names: ["Blue", "Purple", "Yellow", "(PRODUCT)RED", "Starlight"],
        in_stock: true
    },

    /* ──────────────────────────────────────────────────────────────
       iPHONE 13 SERIES  (2021)
    ────────────────────────────────────────────────────────────── */
    {
        id: 601, series: 13, name: "iPhone 13 Pro Max", variant: "Pro Max",
        price: 699, old_price: 1099, chip: "A15 Bionic", display: "6.7\" Super Retina XDR",
        camera: "12MP Triple", battery: "4352 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "238g", year: 2021, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-7inch-sierrablue?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-7inch-gold?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop"
        ],
        colors: ["#6B8FA8", "#FAE7CF", "#1C1C1E", "#C4C4BE", "#4A7C6F"],
        color_names: ["Sierra Blue", "Gold", "Graphite", "Silver", "Alpine Green"],
        in_stock: true
    },
    {
        id: 602, series: 13, name: "iPhone 13 Pro", variant: "Pro",
        price: 599, old_price: 999, chip: "A15 Bionic", display: "6.1\" Super Retina XDR",
        camera: "12MP Triple", battery: "3095 mAh", storage: "128GB, 256GB, 512GB, 1TB",
        weight: "204g", year: 2021, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-1inch-sierrablue?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-1inch-gold?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop"
        ],
        colors: ["#6B8FA8", "#FAE7CF", "#1C1C1E", "#C4C4BE", "#4A7C6F"],
        color_names: ["Sierra Blue", "Gold", "Graphite", "Silver", "Alpine Green"],
        in_stock: true
    },
    {
        id: 603, series: 13, name: "iPhone 13 mini", variant: "mini",
        price: 449, old_price: 699, chip: "A15 Bionic", display: "5.4\" Super Retina XDR",
        camera: "12MP Dual", battery: "2438 mAh", storage: "128GB, 256GB, 512GB",
        weight: "141g", year: 2021, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-5-4inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-5-4inch-blue?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#2E5A8A", "#1C1C1E", "#EF5B3A", "#E8E8DC", "#4A7C6F"],
        color_names: ["Pink", "Blue", "Midnight", "(PRODUCT)RED", "Starlight", "Green"],
        in_stock: true
    },
    {
        id: 604, series: 13, name: "iPhone 13", variant: null,
        price: 499, old_price: 799, chip: "A15 Bionic", display: "6.1\" Super Retina XDR",
        camera: "12MP Dual", battery: "3227 mAh", storage: "128GB, 256GB, 512GB",
        weight: "174g", year: 2021, badge: "SALE",
        images: [
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-6-1inch-pink?wid=400&hei=400&fmt=p-jpg",
            "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-6-1inch-blue?wid=400&hei=400&fmt=p-jpg",
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop"
        ],
        colors: ["#F2C4CE", "#2E5A8A", "#1C1C1E", "#EF5B3A", "#E8E8DC", "#4A7C6F"],
        color_names: ["Pink", "Blue", "Midnight", "(PRODUCT)RED", "Starlight", "Green"],
        in_stock: true
    }
];

// ================================================================
// 5. DATABASE API — Chainable query helper (like a mini ORM)
//    Usage: DB.select().where('series', 17).orderBy('price').get()
// ================================================================
const DB = {

    /**
     * Begin a query — returns all products by default.
     * @returns {Object} Query builder instance
     */
    select() {
        return new QueryBuilder([...DB_PRODUCTS]);
    },

    /**
     * Find a single product by ID.
     * @param {number} id
     * @returns {Object|null}
     */
    findById(id) {
        return DB_PRODUCTS.find(p => p.id === id) || null;
    },

    /**
     * Get all unique series numbers (e.g. [13, 14, 15, 16, 17])
     * @returns {number[]}
     */
    getSeries() {
        return [...new Set(DB_PRODUCTS.map(p => p.series))].sort((a, b) => b - a);
    },

    /**
     * Count total products in the table.
     * @returns {number}
     */
    count() {
        return DB_PRODUCTS.length;
    }
};

/**
 * QueryBuilder — fluent interface for filtering + sorting.
 * Mimics a basic SQL SELECT ... WHERE ... ORDER BY ... LIMIT
 */
class QueryBuilder {
    /**
     * @param {Array} data - initial dataset to query over
     */
    constructor(data) {
        this._data = data;
    }

    /**
     * WHERE clause — filter by field equality or callback.
     * @param {string|Function} fieldOrFn - field name OR filter function
     * @param {*} [value] - value to match (if field name given)
     * @returns {QueryBuilder}
     */
    where(fieldOrFn, value) {
        if (typeof fieldOrFn === 'function') {
            this._data = this._data.filter(fieldOrFn);
        } else {
            this._data = this._data.filter(item => item[fieldOrFn] === value);
        }
        return this;
    }

    /**
     * SEARCH — case-insensitive name/chip/display match.
     * @param {string} term
     * @returns {QueryBuilder}
     */
    search(term) {
        if (!term || term.trim() === '') return this;
        const q = term.toLowerCase();
        this._data = this._data.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.chip.toLowerCase().includes(q) ||
            p.display.toLowerCase().includes(q) ||
            String(p.series).includes(q)
        );
        return this;
    }

    /**
     * ORDER BY — sort results.
     * @param {'newest'|'price-asc'|'price-desc'|'name'} mode
     * @returns {QueryBuilder}
     */
    orderBy(mode) {
        switch (mode) {
            case 'price-asc':
                this._data.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                this._data.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                this._data.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'newest':
            default:
                this._data.sort((a, b) => b.year - a.year || b.id - a.id);
                break;
        }
        return this;
    }

    /**
     * LIMIT — cap result count.
     * @param {number} n
     * @returns {QueryBuilder}
     */
    limit(n) {
        this._data = this._data.slice(0, n);
        return this;
    }

    /**
     * Execute the query and return the results array.
     * @returns {Array}
     */
    get() {
        return this._data;
    }

    /**
     * Count results after filters applied.
     * @returns {number}
     */
    count() {
        return this._data.length;
    }
}

// Make DB globally available — catalog.js, compare.js all use it
window.PhoneezDB = DB;