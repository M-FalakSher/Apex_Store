/**
 * ================================================================
 * PhoneezStore.jsx — Full iPhone Store in React
 * ================================================================
 * A complete, production-grade single-file React application.
 *
 * Architecture:
 *   - All data lives in a DB layer (array + query helpers)
 *   - Global state via React Context (cart, compare, filter)
 *   - Components are co-located in this single file for portability
 *   - CSS-in-JS via a <style> tag injected once on mount
 *   - No external dependencies beyond React + Lucide icons
 *
 * Component Tree:
 *   <PhoneezStore>                  ← Root / Provider
 *     <StyleInjector />             ← Injects all CSS once
 *     <Navbar />                    ← Fixed top nav
 *     <Hero />                      ← Full-screen banner
 *     <StatsStrip />                ← Trust metrics row
 *     <FilterBar />                 ← Series pills + sort
 *     <CatalogGrid />               ← Product cards grid
 *       <ProductCard />             ← Individual card w/ gallery
 *     <CompareSection />            ← 3-slot compare + table
 *     <AboutSection />              ← Brand values
 *     <Footer />                    ← Links + newsletter
 *     <CartDrawer />                ← Slide-in cart
 *     <QuickViewModal />            ← Product modal
 *     <Toast />                     ← Notification system
 *     <Overlay />                   ← Dark backdrop
 * ================================================================
 */

import { useState, useEffect, useRef, useCallback, useContext, createContext, useMemo } from "react";

/* ================================================================
   1. DATABASE — All product data + query helpers
   In production: replace with fetch('/api/products')
================================================================ */

const PRODUCTS = [
  /* ── iPhone 17 Series (2025) ── */
  {
    id: 1001, series: 17, name: "iPhone 17 Pro Max", variant: "Pro Max",
    price: 1299, oldPrice: null, chip: "A19 Pro", display: '6.9" Super Retina XDR',
    camera: "200MP Triple", battery: "5100 mAh", storage: "256GB, 512GB, 1TB",
    weight: "227g", year: 2025, badge: "NEW",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-9inch?wid=400&hei=400&fmt=p-jpg&.v=1724927627566",
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#3A3A3A","#E8DCC8","#4A6741","#8B9EA8"],
    colorNames: ["Black Titanium","Desert Titanium","Green Titanium","Blue Titanium"],
    inStock: true,
  },
  {
    id: 1002, series: 17, name: "iPhone 17 Pro", variant: "Pro",
    price: 1099, oldPrice: null, chip: "A19 Pro", display: '6.3" Super Retina XDR',
    camera: "200MP Triple", battery: "4700 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "199g", year: 2025, badge: "NEW",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-3inch?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#3A3A3A","#E8DCC8","#4A6741","#8B9EA8"],
    colorNames: ["Black Titanium","Desert Titanium","Green Titanium","Blue Titanium"],
    inStock: true,
  },
  {
    id: 1003, series: 17, name: "iPhone 17 Plus", variant: "Plus",
    price: 899, oldPrice: null, chip: "A19", display: '6.9" Super Retina XDR',
    camera: "48MP Dual", battery: "4900 mAh", storage: "128GB, 256GB, 512GB",
    weight: "220g", year: 2025, badge: "NEW",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-plus-finish-select-202409-pink?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#B8D8E8","#1A2A3A","#E8E8E0"],
    colorNames: ["Pink","Sky Blue","Midnight","Starlight"],
    inStock: true,
  },
  {
    id: 1004, series: 17, name: "iPhone 17", variant: null,
    price: 799, oldPrice: null, chip: "A19", display: '6.1" Super Retina XDR',
    camera: "48MP Dual", battery: "4400 mAh", storage: "128GB, 256GB, 512GB",
    weight: "188g", year: 2025, badge: "NEW",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-finish-select-202409-6-1inch?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#B8D8E8","#1A2A3A","#E8E8E0"],
    colorNames: ["Pink","Sky Blue","Midnight","Starlight"],
    inStock: true,
  },
  /* ── iPhone 16 Series (2024) ── */
  {
    id: 901, series: 16, name: "iPhone 16 Pro Max", variant: "Pro Max",
    price: 1199, oldPrice: null, chip: "A18 Pro", display: '6.9" Super Retina XDR',
    camera: "48MP Triple", battery: "4685 mAh", storage: "256GB, 512GB, 1TB",
    weight: "228g", year: 2024, badge: "PRO",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-deserttitanium?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#3A3A3A","#E8DCC8","#4A6741","#D4C5B2"],
    colorNames: ["Black Titanium","Desert Titanium","Natural Titanium","White Titanium"],
    inStock: true,
  },
  {
    id: 902, series: 16, name: "iPhone 16 Pro", variant: "Pro",
    price: 999, oldPrice: null, chip: "A18 Pro", display: '6.3" Super Retina XDR',
    camera: "48MP Triple", battery: "3582 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "199g", year: 2024, badge: "PRO",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-3inch-deserttitanium?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#3A3A3A","#E8DCC8","#8B9DA8","#D4C5B2"],
    colorNames: ["Black Titanium","Desert Titanium","Blue Titanium","White Titanium"],
    inStock: true,
  },
  {
    id: 903, series: 16, name: "iPhone 16 Plus", variant: "Plus",
    price: 899, oldPrice: null, chip: "A18", display: '6.7" Super Retina XDR',
    camera: "48MP Dual", battery: "4674 mAh", storage: "128GB, 256GB, 512GB",
    weight: "223g", year: 2024, badge: null,
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-7inch-ultramarine?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
    ],
    colors: ["#3B4E8C","#F2C4CE","#1A2A3A","#9BC4A0","#E8E8E0"],
    colorNames: ["Ultramarine","Pink","Black","Teal","White"],
    inStock: true,
  },
  {
    id: 904, series: 16, name: "iPhone 16", variant: null,
    price: 799, oldPrice: null, chip: "A18", display: '6.1" Super Retina XDR',
    camera: "48MP Dual", battery: "3561 mAh", storage: "128GB, 256GB, 512GB",
    weight: "170g", year: 2024, badge: null,
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-1inch-ultramarine?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#3B4E8C","#F2C4CE","#1A2A3A","#9BC4A0","#E8E8E0"],
    colorNames: ["Ultramarine","Pink","Black","Teal","White"],
    inStock: true,
  },
  /* ── iPhone 15 Series (2023) ── */
  {
    id: 801, series: 15, name: "iPhone 15 Pro Max", variant: "Pro Max",
    price: 999, oldPrice: 1199, chip: "A17 Pro", display: '6.7" Super Retina XDR',
    camera: "48MP Triple", battery: "4422 mAh", storage: "256GB, 512GB, 1TB",
    weight: "221g", year: 2023, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#8B9DA8","#D4C5B2","#3A3A3A","#C8C0B4"],
    colorNames: ["Blue Titanium","Natural Titanium","Black Titanium","White Titanium"],
    inStock: true,
  },
  {
    id: 802, series: 15, name: "iPhone 15 Pro", variant: "Pro",
    price: 849, oldPrice: 999, chip: "A17 Pro", display: '6.1" Super Retina XDR',
    camera: "48MP Triple", battery: "3274 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "187g", year: 2023, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#8B9DA8","#D4C5B2","#3A3A3A","#C8C0B4"],
    colorNames: ["Blue Titanium","Natural Titanium","Black Titanium","White Titanium"],
    inStock: true,
  },
  {
    id: 803, series: 15, name: "iPhone 15 Plus", variant: "Plus",
    price: 749, oldPrice: 899, chip: "A16 Bionic", display: '6.7" Super Retina XDR',
    camera: "48MP Dual", battery: "4383 mAh", storage: "128GB, 256GB, 512GB",
    weight: "201g", year: 2023, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-7inch-pink?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#F5E6A3","#1A2A3A","#4A7C6F","#E8E8E0"],
    colorNames: ["Pink","Yellow","Black","Green","White"],
    inStock: true,
  },
  {
    id: 804, series: 15, name: "iPhone 15", variant: null,
    price: 649, oldPrice: 799, chip: "A16 Bionic", display: '6.1" Super Retina XDR',
    camera: "48MP Dual", battery: "3349 mAh", storage: "128GB, 256GB, 512GB",
    weight: "171g", year: 2023, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-pink?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#F5E6A3","#1A2A3A","#4A7C6F","#E8E8E0"],
    colorNames: ["Pink","Yellow","Black","Green","White"],
    inStock: true,
  },
  /* ── iPhone 14 Series (2022) ── */
  {
    id: 701, series: 14, name: "iPhone 14 Pro Max", variant: "Pro Max",
    price: 849, oldPrice: 1099, chip: "A16 Bionic", display: '6.7" Super Retina XDR',
    camera: "48MP Triple", battery: "4323 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "240g", year: 2022, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-7inch-deeppurple?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#4A3660","#FAE7CF","#2C2C2E","#E8E8DC"],
    colorNames: ["Deep Purple","Gold","Space Black","Silver"],
    inStock: true,
  },
  {
    id: 702, series: 14, name: "iPhone 14 Pro", variant: "Pro",
    price: 749, oldPrice: 999, chip: "A16 Bionic", display: '6.1" Super Retina XDR',
    camera: "48MP Triple", battery: "3200 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "206g", year: 2022, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-1inch-deeppurple?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
    ],
    colors: ["#4A3660","#FAE7CF","#2C2C2E","#E8E8DC"],
    colorNames: ["Deep Purple","Gold","Space Black","Silver"],
    inStock: true,
  },
  {
    id: 703, series: 14, name: "iPhone 14 Plus", variant: "Plus",
    price: 649, oldPrice: 899, chip: "A15 Bionic", display: '6.7" Super Retina XDR',
    camera: "12MP Dual", battery: "4325 mAh", storage: "128GB, 256GB, 512GB",
    weight: "203g", year: 2022, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-7inch-blue?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#2C4E7A","#5C4A8A","#F7D7B0","#EF5B3A","#E8E8DC"],
    colorNames: ["Blue","Purple","Yellow","(PRODUCT)RED","Starlight"],
    inStock: true,
  },
  {
    id: 704, series: 14, name: "iPhone 14", variant: null,
    price: 549, oldPrice: 799, chip: "A15 Bionic", display: '6.1" Super Retina XDR',
    camera: "12MP Dual", battery: "3279 mAh", storage: "128GB, 256GB, 512GB",
    weight: "172g", year: 2022, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-blue?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    ],
    colors: ["#2C4E7A","#5C4A8A","#F7D7B0","#EF5B3A","#E8E8DC"],
    colorNames: ["Blue","Purple","Yellow","(PRODUCT)RED","Starlight"],
    inStock: true,
  },
  /* ── iPhone 13 Series (2021) ── */
  {
    id: 601, series: 13, name: "iPhone 13 Pro Max", variant: "Pro Max",
    price: 699, oldPrice: 1099, chip: "A15 Bionic", display: '6.7" Super Retina XDR',
    camera: "12MP Triple", battery: "4352 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "238g", year: 2021, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-7inch-sierrablue?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#6B8FA8","#FAE7CF","#1C1C1E","#C4C4BE","#4A7C6F"],
    colorNames: ["Sierra Blue","Gold","Graphite","Silver","Alpine Green"],
    inStock: true,
  },
  {
    id: 602, series: 13, name: "iPhone 13 Pro", variant: "Pro",
    price: 599, oldPrice: 999, chip: "A15 Bionic", display: '6.1" Super Retina XDR',
    camera: "12MP Triple", battery: "3095 mAh", storage: "128GB, 256GB, 512GB, 1TB",
    weight: "204g", year: 2021, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-1inch-sierrablue?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop",
    ],
    colors: ["#6B8FA8","#FAE7CF","#1C1C1E","#C4C4BE","#4A7C6F"],
    colorNames: ["Sierra Blue","Gold","Graphite","Silver","Alpine Green"],
    inStock: true,
  },
  {
    id: 603, series: 13, name: "iPhone 13 mini", variant: "mini",
    price: 449, oldPrice: 699, chip: "A15 Bionic", display: '5.4" Super Retina XDR',
    camera: "12MP Dual", battery: "2438 mAh", storage: "128GB, 256GB, 512GB",
    weight: "141g", year: 2021, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-5-4inch-pink?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#2E5A8A","#1C1C1E","#EF5B3A","#E8E8DC","#4A7C6F"],
    colorNames: ["Pink","Blue","Midnight","(PRODUCT)RED","Starlight","Green"],
    inStock: true,
  },
  {
    id: 604, series: 13, name: "iPhone 13", variant: null,
    price: 499, oldPrice: 799, chip: "A15 Bionic", display: '6.1" Super Retina XDR',
    camera: "12MP Dual", battery: "3227 mAh", storage: "128GB, 256GB, 512GB",
    weight: "174g", year: 2021, badge: "SALE",
    images: [
      "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-6-1inch-pink?wid=400&hei=400&fmt=p-jpg",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop",
    ],
    colors: ["#F2C4CE","#2E5A8A","#1C1C1E","#EF5B3A","#E8E8DC","#4A7C6F"],
    colorNames: ["Pink","Blue","Midnight","(PRODUCT)RED","Starlight","Green"],
    inStock: true,
  },
];

/* ── DB Query Helpers ── */
function queryProducts({ filter = "all", search = "", sort = "newest" }) {
  let result = [...PRODUCTS];
  if (filter !== "all") result = result.filter(p => p.series === parseInt(filter));
  if (search.trim()) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.chip.toLowerCase().includes(q) ||
      String(p.series).includes(q)
    );
  }
  switch (sort) {
    case "price-asc":  result.sort((a, b) => a.price - b.price); break;
    case "price-desc": result.sort((a, b) => b.price - a.price); break;
    case "name":       result.sort((a, b) => a.name.localeCompare(b.name)); break;
    default:           result.sort((a, b) => b.year - a.year || b.id - a.id);
  }
  return result;
}

function findById(id) { return PRODUCTS.find(p => p.id === id) || null; }

/* ================================================================
   2. GLOBAL STATE — React Context
   Shared state: cart, compare, toast, quickView, ui flags
================================================================ */
const StoreContext = createContext(null);

function StoreProvider({ children }) {
  /* ── Cart state ── */
  const [cartItems, setCartItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("phoneez_cart") || "[]"); }
    catch { return []; }
  });

  /* ── Compare state (up to 3) ── */
  const [compareIds, setCompareIds] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem("phoneez_compare") || "[]"); }
    catch { return []; }
  });

  /* ── Filter / Sort / Search ── */
  const [filter, setFilter] = useState("all");
  const [sort,   setSort]   = useState("newest");
  const [search, setSearch] = useState("");

  /* ── UI state ── */
  const [cartOpen,     setCartOpen]     = useState(false);
  const [mobileNavOpen,setMobileNavOpen]= useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [quickViewId,  setQuickViewId]  = useState(null);
  const [toast,        setToast]        = useState(null); // { msg, type }
  const toastTimer = useRef(null);

  /* ── Persist cart → localStorage ── */
  useEffect(() => {
    localStorage.setItem("phoneez_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  /* ── Persist compare → sessionStorage ── */
  useEffect(() => {
    sessionStorage.setItem("phoneez_compare", JSON.stringify(compareIds));
  }, [compareIds]);

  /* ── Toast helper ── */
  const showToast = useCallback((msg, type = "") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  /* ── Cart actions ── */
  const addToCart = useCallback((productId, colorName) => {
    const p = findById(productId);
    if (!p) return;
    const key = `${productId}-${colorName || p.colorNames[0]}`;
    setCartItems(prev => {
      const existing = prev.find(i => i.key === key);
      if (existing) {
        if (existing.qty >= 5) { showToast("Max 5 units per item", "error"); return prev; }
        return prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { key, id: productId, name: p.name, price: p.price,
        image: p.images[0], color: colorName || p.colorNames[0], series: p.series, qty: 1 }];
    });
    setCartOpen(true);
    showToast(`${p.name} added to cart! 🛍️`, "success");
  }, [showToast]);

  const removeFromCart = useCallback((key) => {
    setCartItems(prev => prev.filter(i => i.key !== key));
  }, []);

  const changeQty = useCallback((key, delta) => {
    setCartItems(prev => prev.flatMap(i => {
      if (i.key !== key) return [i];
      const next = i.qty + delta;
      return next <= 0 ? [] : [{ ...i, qty: Math.min(next, 5) }];
    }));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const cartTotal = useMemo(() => cartItems.reduce((s, i) => s + i.price * i.qty, 0), [cartItems]);
  const cartQty   = useMemo(() => cartItems.reduce((s, i) => s + i.qty, 0), [cartItems]);

  /* ── Compare actions ── */
  const toggleCompare = useCallback((id) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 3) { showToast("Max 3 phones in compare", "error"); return prev; }
      if (prev.length === 0) showToast("Add one more phone to compare!", "");
      return [...prev, id];
    });
  }, [showToast]);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  /* ── Products query (memoised) ── */
  const products = useMemo(() => queryProducts({ filter, search, sort }), [filter, search, sort]);

  const value = {
    // Data
    products, cartItems, cartTotal, cartQty, compareIds,
    // Filter
    filter, setFilter, sort, setSort, search, setSearch,
    // Cart
    addToCart, removeFromCart, changeQty, clearCart,
    // Compare
    toggleCompare, clearCompare,
    // UI
    cartOpen, setCartOpen,
    mobileNavOpen, setMobileNavOpen,
    searchOpen, setSearchOpen,
    quickViewId, setQuickViewId,
    toast, showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

const useStore = () => useContext(StoreContext);

/* ================================================================
   3. CSS INJECTION
   All styles in one string — injected via useEffect once.
   Using CSS custom properties for the full phoneez brand palette.
================================================================ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,800;6..12,900&display=swap');

  :root {
    --navy:#1A2A3A; --mint:#B8E1D2; --mint-light:#E6F5F0;
    --orange:#FF7A45; --orange-d:#e8612e; --green:#00C48C;
    --off-white:#F5F5F0; --warm-gray:#E8E8E3;
    --text-dark:#1A2A3A; --text-mid:#4A5568; --text-light:#8896A8; --white:#fff;
    --r-sm:8px; --r-md:14px; --r-lg:20px; --r-xl:28px; --r-full:9999px;
    --sh-sm:0 2px 8px rgba(26,42,58,.08); --sh-md:0 8px 24px rgba(26,42,58,.12);
    --sh-lg:0 16px 48px rgba(26,42,58,.16); --sh-card:0 4px 20px rgba(26,42,58,.10);
    --t-fast:150ms ease; --t-slow:400ms cubic-bezier(.16,1,.3,1);
    --nav-h:64px;
    --font-d:'Sora',system-ui,sans-serif;
    --font-a:'Nunito Sans',system-ui,sans-serif;
    --font-b:system-ui,-apple-system,'SF Pro Text',sans-serif;
  }
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth;scroll-padding-top:calc(var(--nav-h) + 16px);-webkit-text-size-adjust:100%}
  body{font-family:var(--font-b);color:var(--text-dark);background:var(--off-white);overflow-x:hidden}
  img{display:block;max-width:100%;height:auto}
  a{color:inherit;text-decoration:none}
  ul{list-style:none}
  button{cursor:pointer;border:none;background:none;font:inherit}
  input,select{font:inherit}

  /* Layout */
  .pz-container{width:100%;max-width:1280px;margin:0 auto;padding:0 1.25rem}
  @media(min-width:768px){.pz-container{padding:0 2rem}}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}

  /* Navbar */
  .pz-nav{position:fixed;top:0;left:0;right:0;z-index:1000;height:var(--nav-h);
    background:rgba(26,42,58,.85);backdrop-filter:blur(16px) saturate(180%);
    border-bottom:1px solid rgba(255,255,255,.08);transition:background .25s,box-shadow .25s}
  .pz-nav.scrolled{background:var(--navy);box-shadow:var(--sh-md)}
  .pz-nav-inner{display:flex;align-items:center;justify-content:space-between;
    height:100%;padding:0 1.5rem;max-width:1280px;margin:0 auto}
  .pz-logo{font-family:var(--font-d);font-size:1.5rem;font-weight:800;
    color:#fff;letter-spacing:-.02em;display:flex;align-items:center;gap:2px}
  .pz-logo-ez{color:var(--orange)}
  .pz-logo-bolt{font-size:1rem;margin-left:2px}
  .pz-nav-links{display:none;gap:2rem;list-style:none}
  @media(min-width:768px){.pz-nav-links{display:flex;align-items:center}}
  .pz-nav-links a{color:rgba(255,255,255,.7);font-size:.9rem;font-weight:600;
    letter-spacing:.02em;position:relative;transition:color var(--t-fast)}
  .pz-nav-links a::after{content:'';position:absolute;bottom:-4px;left:0;width:0;height:2px;
    background:var(--orange);border-radius:var(--r-full);transition:width .25s}
  .pz-nav-links a:hover{color:#fff}
  .pz-nav-links a:hover::after{width:100%}
  .pz-nav-actions{display:flex;align-items:center;gap:.75rem}
  .pz-icon-btn{width:40px;height:40px;display:flex;align-items:center;justify-content:center;
    border-radius:var(--r-full);color:rgba(255,255,255,.8);transition:background var(--t-fast),color var(--t-fast)}
  .pz-icon-btn:hover{background:rgba(255,255,255,.12);color:#fff}
  .pz-cart-btn{position:relative}
  .pz-cart-badge{position:absolute;top:4px;right:4px;min-width:16px;height:16px;padding:0 4px;
    background:var(--orange);color:#fff;font-size:.65rem;font-weight:800;
    border-radius:var(--r-full);display:flex;align-items:center;justify-content:center;line-height:1}
  .pz-hamburger{display:flex;flex-direction:column;gap:5px;padding:.5rem}
  .pz-hamburger span{display:block;width:22px;height:2px;background:rgba(255,255,255,.8);
    border-radius:var(--r-full);transition:transform .25s,opacity .25s}
  .pz-hamburger.open span:nth-child(1){transform:translateY(7px) rotate(45deg)}
  .pz-hamburger.open span:nth-child(2){opacity:0}
  .pz-hamburger.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
  @media(min-width:768px){.pz-hamburger{display:none}}
  .pz-search-bar{padding:.75rem 1.5rem;display:flex;gap:.75rem;background:var(--navy);
    border-top:1px solid rgba(255,255,255,.08);animation:slideDown .2s ease}
  .pz-search-bar input{flex:1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);
    border-radius:var(--r-full);padding:.75rem 1.25rem;color:#fff;font-size:.95rem;outline:none;transition:border-color var(--t-fast)}
  .pz-search-bar input::placeholder{color:rgba(255,255,255,.4)}
  .pz-search-bar input:focus{border-color:var(--orange)}
  .pz-mobile-nav{position:fixed;top:0;right:0;width:min(300px,85vw);height:100%;
    background:var(--navy);z-index:1100;padding:4rem 2rem;
    transform:translateX(100%);transition:transform var(--t-slow);box-shadow:var(--sh-lg)}
  .pz-mobile-nav.open{transform:translateX(0)}
  .pz-mobile-nav ul{display:flex;flex-direction:column;gap:1.5rem}
  .pz-mobile-nav a{font-family:var(--font-d);font-size:1.5rem;font-weight:700;
    color:rgba(255,255,255,.75);transition:color var(--t-fast)}
  .pz-mobile-nav a:hover{color:var(--orange)}
  .pz-mob-close{position:absolute;top:1.25rem;right:1.25rem;color:rgba(255,255,255,.6);font-size:1.3rem;padding:.5rem}

  /* Hero */
  .pz-hero{position:relative;min-height:100vh;display:flex;align-items:center;
    justify-content:center;background:var(--navy);overflow:hidden;padding-top:var(--nav-h)}
  .pz-hero-bg{position:absolute;inset:0;pointer-events:none}
  .pz-blob{position:absolute;border-radius:50%;filter:blur(80px);opacity:.35}
  .pz-blob-1{width:600px;height:600px;top:-150px;left:-100px;
    background:radial-gradient(circle,#2D4A6A,transparent 70%);animation:floatBlob1 12s ease-in-out infinite}
  .pz-blob-2{width:500px;height:500px;bottom:-100px;right:-80px;
    background:radial-gradient(circle,rgba(0,196,140,.5),transparent 70%);animation:floatBlob2 14s ease-in-out infinite}
  .pz-blob-3{width:350px;height:350px;top:50%;left:50%;transform:translate(-50%,-50%);
    background:radial-gradient(circle,rgba(255,122,69,.2),transparent 70%);animation:floatBlob3 10s ease-in-out infinite}
  .pz-grid-overlay{position:absolute;inset:0;
    background-image:radial-gradient(rgba(255,255,255,.04) 1px,transparent 1px);background-size:28px 28px}
  .pz-hero-content{position:relative;z-index:2;text-align:center;padding:2rem 1.25rem;max-width:800px}
  .pz-hero-eyebrow{font-family:var(--font-a);font-size:.78rem;font-weight:800;letter-spacing:.15em;
    text-transform:uppercase;color:var(--mint);margin-bottom:1rem;animation:fadeInUp .6s ease both}
  .pz-hero-title{font-family:var(--font-d);font-size:clamp(2.4rem,7vw,5.5rem);font-weight:800;
    line-height:1.08;color:#fff;margin-bottom:1.25rem}
  .pz-hero-title .line{display:block}
  .pz-hero-title .line:nth-child(1){animation:fadeInUp .6s .1s ease both}
  .pz-hero-title .line:nth-child(2){animation:fadeInUp .6s .2s ease both}
  .pz-hero-title .line:nth-child(3){animation:fadeInUp .6s .3s ease both}
  .pz-hero-title .accent{color:var(--orange)}
  .pz-hero-sub{font-size:clamp(1rem,2vw,1.2rem);color:rgba(255,255,255,.65);
    margin-bottom:2rem;animation:fadeInUp .6s .4s ease both}
  .pz-hero-ctas{display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;
    animation:fadeInUp .6s .5s ease both}
  .pz-phone-mock{margin:3rem auto 0;width:160px;animation:floatPhone 6s ease-in-out infinite,fadeInUp .8s .6s ease both}
  .pz-phone-shell{width:160px;height:290px;
    background:linear-gradient(145deg,#2A3F52,#1A2A3A);border-radius:32px;
    border:2px solid rgba(255,255,255,.12);
    box-shadow:0 0 0 4px rgba(255,255,255,.04),0 32px 64px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);
    overflow:hidden;display:flex;flex-direction:column}
  .pz-phone-notch{height:28px;background:#111;display:flex;align-items:center;justify-content:center}
  .pz-phone-cam{width:12px;height:12px;background:#2A2A2A;border-radius:50%;border:2px solid #1A1A1A}
  .pz-phone-screen{flex:1;background:linear-gradient(160deg,#0D1B2A,#1A3045);
    display:flex;align-items:center;justify-content:center}
  .pz-phone-ui{text-align:center;padding:1rem}
  .pz-screen-time{display:block;font-family:var(--font-d);font-size:1.8rem;font-weight:700;color:#fff;margin-bottom:1rem}
  .pz-screen-model{display:block;font-family:var(--font-a);font-size:.6rem;font-weight:800;
    letter-spacing:.1em;text-transform:uppercase;color:var(--mint);margin-bottom:.5rem}
  .pz-screen-price{display:block;font-size:.7rem;color:var(--orange);font-weight:700}
  .pz-scroll-hint{position:absolute;bottom:2rem;left:50%;transform:translateX(-50%);
    display:flex;flex-direction:column;align-items:center;gap:.5rem;
    color:rgba(255,255,255,.4);font-size:.72rem;font-family:var(--font-a);
    letter-spacing:.08em;text-transform:uppercase;animation:fadeIn 1s 1s ease both}
  .pz-scroll-mouse{width:22px;height:34px;border:2px solid rgba(255,255,255,.25);
    border-radius:var(--r-full);display:flex;justify-content:center;padding-top:5px}
  .pz-scroll-wheel{width:3px;height:7px;background:rgba(255,255,255,.4);
    border-radius:var(--r-full);animation:scrollWheel 2s ease-in-out infinite}
  @media(max-width:480px){.pz-phone-mock{display:none}.pz-hero-ctas{flex-direction:column;align-items:center}}

  /* Stats */
  .pz-stats{background:var(--mint-light);border-top:1px solid var(--warm-gray);
    border-bottom:1px solid var(--warm-gray);padding:1rem 1.25rem}
  .pz-stats-inner{display:flex;align-items:center;justify-content:center;
    flex-wrap:wrap;gap:1.25rem 2rem;max-width:1280px;margin:0 auto}
  .pz-stat{display:flex;flex-direction:column;align-items:center;line-height:1.2}
  .pz-stat strong{font-family:var(--font-d);font-size:1rem;font-weight:800;color:var(--navy)}
  .pz-stat span{font-family:var(--font-a);font-size:.72rem;font-weight:600;
    color:var(--text-mid);text-transform:uppercase;letter-spacing:.06em}
  .pz-stat-div{color:var(--mint);font-size:1.2rem;display:none}
  @media(min-width:640px){.pz-stat-div{display:block}}

  /* Filter bar */
  .pz-filter-section{background:#fff;border-bottom:1px solid var(--warm-gray);
    padding:1.5rem 0;position:sticky;top:var(--nav-h);z-index:100;
    box-shadow:0 2px 12px rgba(0,0,0,.05)}
  .pz-cat-header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:1rem}
  .pz-section-title{font-family:var(--font-d);font-size:clamp(1.75rem,4vw,2.5rem);
    font-weight:700;line-height:1.15;color:var(--navy)}
  .pz-product-count{font-family:var(--font-a);font-size:.82rem;font-weight:600;color:var(--text-light)}
  .pz-filter-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;justify-content:space-between}
  .pz-filter-pills{display:flex;flex-wrap:wrap;gap:.5rem}
  .pz-pill{font-family:var(--font-a);font-size:.82rem;font-weight:700;padding:6px 16px;
    border-radius:var(--r-full);border:1.5px solid var(--warm-gray);color:var(--text-mid);
    background:#fff;transition:all var(--t-fast);white-space:nowrap}
  .pz-pill:hover{border-color:var(--navy);color:var(--navy)}
  .pz-pill.active{background:var(--navy);border-color:var(--navy);color:#fff;
    box-shadow:0 2px 8px rgba(26,42,58,.2)}
  .pz-sort-select{appearance:none;-webkit-appearance:none;background:#fff;
    border:1.5px solid var(--warm-gray);border-radius:var(--r-md);
    padding:7px 36px 7px 14px;font-size:.85rem;font-weight:600;color:var(--text-dark);
    cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%234A5568' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat:no-repeat;background-position:right 12px center;transition:border-color var(--t-fast)}
  .pz-sort-select:focus{outline:none;border-color:var(--navy)}

  /* Catalog grid */
  .pz-catalog{padding:3rem 0 5rem;background:var(--off-white)}
  .pz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.5rem}
  @media(min-width:480px){.pz-grid{grid-template-columns:repeat(2,1fr)}}
  @media(min-width:900px){.pz-grid{grid-template-columns:repeat(3,1fr)}}
  @media(min-width:1200px){.pz-grid{grid-template-columns:repeat(4,1fr)}}

  /* Product Card */
  .pz-card{background:#fff;border-radius:var(--r-xl);box-shadow:var(--sh-card);
    overflow:hidden;display:flex;flex-direction:column;position:relative;
    transition:transform var(--t-slow),box-shadow var(--t-slow);animation:fadeInUp .5s ease both}
  .pz-card:hover{transform:translateY(-6px);box-shadow:var(--sh-lg)}
  .pz-card-badges{position:absolute;top:1rem;left:1rem;z-index:5;display:flex;flex-direction:column;gap:.5rem}
  .pz-badge{font-family:var(--font-a);font-size:.65rem;font-weight:900;letter-spacing:.1em;
    text-transform:uppercase;padding:3px 9px;border-radius:var(--r-full)}
  .pz-badge-NEW{background:var(--navy);color:#fff}
  .pz-badge-PRO{background:var(--orange);color:#fff}
  .pz-badge-SALE{background:var(--green);color:#fff}
  .pz-cmp-btn{position:absolute;top:1rem;right:1rem;z-index:5;width:32px;height:32px;
    border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;
    justify-content:center;font-size:.9rem;box-shadow:var(--sh-sm);
    transition:background var(--t-fast),transform var(--t-fast)}
  .pz-cmp-btn:hover{background:var(--mint-light);transform:scale(1.1)}
  .pz-cmp-btn.active{background:var(--navy);color:#fff}
  .pz-gallery{position:relative;aspect-ratio:1;background:var(--off-white);overflow:hidden}
  .pz-gallery-track{display:flex;height:100%;transition:transform .4s cubic-bezier(.25,.1,.25,1)}
  .pz-gallery-img{flex-shrink:0;width:100%;height:100%;object-fit:contain;padding:1.5rem}
  .pz-gallery-dots{position:absolute;bottom:.75rem;left:50%;transform:translateX(-50%);
    display:flex;gap:5px}
  .pz-gallery-dot{width:6px;height:6px;border-radius:50%;background:rgba(26,42,58,.2);
    transition:all var(--t-fast);cursor:pointer}
  .pz-gallery-dot.active{background:var(--navy);width:14px;border-radius:var(--r-full)}
  .pz-arrow{position:absolute;top:50%;transform:translateY(-50%);width:30px;height:30px;
    background:rgba(255,255,255,.9);border-radius:50%;display:flex;align-items:center;
    justify-content:center;font-size:.8rem;opacity:0;transition:opacity var(--t-fast);
    z-index:3;box-shadow:var(--sh-sm)}
  .pz-arrow-prev{left:.75rem}
  .pz-arrow-next{right:.75rem}
  .pz-card:hover .pz-arrow{opacity:1}
  .pz-card-body{padding:1.25rem;flex:1;display:flex;flex-direction:column}
  .pz-card-series{font-family:var(--font-a);font-size:.7rem;font-weight:800;
    text-transform:uppercase;letter-spacing:.1em;color:var(--text-light);margin-bottom:.25rem}
  .pz-card-name{font-family:var(--font-d);font-size:1.05rem;font-weight:700;
    color:var(--navy);margin-bottom:.75rem;line-height:1.25}
  .pz-card-specs{display:flex;flex-wrap:wrap;gap:.25rem;margin-bottom:1rem}
  .pz-spec-pill{font-family:var(--font-a);font-size:.68rem;font-weight:700;padding:3px 9px;
    background:var(--mint-light);color:var(--navy);border-radius:var(--r-full)}
  .pz-card-colors{display:flex;gap:6px;margin-bottom:1rem}
  .pz-swatch{width:16px;height:16px;border-radius:50%;border:2px solid var(--warm-gray);
    cursor:pointer;transition:transform var(--t-fast),border-color var(--t-fast)}
  .pz-swatch:hover,.pz-swatch.active{transform:scale(1.25);border-color:var(--navy)}
  .pz-card-footer{margin-top:auto;display:flex;align-items:center;
    justify-content:space-between;gap:.75rem;flex-wrap:wrap}
  .pz-price{font-family:var(--font-d);font-size:1.25rem;font-weight:800;color:var(--navy)}
  .pz-old-price{font-size:.85rem;font-weight:400;color:var(--text-light);
    text-decoration:line-through;margin-right:4px}
  .pz-card-actions{display:flex;gap:.5rem;flex-wrap:wrap}
  .pz-empty{text-align:center;padding:5rem 1.25rem;grid-column:1/-1}
  .pz-empty span{font-size:3rem;display:block;margin-bottom:1rem}
  .pz-empty p{color:var(--text-mid);margin-bottom:1.25rem}

  /* Buttons */
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;
    font-family:var(--font-a);font-size:.9rem;font-weight:800;padding:10px 22px;
    border-radius:var(--r-full);transition:all var(--t-fast);white-space:nowrap;letter-spacing:.01em}
  .btn-primary{background:var(--orange);color:#fff;box-shadow:0 4px 14px rgba(255,122,69,.35)}
  .btn-primary:hover{background:var(--orange-d);transform:translateY(-1px);box-shadow:0 6px 18px rgba(255,122,69,.45)}
  .btn-ghost{background:transparent;color:var(--navy);border:1.5px solid var(--warm-gray)}
  .btn-ghost:hover{border-color:var(--navy);background:var(--off-white)}
  .btn-outline-light{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.4)}
  .btn-outline-light:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.7)}
  .btn-sm{font-size:.78rem;padding:7px 16px}
  .btn-full{width:100%}
  .btn-add{font-size:.78rem;padding:8px 16px;background:var(--navy);color:#fff;
    border-radius:var(--r-full);font-family:var(--font-a);font-weight:800;transition:all var(--t-fast)}
  .btn-add:hover{background:var(--orange);transform:scale(1.03)}
  .btn-qv{font-size:.78rem;padding:8px 14px;background:var(--off-white);color:var(--text-mid);
    border-radius:var(--r-full);font-family:var(--font-a);font-weight:700;
    border:1.5px solid var(--warm-gray);transition:all var(--t-fast)}
  .btn-qv:hover{border-color:var(--navy);color:var(--navy)}

  /* Compare section */
  .pz-compare{background:#fff;padding:5rem 0;border-top:1px solid var(--warm-gray)}
  .pz-sec-header{text-align:center;margin-bottom:2.5rem}
  .pz-eyebrow{font-family:var(--font-a);font-size:.78rem;font-weight:800;
    letter-spacing:.12em;text-transform:uppercase;color:var(--orange);margin-bottom:.75rem}
  .pz-sec-sub{font-size:1.05rem;color:var(--text-mid);margin-top:.75rem;max-width:540px;margin-left:auto;margin-right:auto}
  .pz-compare-slots{display:flex;align-items:stretch;gap:1rem;margin-bottom:2.5rem;
    flex-wrap:wrap;justify-content:center}
  .pz-slot{flex:1;min-width:180px;max-width:300px;background:var(--off-white);
    border:2px dashed var(--warm-gray);border-radius:var(--r-xl);min-height:160px;
    display:flex;align-items:center;justify-content:center;cursor:pointer;
    transition:border-color var(--t-fast),background var(--t-fast);position:relative}
  .pz-slot:hover{border-color:var(--navy);background:var(--mint-light)}
  .pz-slot.filled{border-style:solid;border-color:var(--navy);background:#fff;cursor:default}
  .pz-slot-empty{text-align:center;color:var(--text-light)}
  .pz-slot-empty span{display:block;font-size:2rem;font-weight:300;color:var(--warm-gray);margin-bottom:.5rem}
  .pz-slot-empty p{font-size:.82rem;font-family:var(--font-a);font-weight:700}
  .pz-slot-content{padding:1rem;text-align:center;width:100%}
  .pz-slot-content img{width:80px;height:80px;object-fit:contain;margin:0 auto .75rem}
  .pz-slot-name{font-family:var(--font-d);font-size:.9rem;font-weight:700;color:var(--navy);margin-bottom:.5rem}
  .pz-slot-price{font-family:var(--font-a);font-size:.85rem;font-weight:800;color:var(--orange)}
  .pz-slot-remove{position:absolute;top:.75rem;right:.75rem;width:24px;height:24px;
    border-radius:50%;background:var(--warm-gray);color:var(--text-mid);font-size:.7rem;
    display:flex;align-items:center;justify-content:center;transition:background var(--t-fast),color var(--t-fast)}
  .pz-slot-remove:hover{background:var(--orange);color:#fff}
  .pz-vs{font-family:var(--font-d);font-size:.85rem;font-weight:800;
    color:var(--text-light);align-self:center;padding:.5rem}
  .pz-table-scroll{overflow-x:auto;margin-bottom:1.5rem}
  .pz-cmp-table{width:100%;border-collapse:collapse;min-width:500px;
    background:#fff;border-radius:var(--r-lg);overflow:hidden;box-shadow:var(--sh-card)}
  .pz-cmp-table thead{background:var(--navy);color:#fff}
  .pz-cmp-table th{padding:1.25rem;font-family:var(--font-d);font-weight:700;font-size:.95rem;text-align:center}
  .pz-cmp-table th:first-child{text-align:left;font-size:.8rem;color:rgba(255,255,255,.6)}
  .pz-cmp-table td{padding:1rem 1.25rem;border-bottom:1px solid var(--warm-gray);
    font-size:.88rem;text-align:center;color:var(--text-dark)}
  .pz-cmp-table td:first-child{text-align:left;font-family:var(--font-a);font-weight:700;
    font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--text-mid);background:var(--off-white)}
  .pz-cmp-table tr:nth-child(even) td:not(:first-child){background:var(--off-white)}
  .pz-cmp-table tr:last-child td{border-bottom:none}
  .pz-best{color:var(--green)!important;font-weight:800!important}
  .pz-cmp-actions{display:flex;justify-content:center}

  /* About */
  .pz-about{background:var(--navy);padding:5rem 0;overflow:hidden}
  .pz-about-grid{display:grid;grid-template-columns:1fr;gap:3rem;align-items:center}
  @media(min-width:768px){.pz-about-grid{grid-template-columns:1fr 1fr}}
  .pz-about .pz-section-title{color:#fff}
  .pz-about .pz-eyebrow{color:var(--mint)}
  .pz-about-body{color:rgba(255,255,255,.65);line-height:1.7;margin:1.25rem 0 2rem}
  .pz-perks{display:flex;flex-direction:column;gap:1.25rem}
  .pz-perk{display:flex;align-items:flex-start;gap:1rem}
  .pz-perk-icon{font-size:1.4rem;flex-shrink:0;width:44px;height:44px;
    background:rgba(255,255,255,.08);border-radius:var(--r-md);
    display:flex;align-items:center;justify-content:center}
  .pz-perk strong{font-family:var(--font-d);font-size:.95rem;font-weight:700;color:#fff;display:block}
  .pz-perk p{font-size:.82rem;color:rgba(255,255,255,.5);margin-top:2px}
  .pz-about-visual{position:relative;height:320px;display:none}
  @media(min-width:768px){.pz-about-visual{display:block}}
  .pz-about-blob{position:absolute;width:320px;height:320px;border-radius:50%;
    background:radial-gradient(circle,rgba(0,196,140,.15),transparent 70%);
    top:50%;left:50%;transform:translate(-50%,-50%)}
  .pz-float-card{position:absolute;background:rgba(255,255,255,.07);
    backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.1);border-radius:var(--r-lg);
    padding:1rem 1.25rem;display:flex;align-items:center;gap:.75rem;color:#fff;
    font-family:var(--font-a);font-size:.85rem;font-weight:700;white-space:nowrap;box-shadow:var(--sh-md)}
  .pz-float-card span{font-size:1.4rem}
  .pz-fc-1{top:10%;left:5%;animation:floatCard1 5s ease-in-out infinite}
  .pz-fc-2{top:40%;right:5%;animation:floatCard2 6s ease-in-out infinite}
  .pz-fc-3{bottom:5%;left:20%;animation:floatCard3 4.5s ease-in-out infinite}

  /* Footer */
  .pz-footer{background:#0F1C28;color:rgba(255,255,255,.6);
    padding:4rem 0 2rem;border-top:1px solid rgba(255,255,255,.06)}
  .pz-footer-grid{display:grid;grid-template-columns:1fr;gap:2.5rem;margin-bottom:3rem}
  @media(min-width:640px){.pz-footer-grid{grid-template-columns:repeat(2,1fr)}}
  @media(min-width:1024px){.pz-footer-grid{grid-template-columns:2fr 1fr 1fr 2fr}}
  .pz-footer-brand p{font-size:.88rem;line-height:1.6;margin-top:.75rem;max-width:240px}
  .pz-social{display:flex;gap:.75rem;margin-top:1rem}
  .pz-social a{width:36px;height:36px;background:rgba(255,255,255,.07);border-radius:var(--r-md);
    display:flex;align-items:center;justify-content:center;font-size:.9rem;transition:background var(--t-fast)}
  .pz-social a:hover{background:rgba(255,255,255,.15)}
  .pz-footer h3{font-family:var(--font-d);font-size:.85rem;font-weight:700;color:#fff;
    text-transform:uppercase;letter-spacing:.08em;margin-bottom:1.25rem}
  .pz-footer ul{display:flex;flex-direction:column;gap:.75rem}
  .pz-footer a{font-size:.88rem;color:rgba(255,255,255,.5);transition:color var(--t-fast)}
  .pz-footer a:hover{color:var(--orange)}
  .pz-newsletter-row{display:flex;gap:.75rem;margin-top:1rem}
  .pz-newsletter-row input{flex:1;background:rgba(255,255,255,.07);
    border:1px solid rgba(255,255,255,.12);border-radius:var(--r-full);
    padding:9px 16px;color:#fff;font-size:.85rem}
  .pz-newsletter-row input::placeholder{color:rgba(255,255,255,.3)}
  .pz-newsletter-row input:focus{outline:none;border-color:var(--orange)}
  .pz-footer-bottom{padding-top:1.5rem;border-top:1px solid rgba(255,255,255,.06);
    display:flex;flex-wrap:wrap;gap:.75rem;justify-content:space-between;font-size:.78rem}

  /* Cart Drawer */
  .pz-cart{position:fixed;top:0;right:0;width:min(420px,100vw);height:100%;
    background:#fff;z-index:1200;display:flex;flex-direction:column;
    transform:translateX(100%);transition:transform var(--t-slow);box-shadow:var(--sh-lg)}
  .pz-cart.open{transform:translateX(0)}
  /* When the inert attribute is present (drawer closed), kill all interaction */
  .pz-cart[inert]{pointer-events:none;user-select:none}
  .pz-cart-head{display:flex;align-items:center;justify-content:space-between;
    padding:1.25rem 1.5rem;border-bottom:1px solid var(--warm-gray);background:var(--navy);color:#fff}
  .pz-cart-head h2{font-family:var(--font-d);font-size:1.1rem;font-weight:700}
  .pz-cart-head .pz-icon-btn{color:rgba(255,255,255,.7)}
  .pz-cart-body{flex:1;overflow-y:auto;padding:1.25rem 1.5rem}
  .pz-cart-empty{text-align:center;padding:4rem 1.25rem;display:flex;flex-direction:column;align-items:center;gap:1rem}
  .pz-cart-empty span{font-size:3rem}
  .pz-cart-empty p{color:var(--text-mid)}
  .pz-cart-item{display:flex;gap:1rem;padding:1rem 0;border-bottom:1px solid var(--warm-gray);animation:slideInRight .3s ease}
  .pz-cart-item:last-child{border-bottom:none}
  .pz-ci-img{width:70px;height:70px;object-fit:contain;background:var(--off-white);
    border-radius:var(--r-md);padding:.5rem;flex-shrink:0}
  .pz-ci-info{flex:1;min-width:0}
  .pz-ci-name{font-family:var(--font-d);font-size:.88rem;font-weight:700;color:var(--navy);
    margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pz-ci-variant{font-size:.72rem;color:var(--text-light);margin-bottom:.75rem}
  .pz-ci-controls{display:flex;align-items:center;gap:.75rem}
  .pz-qty-btn{width:26px;height:26px;border-radius:50%;border:1.5px solid var(--warm-gray);
    font-size:1rem;font-weight:700;color:var(--navy);display:flex;align-items:center;
    justify-content:center;transition:all var(--t-fast)}
  .pz-qty-btn:hover{border-color:var(--navy);background:var(--navy);color:#fff}
  .pz-qty-val{font-family:var(--font-d);font-weight:700;min-width:20px;text-align:center}
  .pz-ci-price{font-family:var(--font-d);font-size:.95rem;font-weight:800;color:var(--navy);align-self:center;flex-shrink:0}
  .pz-ci-remove{align-self:flex-start;color:var(--text-light);font-size:.75rem;transition:color var(--t-fast)}
  .pz-ci-remove:hover{color:var(--orange)}
  .pz-cart-foot{padding:1.25rem 1.5rem;border-top:1px solid var(--warm-gray);background:var(--off-white)}
  .pz-cart-total-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem}
  .pz-cart-total-row span{font-size:.9rem;color:var(--text-mid)}
  .pz-cart-total-row strong{font-family:var(--font-d);font-size:1.3rem;font-weight:800;color:var(--navy)}
  .pz-cart-note{font-size:.72rem;color:var(--text-light);margin-bottom:1.25rem}

  /* Overlay */
  .pz-overlay{position:fixed;inset:0;background:rgba(26,42,58,.5);z-index:1100;
    opacity:0;pointer-events:none;transition:opacity .25s;backdrop-filter:blur(2px)}
  .pz-overlay.visible{opacity:1;pointer-events:auto}

  /* Modal */
  .pz-modal-ov{position:fixed;inset:0;z-index:1300;
    display:flex;align-items:center;justify-content:center;padding:1.25rem;
    animation:fadeIn .2s ease;
    /* pointer-events on the container itself are disabled — 
       clicks are handled by .pz-modal-backdrop and .pz-modal separately */
    pointer-events:none}
  /* The backdrop sits behind the modal panel and is the actual click target */
  .pz-modal-backdrop{position:fixed;inset:0;z-index:0;
    background:rgba(26,42,58,.7);backdrop-filter:blur(4px);
    cursor:pointer;pointer-events:auto}
  .pz-modal{background:#fff;border-radius:var(--r-xl);width:100%;max-width:820px;
    max-height:90vh;overflow-y:auto;position:relative;z-index:1;
    animation:scaleIn .3s cubic-bezier(.16,1,.3,1);
    box-shadow:var(--sh-lg);pointer-events:auto}
  .pz-modal-close{position:sticky;top:1rem;float:right;margin:1rem 1rem 0 0;
    width:36px;height:36px;background:var(--off-white);border-radius:50%;
    font-size:1rem;color:var(--text-mid);display:flex;align-items:center;
    justify-content:center;z-index:10;transition:background var(--t-fast),color var(--t-fast)}
  .pz-modal-close:hover{background:var(--orange);color:#fff}
  .pz-modal-body{padding:1.5rem}
  .pz-modal-layout{display:grid;grid-template-columns:1fr;gap:2rem}
  @media(min-width:600px){.pz-modal-layout{grid-template-columns:1fr 1fr}}
  .pz-modal-main-img{width:100%;aspect-ratio:1;object-fit:contain;
    background:var(--off-white);border-radius:var(--r-lg);padding:2rem}
  .pz-modal-thumbs{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
  .pz-modal-thumb{width:64px;height:64px;object-fit:contain;padding:6px;
    background:var(--off-white);border-radius:var(--r-md);cursor:pointer;
    border:2px solid transparent;transition:border-color .15s}
  .pz-modal-thumb.active{border-color:var(--navy)}
  .pz-specs-table{width:100%;border-collapse:collapse;margin-bottom:1.25rem}
  .pz-specs-table td{padding:.75rem 1rem;font-size:.85rem;border-bottom:1px solid var(--warm-gray)}
  .pz-specs-table td:first-child{font-family:var(--font-a);font-weight:700;font-size:.75rem;
    text-transform:uppercase;letter-spacing:.06em;color:var(--text-light);width:40%}
  .pz-modal-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:1.25rem}

  /* Toast */
  .pz-toast{position:fixed;bottom:1.5rem;right:1.5rem;z-index:2000;background:var(--navy);
    color:#fff;padding:1rem 1.25rem;border-radius:var(--r-lg);font-family:var(--font-a);
    font-size:.88rem;font-weight:700;box-shadow:var(--sh-lg);max-width:320px;
    border-left:4px solid var(--orange);
    transform:translateY(100px);opacity:0;transition:transform var(--t-slow),opacity .25s;
    pointer-events:none}
  .pz-toast.show{transform:translateY(0);opacity:1}
  .pz-toast.success{border-left-color:var(--green)}
  .pz-toast.error{border-left-color:#e74c3c}

  /* Animations */
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes fadeInUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
  @keyframes slideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
  @keyframes slideInRight{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}
  @keyframes scaleIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}
  @keyframes floatPhone{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-16px) rotate(2deg)}}
  @keyframes floatBlob1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.05)}}
  @keyframes floatBlob2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-30px,-20px) scale(1.08)}}
  @keyframes floatBlob3{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-55%) scale(.95)}}
  @keyframes floatCard1{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
  @keyframes floatCard2{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
  @keyframes floatCard3{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes scrollWheel{0%{transform:translateY(0);opacity:1}80%{transform:translateY(10px);opacity:0}81%{transform:translateY(0);opacity:0}100%{opacity:1}}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;

/* ================================================================
   4. COMPONENTS
================================================================ */

/* ── Style Injector ── */
function StyleInjector() {
  useEffect(() => {
    const id = "phoneez-styles";
    if (!document.getElementById(id)) {
      const tag = document.createElement("style");
      tag.id = id;
      tag.textContent = CSS;
      document.head.appendChild(tag);
    }
  }, []);
  return null;
}

/* ── SVG Icons (inline, no dep) ── */
const IconSearch = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconBag = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
  </svg>
);
const IconChevronL = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>;
const IconChevronR = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18l6-6-6-6"/></svg>;

/* ── Navbar ── */
function Navbar() {
  const { cartQty, cartOpen, setCartOpen, mobileNavOpen, setMobileNavOpen, searchOpen, setSearchOpen, setSearch } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch("");
  };

  return (
    <nav className={`pz-nav${scrolled ? " scrolled" : ""}`}>
      <div className="pz-nav-inner">
        <a href="#hero" className="pz-logo">
          phone<span className="pz-logo-ez">ez</span>
          <span className="pz-logo-bolt">⚡</span>
        </a>

        <ul className="pz-nav-links">
          {[["#hero","Home"],["#catalog","iPhones"],["#compare","Compare"],["#about","About"]].map(([href,label]) => (
            <li key={href}><a href={href}>{label}</a></li>
          ))}
        </ul>

        <div className="pz-nav-actions">
          <button className="pz-icon-btn" onClick={() => setSearchOpen(v => !v)} aria-label="Search">
            <IconSearch/>
          </button>
          <button className="pz-icon-btn pz-cart-btn" onClick={() => setCartOpen(v => !v)} aria-label="Cart">
            <IconBag/>
            {cartQty > 0 && <span className="pz-cart-badge">{cartQty}</span>}
          </button>
          <button
            className={`pz-hamburger${mobileNavOpen ? " open" : ""}`}
            onClick={() => setMobileNavOpen(v => !v)}
            aria-label="Menu"
          >
            <span/><span/><span/>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="pz-search-bar">
          <input
            ref={searchRef}
            type="search"
            placeholder="Search iPhones…"
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Escape" && closeSearch()}
          />
          <button className="pz-mob-close" onClick={closeSearch}>✕</button>
        </div>
      )}

      <div
        className={`pz-mobile-nav${mobileNavOpen ? " open" : ""}`}
        aria-hidden={mobileNavOpen ? undefined : "true"}
        inert={mobileNavOpen ? undefined : ""}
      >
        <button className="pz-mob-close" onClick={() => setMobileNavOpen(false)}>✕</button>
        <ul>
          {[["#hero","Home"],["#catalog","iPhones"],["#compare","Compare"],["#about","About"]].map(([href,label]) => (
            <li key={href}><a href={href} onClick={() => setMobileNavOpen(false)}>{label}</a></li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/* ── Hero ── */
function Hero() {
  return (
    <section className="pz-hero" id="hero">
      <div className="pz-hero-bg" aria-hidden="true">
        <div className="pz-blob pz-blob-1"/>
        <div className="pz-blob pz-blob-2"/>
        <div className="pz-blob pz-blob-3"/>
        <div className="pz-grid-overlay"/>
      </div>
      <div className="pz-hero-content">
        <p className="pz-hero-eyebrow">New Arrivals — 2025</p>
        <h1 className="pz-hero-title">
          <span className="line">The future</span>
          <span className="line accent">fits in your</span>
          <span className="line">pocket.</span>
        </h1>
        <p className="pz-hero-sub">Every iPhone. Every generation. One effortless store.</p>
        <div className="pz-hero-ctas">
          <a href="#catalog" className="btn btn-primary">Shop iPhones</a>
          <a href="#compare" className="btn btn-outline-light">Compare Models</a>
        </div>
        <div className="pz-phone-mock" aria-hidden="true">
          <div className="pz-phone-shell">
            <div className="pz-phone-notch"><div className="pz-phone-cam"/></div>
            <div className="pz-phone-screen">
              <div className="pz-phone-ui">
                <span className="pz-screen-time">9:41</span>
                <span className="pz-screen-model">iPhone 17 Pro Max</span>
                <span className="pz-screen-price">from $1,299</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pz-scroll-hint" aria-hidden="true">
        <div className="pz-scroll-mouse"><div className="pz-scroll-wheel"/></div>
        <span>Scroll</span>
      </div>
    </section>
  );
}

/* ── Stats Strip ── */
function StatsStrip() {
  const stats = [["50,000+","Phones Sold"],["4.9★","Average Rating"],["Same Day","Dispatch"],["2-Year","Warranty"],["Free","Returns"]];
  return (
    <div className="pz-stats">
      <div className="pz-stats-inner">
        {stats.map(([val, label], i) => (
          <span key={i} style={{display:"contents"}}>
            {i > 0 && <span className="pz-stat-div">•</span>}
            <div className="pz-stat"><strong>{val}</strong><span>{label}</span></div>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Filter Bar ── */
function FilterBar() {
  const { filter, setFilter, sort, setSort, products } = useStore();
  const filters = [["all","All"],["17","iPhone 17"],["16","iPhone 16"],["15","iPhone 15"],["14","iPhone 14"],["13","iPhone 13"]];

  return (
    <section className="pz-filter-section" id="catalog">
      <div className="pz-container">
        <div className="pz-cat-header">
          <h2 className="pz-section-title">All iPhones</h2>
          <span className="pz-product-count">{products.length} phone{products.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="pz-filter-bar">
          <div className="pz-filter-pills">
            {filters.map(([val, label]) => (
              <button
                key={val}
                className={`pz-pill${filter === val ? " active" : ""}`}
                onClick={() => setFilter(val)}
                aria-pressed={filter === val}
              >{label}</button>
            ))}
          </div>
          <select
            className="pz-sort-select"
            value={sort}
            onChange={e => setSort(e.target.value)}
            aria-label="Sort"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>
    </section>
  );
}

/* ── Image Gallery (within card) ── */
function ImageGallery({ images, name }) {
  const [idx, setIdx] = useState(0);
  const total = images.length;
  const go = (n) => setIdx(((n % total) + total) % total);

  // Touch swipe
  const touchX = useRef(0);
  const onTouchStart = e => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd   = e => {
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? idx + 1 : idx - 1);
  };

  const FALLBACK = "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop";

  return (
    <div className="pz-gallery" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="pz-gallery-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {images.map((src, i) => (
          <img
            key={i}
            className="pz-gallery-img"
            src={src}
            alt={`${name} view ${i + 1}`}
            loading="lazy"
            onError={e => { e.target.src = FALLBACK; }}
          />
        ))}
      </div>
      <button className="pz-arrow pz-arrow-prev" onClick={e => { e.stopPropagation(); go(idx - 1); }} aria-label="Prev">
        <IconChevronL/>
      </button>
      <button className="pz-arrow pz-arrow-next" onClick={e => { e.stopPropagation(); go(idx + 1); }} aria-label="Next">
        <IconChevronR/>
      </button>
      <div className="pz-gallery-dots">
        {images.map((_, i) => (
          <button
            key={i}
            className={`pz-gallery-dot${idx === i ? " active" : ""}`}
            onClick={e => { e.stopPropagation(); go(i); }}
            aria-label={`Image ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Product Card ── */
function ProductCard({ product: p }) {
  const { addToCart, toggleCompare, compareIds, setQuickViewId } = useStore();
  const [activeColor, setActiveColor] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const inCompare = compareIds.includes(p.id);

  const handleAddCart = () => {
    addToCart(p.id, p.colorNames[activeColor]);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <article className="pz-card" role="listitem" data-id={p.id}>
      {/* Badge */}
      {p.badge && (
        <div className="pz-card-badges">
          <span className={`pz-badge pz-badge-${p.badge}`}>{p.badge}</span>
        </div>
      )}

      {/* Compare toggle */}
      <button
        className={`pz-cmp-btn${inCompare ? " active" : ""}`}
        onClick={() => toggleCompare(p.id)}
        title={inCompare ? "Remove from compare" : "Add to compare"}
        aria-label={inCompare ? `Remove ${p.name} from compare` : `Add ${p.name} to compare`}
      >
        {inCompare ? "✓" : "⊕"}
      </button>

      {/* 4-image gallery */}
      <ImageGallery images={p.images} name={p.name} />

      {/* Card body */}
      <div className="pz-card-body">
        <p className="pz-card-series">iPhone {p.series} · {p.year}</p>
        <h3 className="pz-card-name">{p.name}</h3>

        <div className="pz-card-specs">
          <span className="pz-spec-pill">{p.chip}</span>
          <span className="pz-spec-pill">{p.display.split('"')[0]}"</span>
          <span className="pz-spec-pill">{p.camera.split(" ")[0]} cam</span>
        </div>

        <div className="pz-card-colors" aria-label="Color options">
          {p.colors.slice(0, 5).map((hex, i) => (
            <button
              key={i}
              className={`pz-swatch${activeColor === i ? " active" : ""}`}
              style={{ backgroundColor: hex, borderColor: activeColor === i ? "#1A2A3A" : "" }}
              onClick={() => setActiveColor(i)}
              title={p.colorNames[i]}
              aria-label={p.colorNames[i]}
            />
          ))}
        </div>

        <div className="pz-card-footer">
          <div className="pz-price">
            {p.oldPrice && <span className="pz-old-price">${p.oldPrice.toLocaleString()}</span>}
            ${p.price.toLocaleString()}
          </div>
          <div className="pz-card-actions">
            <button className="btn-qv" onClick={() => setQuickViewId(p.id)}>View</button>
            <button
              className="btn-add"
              onClick={handleAddCart}
              style={addedFeedback ? { background: "#00C48C" } : {}}
            >
              {addedFeedback ? "✓ Added" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ── Catalog Grid ── */
function CatalogGrid() {
  const { products, setFilter } = useStore();

  return (
    <main className="pz-catalog" id="catalogMain">
      <div className="pz-container">
        <div className="pz-grid" role="list">
          {products.length === 0 ? (
            <div className="pz-empty">
              <span>📱</span>
              <p>No iPhones match your filter.</p>
              <button className="btn btn-primary" onClick={() => setFilter("all")}>Show All</button>
            </div>
          ) : (
            products.map(p => <ProductCard key={p.id} product={p} />)
          )}
        </div>
      </div>
    </main>
  );
}

/* ── Compare Section ── */
const SPEC_ROWS = [
  ["Price",       p => `$${p.price.toLocaleString()}`],
  ["Chip",        p => p.chip],
  ["Display",     p => p.display],
  ["Camera",      p => p.camera],
  ["Battery",     p => p.battery],
  ["Storage",     p => p.storage],
  ["Weight",      p => p.weight],
  ["Year",        p => String(p.year)],
];

function CompareSection() {
  const { compareIds, toggleCompare, clearCompare, addToCart } = useStore();
  const phones = compareIds.map(id => findById(id)).filter(Boolean);
  const showTable = phones.length >= 2;

  const FALLBACK = "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=200&h=200&fit=crop";

  return (
    <section className="pz-compare" id="compare">
      <div className="pz-container">
        <div className="pz-sec-header">
          <p className="pz-eyebrow">Find Your Match</p>
          <h2 className="pz-section-title">Compare Models</h2>
          <p className="pz-sec-sub">Pick up to 3 iPhones to compare specs side-by-side.</p>
        </div>

        {/* Slots */}
        <div className="pz-compare-slots">
          {[0,1,2].map(i => {
            const p = phones[i];
            return (
              <span key={i} style={{display:"contents"}}>
                {i > 0 && <div className="pz-vs">vs</div>}
                <div className={`pz-slot${p ? " filled" : ""}`}
                  onClick={!p ? () => document.getElementById("catalog")?.scrollIntoView({ behavior:"smooth" }) : undefined}
                  role={!p ? "button" : undefined}
                  tabIndex={!p ? 0 : -1}
                >
                  {p ? (
                    <>
                      <button className="pz-slot-remove" onClick={() => toggleCompare(p.id)}>✕</button>
                      <div className="pz-slot-content">
                        <img src={p.images[0]} alt={p.name} onError={e => { e.target.src = FALLBACK; }}/>
                        <p className="pz-slot-name">{p.name}</p>
                        <p className="pz-slot-price">from ${p.price.toLocaleString()}</p>
                      </div>
                    </>
                  ) : (
                    <div className="pz-slot-empty">
                      <span>+</span><p>Add iPhone</p>
                    </div>
                  )}
                </div>
              </span>
            );
          })}
        </div>

        {/* Spec table */}
        {showTable && (
          <>
            <div className="pz-table-scroll">
              <table className="pz-cmp-table">
                <thead>
                  <tr>
                    <th>Spec</th>
                    {phones.map(p => (
                      <th key={p.id}>
                        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"8px"}}>
                          <img src={p.images[0]} alt={p.name}
                            style={{width:"60px",height:"60px",objectFit:"contain",borderRadius:"8px",background:"rgba(255,255,255,.1)",padding:"4px"}}
                            onError={e => { e.target.src = FALLBACK; }}
                          />
                          {p.name}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SPEC_ROWS.map(([label, fn]) => {
                    const values = phones.map(p => fn(p));
                    const isPrice = label === "Price";
                    const prices = isPrice ? phones.map(p => p.price) : [];
                    const minPrice = isPrice ? Math.min(...prices) : Infinity;
                    return (
                      <tr key={label}>
                        <td>{label}</td>
                        {phones.map((p, i) => (
                          <td key={p.id} className={isPrice && p.price === minPrice ? "pz-best" : ""}>
                            {values[i]}{isPrice && p.price === minPrice ? " ✓" : ""}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  <tr>
                    <td>Action</td>
                    {phones.map(p => (
                      <td key={p.id}>
                        <button className="btn btn-primary btn-sm" onClick={() => addToCart(p.id)}>
                          Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="pz-cmp-actions">
              <button className="btn btn-ghost" onClick={clearCompare}>Clear Comparison</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ── About Section ── */
function AboutSection() {
  const perks = [
    ["📦","Free delivery","On all orders above $50"],
    ["🔒","Secure checkout","256-bit SSL encryption"],
    ["♻️","Trade-in program","Get credit for your old device"],
    ["🛠️","Same-day repairs","Screen & battery fixes"],
  ];
  return (
    <section className="pz-about" id="about">
      <div className="pz-container">
        <div className="pz-about-grid">
          <div>
            <p className="pz-eyebrow">Why phoneez?</p>
            <h2 className="pz-section-title">Effortless.<br/>Fast.<br/>Human.</h2>
            <p className="pz-about-body">
              We believe getting the right phone shouldn't feel like work. phoneez brings every iPhone — from the beloved 13 to the breathtaking 17 Pro Max — under one roof, with honest prices and zero jargon.
            </p>
            <div className="pz-perks">
              {perks.map(([icon, title, sub]) => (
                <div className="pz-perk" key={title}>
                  <span className="pz-perk-icon" aria-hidden="true">{icon}</span>
                  <div><strong>{title}</strong><p>{sub}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="pz-about-visual" aria-hidden="true">
            <div className="pz-about-blob"/>
            <div className="pz-float-card pz-fc-1"><span>🏆</span><p>Best iPhone Store 2024</p></div>
            <div className="pz-float-card pz-fc-2"><span>⭐</span><p>4.9 / 5 · 12,400 reviews</p></div>
            <div className="pz-float-card pz-fc-3"><span>⚡</span><p>Same-day dispatch</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ── */
function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useStore();

  const subscribe = () => {
    if (!email.includes("@") || !email.includes(".")) {
      showToast("Please enter a valid email", "error");
      return;
    }
    setSubscribed(true);
    setEmail("");
    showToast("Subscribed! Welcome to the phoneez family 🎉", "success");
  };

  return (
    <footer className="pz-footer">
      <div className="pz-container">
        <div className="pz-footer-grid">
          <div className="pz-footer-brand">
            <a href="#hero" className="pz-logo pz-footer-logo">phone<span className="pz-logo-ez">ez</span> ⚡</a>
            <p>The effortless way to own the latest iPhone.</p>
            <div className="pz-social">
              {[["📸","Instagram"],["🐦","Twitter"],["🎵","TikTok"]].map(([e,l]) => (
                <a key={l} href="#" aria-label={l}>{e}</a>
              ))}
            </div>
          </div>
          <nav aria-label="Shop">
            <h3>Shop</h3>
            <ul>
              <li><a href="#catalog">All iPhones</a></li>
              <li><a href="#catalog">iPhone 17 Series</a></li>
              <li><a href="#catalog">iPhone 16 Series</a></li>
              <li><a href="#catalog">iPhone 13 Series</a></li>
            </ul>
          </nav>
          <nav aria-label="Support">
            <h3>Support</h3>
            <ul>
              <li><a href="#">Repairs</a></li>
              <li><a href="#">Trade-in</a></li>
              <li><a href="#">Warranty</a></li>
              <li><a href="#">Contact Us</a></li>
            </ul>
          </nav>
          <div>
            <h3>Stay in the loop</h3>
            <p style={{fontSize:".88rem",color:"rgba(255,255,255,.5)"}}>New drops, promos, and repair tips.</p>
            <div className="pz-newsletter-row">
              <input
                type="email"
                placeholder={subscribed ? "You're subscribed!" : "your@email.com"}
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && subscribe()}
                disabled={subscribed}
              />
              <button className="btn btn-primary btn-sm" onClick={subscribe} disabled={subscribed}>Go</button>
            </div>
          </div>
        </div>
        <div className="pz-footer-bottom">
          <p>© 2025 phoneez. All rights reserved.</p>
          <p>Prices in USD · Not affiliated with Apple Inc.</p>
        </div>
      </div>
    </footer>
  );
}

/* ── Cart Drawer ── */
function CartDrawer() {
  const { cartOpen, setCartOpen, cartItems, cartTotal, removeFromCart, changeQty, showToast } = useStore();
  const FALLBACK = "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=200&h=200&fit=crop";
  const closeRef = useRef();

  // FIX 5 — ESC key closes the cart drawer (keyboard accessibility)
  useEffect(() => {
    const fn = e => { if (e.key === "Escape" && cartOpen) setCartOpen(false); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [cartOpen, setCartOpen]);

  // Move focus to close button when drawer opens (focus management)
  useEffect(() => {
    if (cartOpen && closeRef.current) {
      setTimeout(() => closeRef.current?.focus(), 50);
    }
  }, [cartOpen]);

  const handleCheckout = () => {
    showToast(`Order placed! Total: $${cartTotal.toLocaleString()} 🎉`, "success");
    setTimeout(() => {
      /* clearCart(); */ // enable if you want cart to clear on "purchase"
      setCartOpen(false);
    }, 1800);
  };

  return (
    /*
     * FIX 1 — aria-hidden
     * Never pass a JS boolean directly to aria-hidden on a DOM element.
     * React serialises `false` as the string "false", which some screen
     * readers still interpret as "hidden". The correct pattern is:
     *   - aria-hidden="true"  when closed  (removes from accessibility tree)
     *   - omit the attribute entirely when open  (element is accessible)
     * We achieve "omit when open" by passing `undefined` for the open state.
     *
     * FIX 2 — inert
     * The `inert` attribute (now baseline across all modern browsers) is the
     * correct way to prevent interaction with off-screen content. When the
     * drawer is closed, `inert` blocks all pointer events, focus, and AT
     * traversal — no more aria-hidden fighting with CSS transitions.
     */
    <aside
      className={`pz-cart${cartOpen ? " open" : ""}`}
      aria-label="Shopping cart"
      aria-hidden={cartOpen ? undefined : "true"}
      inert={cartOpen ? undefined : ""}
    >
      <div className="pz-cart-head">
        <h2>Your Cart</h2>
        {/* Explicit type="button" prevents any accidental form submission */}
        <button ref={closeRef} type="button" className="pz-icon-btn" onClick={() => setCartOpen(false)} aria-label="Close cart">✕</button>
      </div>

      <div className="pz-cart-body">
        {cartItems.length === 0 ? (
          <div className="pz-cart-empty">
            <span>🛍️</span>
            <p>Your cart is empty</p>
            <button className="btn btn-primary btn-sm" onClick={() => { setCartOpen(false); document.getElementById("catalog")?.scrollIntoView({ behavior:"smooth" }); }}>
              Browse iPhones
            </button>
          </div>
        ) : (
          <ul>
            {cartItems.map(item => (
              <li key={item.key} className="pz-cart-item">
                <img className="pz-ci-img" src={item.image} alt={item.name}
                  onError={e => { e.target.src = FALLBACK; }}/>
                <div className="pz-ci-info">
                  <p className="pz-ci-name">{item.name}</p>
                  <p className="pz-ci-variant">{item.color} · iPhone {item.series}</p>
                  <div className="pz-ci-controls">
                    <button className="pz-qty-btn" onClick={() => changeQty(item.key, -1)}>−</button>
                    <span className="pz-qty-val">{item.qty}</span>
                    <button className="pz-qty-btn" onClick={() => changeQty(item.key, +1)}>+</button>
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"8px"}}>
                  <span className="pz-ci-price">${(item.price * item.qty).toLocaleString()}</span>
                  <button className="pz-ci-remove" onClick={() => removeFromCart(item.key)}>✕ Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="pz-cart-foot">
          <div className="pz-cart-total-row">
            <span>Subtotal</span>
            <strong>${cartTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
          </div>
          <p className="pz-cart-note">Taxes & shipping calculated at checkout</p>
          <button className="btn btn-primary btn-full" onClick={handleCheckout}>Proceed to Checkout</button>
          <button className="btn btn-ghost btn-full" style={{marginTop:".75rem"}} onClick={() => setCartOpen(false)}>
            Continue Shopping
          </button>
        </div>
      )}
    </aside>
  );
}

/* ── Quick View Modal ── */
function QuickViewModal() {
  const { quickViewId, setQuickViewId, addToCart, showToast } = useStore();
  const [thumbIdx, setThumbIdx] = useState(0);
  const FALLBACK = "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop";

  const p = quickViewId ? findById(quickViewId) : null;

  // Reset thumb when product changes
  useEffect(() => { setThumbIdx(0); }, [quickViewId]);

  // Close on ESC
  useEffect(() => {
    const fn = e => { if (e.key === "Escape") setQuickViewId(null); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [setQuickViewId]);

  if (!p) return null;

  const specs = [
    ["Chip", p.chip], ["Display", p.display], ["Camera", p.camera],
    ["Battery", p.battery], ["Storage", p.storage], ["Weight", p.weight], ["Year", p.year],
  ];

  return (
    /*
     * FIX 3 — Modal backdrop click
     * The old pattern (e.target === e.currentTarget) breaks when:
     *  - The modal has padding/gap and the user clicks it
     *  - A child element catches the event via bubbling
     *  - The modal is scrolled and the user clicks the scrollbar
     *
     * Solution: use a dedicated <div className="pz-modal-backdrop"> that
     * sits BEHIND the modal panel (z-index lower). It covers the full
     * overlay and has its own onClick — completely independent of the
     * modal panel's click events. The panel itself gets e.stopPropagation()
     * so clicks inside never bubble up to the backdrop.
     */
    <div className="pz-modal-ov" role="presentation">
      {/* Backdrop — clicking this closes the modal */}
      <div
        className="pz-modal-backdrop"
        onClick={() => setQuickViewId(null)}
        aria-hidden="true"
      />
      <div
        className="pz-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        onClick={e => e.stopPropagation()}
      >
        <button type="button" className="pz-modal-close" onClick={() => setQuickViewId(null)} aria-label="Close quick view">✕</button>
        <div className="pz-modal-body">
          <div className="pz-modal-layout">
            {/* Gallery */}
            <div>
              <img
                className="pz-modal-main-img"
                src={p.images[thumbIdx]}
                alt={p.name}
                onError={e => { e.target.src = FALLBACK; }}
              />
              <div className="pz-modal-thumbs">
                {p.images.map((src, i) => (
                  <img key={i}
                    className={`pz-modal-thumb${thumbIdx === i ? " active" : ""}`}
                    src={src} alt={`View ${i+1}`}
                    onClick={() => setThumbIdx(i)}
                    onError={e => { e.target.src = FALLBACK; }}
                  />
                ))}
              </div>
            </div>
            {/* Info */}
            <div>
              <p className="pz-card-series">iPhone {p.series} · {p.year}</p>
              <h2 id="qv-title" className="pz-card-name" style={{fontSize:"1.5rem",marginBottom:"8px"}}>{p.name}</h2>
              <div className="pz-price" style={{fontSize:"1.4rem",marginBottom:"16px"}}>
                {p.oldPrice && <span className="pz-old-price">${p.oldPrice.toLocaleString()}</span>}
                ${p.price.toLocaleString()}
              </div>
              <p style={{fontSize:".8rem",fontWeight:"700",textTransform:"uppercase",letterSpacing:".08em",color:"var(--text-light)",marginBottom:"8px"}}>Colors</p>
              <div className="pz-card-colors" style={{marginBottom:"20px"}}>
                {p.colors.map((hex, i) => (
                  <button key={i} className="pz-swatch" style={{background:hex}} title={p.colorNames[i]} aria-label={p.colorNames[i]}/>
                ))}
              </div>
              <table className="pz-specs-table">
                <tbody>
                  {specs.map(([label, val]) => (
                    <tr key={label}><td>{label}</td><td>{val}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="pz-modal-actions">
                <button className="btn btn-primary" onClick={() => { addToCart(p.id); setQuickViewId(null); }}>
                  Add to Cart — ${p.price.toLocaleString()}
                </button>
                <button className="btn btn-ghost" onClick={() => setQuickViewId(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Toast ── */
function Toast() {
  const { toast } = useStore();
  return (
    <div className={`pz-toast${toast ? ` show ${toast.type || ""}` : ""}`} role="alert" aria-live="assertive">
      {toast?.msg}
    </div>
  );
}

/* ── Overlay ── */
function Overlay() {
  const { cartOpen, mobileNavOpen, quickViewId, setCartOpen, setMobileNavOpen, setQuickViewId } = useStore();
  /*
   * FIX 4 — Overlay didn't close the modal
   * The old Overlay only closed cart + mobileNav. When the quick-view modal
   * was open, clicking the dark backdrop did nothing because setQuickViewId
   * wasn't included. Now we close all three.
   *
   * The overlay is only pointer-interactive when visible (opacity: 0 +
   * pointer-events: none is already set in CSS, but we also guard here
   * with the `visible` conditional so React doesn't attach a click handler
   * that could fire on invisible elements during transitions).
   */
  const visible = cartOpen || mobileNavOpen;

  function handleOverlayClick() {
    setCartOpen(false);
    setMobileNavOpen(false);
    setQuickViewId(null);
  }

  return (
    <div
      className={`pz-overlay${visible ? " visible" : ""}`}
      onClick={handleOverlayClick}
      aria-hidden="true"
    />
  );
}

/* ── Body scroll lock ── */
function ScrollLock() {
  const { cartOpen, mobileNavOpen, quickViewId } = useStore();
  const locked = cartOpen || mobileNavOpen || !!quickViewId;

  useEffect(() => {
    document.body.style.overflow = locked ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [locked]);

  return null;
}

/* ================================================================
   5. ROOT — PhoneezStore
================================================================ */
export default function PhoneezStore() {
  return (
    <StoreProvider>
      <StyleInjector />
      <ScrollLock />
      <Navbar />
      <Hero />
      <StatsStrip />
      <FilterBar />
      <CatalogGrid />
      <CompareSection />
      <AboutSection />
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <Toast />
      <Overlay />
    </StoreProvider>
  );
}