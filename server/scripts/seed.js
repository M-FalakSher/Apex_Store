/**
 * ================================================================
 * scripts/seed.js — Database Seeder
 * ================================================================
 * Populates MongoDB with:
 *  - 20 iPhone products (iPhone 13 → 17 Pro Max)
 *  - 1 Admin user
 *  - 2 Sample customer users
 *
 * Usage:
 *   node scripts/seed.js          → seed (won't re-seed if data exists)
 *   node scripts/seed.js --clear  → wipe all collections, then seed
 *   node scripts/seed.js --force  → always re-seed even if data exists
 * ================================================================
 */

'use strict';

require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../server/models/Product');
const User = require('../server/models/User');
const Order = require('../server/models/Order');
const Review = require('../server/models/Review');
const logger = require('../server/utils/logger');

/* ================================================================
   PRODUCT SEED DATA — 20 iPhones (iPhone 13 → 17 Pro Max)
================================================================ */
const PRODUCTS = [
    // ── iPhone 17 Series ──────────────────────────────────────────
    {
        name: 'iPhone 17 Pro Max', variant: 'Pro Max', series: 17, year: 2025,
        price: 1299, oldPrice: null, badge: 'NEW', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-9inch?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3A3A3A', name: 'Black Titanium' },
            { hex: '#E8DCC8', name: 'Desert Titanium' },
            { hex: '#4A6741', name: 'Green Titanium' },
            { hex: '#8B9EA8', name: 'Blue Titanium' },
        ],
        specs: { chip: 'A19 Pro', display: '6.9" Super Retina XDR', camera: '200MP Triple', battery: '5100 mAh', storage: '256GB, 512GB, 1TB', weight: '227g' },
    },
    {
        name: 'iPhone 17 Pro', variant: 'Pro', series: 17, year: 2025,
        price: 1099, oldPrice: null, badge: 'NEW', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-17-pro-finish-select-202409-6-3inch?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3A3A3A', name: 'Black Titanium' },
            { hex: '#E8DCC8', name: 'Desert Titanium' },
            { hex: '#4A6741', name: 'Green Titanium' },
            { hex: '#8B9EA8', name: 'Blue Titanium' },
        ],
        specs: { chip: 'A19 Pro', display: '6.3" Super Retina XDR', camera: '200MP Triple', battery: '4700 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '199g' },
    },
    {
        name: 'iPhone 17 Plus', variant: 'Plus', series: 17, year: 2025,
        price: 899, badge: 'NEW', featured: false, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-plus-finish-select-202409-pink?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#B8D8E8', name: 'Sky Blue' },
            { hex: '#1A2A3A', name: 'Midnight' }, { hex: '#E8E8E0', name: 'Starlight' },
        ],
        specs: { chip: 'A19', display: '6.9" Super Retina XDR', camera: '48MP Dual', battery: '4900 mAh', storage: '128GB, 256GB, 512GB', weight: '220g' },
    },
    {
        name: 'iPhone 17', variant: null, series: 17, year: 2025,
        price: 799, badge: 'NEW', featured: false, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone17-finish-select-202409-6-1inch?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#B8D8E8', name: 'Sky Blue' },
            { hex: '#1A2A3A', name: 'Midnight' }, { hex: '#E8E8E0', name: 'Starlight' },
        ],
        specs: { chip: 'A19', display: '6.1" Super Retina XDR', camera: '48MP Dual', battery: '4400 mAh', storage: '128GB, 256GB, 512GB', weight: '188g' },
    },
    // ── iPhone 16 Series ──────────────────────────────────────────
    {
        name: 'iPhone 16 Pro Max', variant: 'Pro Max', series: 16, year: 2024,
        price: 1199, badge: 'PRO', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-deserttitanium?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3A3A3A', name: 'Black Titanium' }, { hex: '#E8DCC8', name: 'Desert Titanium' },
            { hex: '#4A6741', name: 'Natural Titanium' }, { hex: '#D4C5B2', name: 'White Titanium' },
        ],
        specs: { chip: 'A18 Pro', display: '6.9" Super Retina XDR', camera: '48MP Triple', battery: '4685 mAh', storage: '256GB, 512GB, 1TB', weight: '228g' },
    },
    {
        name: 'iPhone 16 Pro', variant: 'Pro', series: 16, year: 2024,
        price: 999, badge: 'PRO', featured: false, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-3inch-deserttitanium?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3A3A3A', name: 'Black Titanium' }, { hex: '#E8DCC8', name: 'Desert Titanium' },
            { hex: '#8B9DA8', name: 'Blue Titanium' }, { hex: '#D4C5B2', name: 'White Titanium' },
        ],
        specs: { chip: 'A18 Pro', display: '6.3" Super Retina XDR', camera: '48MP Triple', battery: '3582 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '199g' },
    },
    {
        name: 'iPhone 16 Plus', variant: 'Plus', series: 16, year: 2024,
        price: 899, badge: null, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-7inch-ultramarine?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3B4E8C', name: 'Ultramarine' }, { hex: '#F2C4CE', name: 'Pink' },
            { hex: '#1A2A3A', name: 'Black' }, { hex: '#9BC4A0', name: 'Teal' }, { hex: '#E8E8E0', name: 'White' },
        ],
        specs: { chip: 'A18', display: '6.7" Super Retina XDR', camera: '48MP Dual', battery: '4674 mAh', storage: '128GB, 256GB, 512GB', weight: '223g' },
    },
    {
        name: 'iPhone 16', variant: null, series: 16, year: 2024,
        price: 799, badge: null, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-16-finish-select-202409-6-1inch-ultramarine?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#3B4E8C', name: 'Ultramarine' }, { hex: '#F2C4CE', name: 'Pink' },
            { hex: '#1A2A3A', name: 'Black' }, { hex: '#9BC4A0', name: 'Teal' }, { hex: '#E8E8E0', name: 'White' },
        ],
        specs: { chip: 'A18', display: '6.1" Super Retina XDR', camera: '48MP Dual', battery: '3561 mAh', storage: '128GB, 256GB, 512GB', weight: '170g' },
    },
    // ── iPhone 15 Series ──────────────────────────────────────────
    {
        name: 'iPhone 15 Pro Max', variant: 'Pro Max', series: 15, year: 2023,
        price: 999, oldPrice: 1199, badge: 'SALE', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#8B9DA8', name: 'Blue Titanium' }, { hex: '#D4C5B2', name: 'Natural Titanium' },
            { hex: '#3A3A3A', name: 'Black Titanium' }, { hex: '#C8C0B4', name: 'White Titanium' },
        ],
        specs: { chip: 'A17 Pro', display: '6.7" Super Retina XDR', camera: '48MP Triple', battery: '4422 mAh', storage: '256GB, 512GB, 1TB', weight: '221g' },
    },
    {
        name: 'iPhone 15 Pro', variant: 'Pro', series: 15, year: 2023,
        price: 849, oldPrice: 999, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#8B9DA8', name: 'Blue Titanium' }, { hex: '#D4C5B2', name: 'Natural Titanium' },
            { hex: '#3A3A3A', name: 'Black Titanium' }, { hex: '#C8C0B4', name: 'White Titanium' },
        ],
        specs: { chip: 'A17 Pro', display: '6.1" Super Retina XDR', camera: '48MP Triple', battery: '3274 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '187g' },
    },
    {
        name: 'iPhone 15 Plus', variant: 'Plus', series: 15, year: 2023,
        price: 749, oldPrice: 899, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-7inch-pink?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#F5E6A3', name: 'Yellow' },
            { hex: '#1A2A3A', name: 'Black' }, { hex: '#4A7C6F', name: 'Green' }, { hex: '#E8E8E0', name: 'White' },
        ],
        specs: { chip: 'A16 Bionic', display: '6.7" Super Retina XDR', camera: '48MP Dual', battery: '4383 mAh', storage: '128GB, 256GB, 512GB', weight: '201g' },
    },
    {
        name: 'iPhone 15', variant: null, series: 15, year: 2023,
        price: 649, oldPrice: 799, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-pink?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#F5E6A3', name: 'Yellow' },
            { hex: '#1A2A3A', name: 'Black' }, { hex: '#4A7C6F', name: 'Green' }, { hex: '#E8E8E0', name: 'White' },
        ],
        specs: { chip: 'A16 Bionic', display: '6.1" Super Retina XDR', camera: '48MP Dual', battery: '3349 mAh', storage: '128GB, 256GB, 512GB', weight: '171g' },
    },
    // ── iPhone 14 Series ──────────────────────────────────────────
    {
        name: 'iPhone 14 Pro Max', variant: 'Pro Max', series: 14, year: 2022,
        price: 849, oldPrice: 1099, badge: 'SALE', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-7inch-deeppurple?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#4A3660', name: 'Deep Purple' }, { hex: '#FAE7CF', name: 'Gold' },
            { hex: '#2C2C2E', name: 'Space Black' }, { hex: '#E8E8DC', name: 'Silver' },
        ],
        specs: { chip: 'A16 Bionic', display: '6.7" Super Retina XDR', camera: '48MP Triple', battery: '4323 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '240g' },
    },
    {
        name: 'iPhone 14 Pro', variant: 'Pro', series: 14, year: 2022,
        price: 749, oldPrice: 999, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-1inch-deeppurple?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#4A3660', name: 'Deep Purple' }, { hex: '#FAE7CF', name: 'Gold' },
            { hex: '#2C2C2E', name: 'Space Black' }, { hex: '#E8E8DC', name: 'Silver' },
        ],
        specs: { chip: 'A16 Bionic', display: '6.1" Super Retina XDR', camera: '48MP Triple', battery: '3200 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '206g' },
    },
    {
        name: 'iPhone 14 Plus', variant: 'Plus', series: 14, year: 2022,
        price: 649, oldPrice: 899, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-7inch-blue?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#2C4E7A', name: 'Blue' }, { hex: '#5C4A8A', name: 'Purple' },
            { hex: '#F7D7B0', name: 'Yellow' }, { hex: '#EF5B3A', name: '(PRODUCT)RED' }, { hex: '#E8E8DC', name: 'Starlight' },
        ],
        specs: { chip: 'A15 Bionic', display: '6.7" Super Retina XDR', camera: '12MP Dual', battery: '4325 mAh', storage: '128GB, 256GB, 512GB', weight: '203g' },
    },
    {
        name: 'iPhone 14', variant: null, series: 14, year: 2022,
        price: 549, oldPrice: 799, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-blue?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#2C4E7A', name: 'Blue' }, { hex: '#5C4A8A', name: 'Purple' },
            { hex: '#F7D7B0', name: 'Yellow' }, { hex: '#EF5B3A', name: '(PRODUCT)RED' }, { hex: '#E8E8DC', name: 'Starlight' },
        ],
        specs: { chip: 'A15 Bionic', display: '6.1" Super Retina XDR', camera: '12MP Dual', battery: '3279 mAh', storage: '128GB, 256GB, 512GB', weight: '172g' },
    },
    // ── iPhone 13 Series ──────────────────────────────────────────
    {
        name: 'iPhone 13 Pro Max', variant: 'Pro Max', series: 13, year: 2021,
        price: 699, oldPrice: 1099, badge: 'SALE', featured: true, inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-7inch-sierrablue?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#6B8FA8', name: 'Sierra Blue' }, { hex: '#FAE7CF', name: 'Gold' },
            { hex: '#1C1C1E', name: 'Graphite' }, { hex: '#C4C4BE', name: 'Silver' }, { hex: '#4A7C6F', name: 'Alpine Green' },
        ],
        specs: { chip: 'A15 Bionic', display: '6.7" Super Retina XDR', camera: '12MP Triple', battery: '4352 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '238g' },
    },
    {
        name: 'iPhone 13 Pro', variant: 'Pro', series: 13, year: 2021,
        price: 599, oldPrice: 999, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-pro-finish-select-202207-6-1inch-sierrablue?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#6B8FA8', name: 'Sierra Blue' }, { hex: '#FAE7CF', name: 'Gold' },
            { hex: '#1C1C1E', name: 'Graphite' }, { hex: '#C4C4BE', name: 'Silver' }, { hex: '#4A7C6F', name: 'Alpine Green' },
        ],
        specs: { chip: 'A15 Bionic', display: '6.1" Super Retina XDR', camera: '12MP Triple', battery: '3095 mAh', storage: '128GB, 256GB, 512GB, 1TB', weight: '204g' },
    },
    {
        name: 'iPhone 13 mini', variant: 'mini', series: 13, year: 2021,
        price: 449, oldPrice: 699, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-5-4inch-pink?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#2E5A8A', name: 'Blue' },
            { hex: '#1C1C1E', name: 'Midnight' }, { hex: '#EF5B3A', name: '(PRODUCT)RED' },
            { hex: '#E8E8DC', name: 'Starlight' }, { hex: '#4A7C6F', name: 'Green' },
        ],
        specs: { chip: 'A15 Bionic', display: '5.4" Super Retina XDR', camera: '12MP Dual', battery: '2438 mAh', storage: '128GB, 256GB, 512GB', weight: '141g' },
    },
    {
        name: 'iPhone 13', variant: null, series: 13, year: 2021,
        price: 499, oldPrice: 799, badge: 'SALE', inStock: true,
        images: [
            'https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-13-finish-select-202207-6-1inch-pink?wid=400&hei=400&fmt=p-jpg',
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
            'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400&h=400&fit=crop',
        ],
        colors: [
            { hex: '#F2C4CE', name: 'Pink' }, { hex: '#2E5A8A', name: 'Blue' },
            { hex: '#1C1C1E', name: 'Midnight' }, { hex: '#EF5B3A', name: '(PRODUCT)RED' },
            { hex: '#E8E8DC', name: 'Starlight' }, { hex: '#4A7C6F', name: 'Green' },
        ],
        specs: { chip: 'A15 Bionic', display: '6.1" Super Retina XDR', camera: '12MP Dual', battery: '3227 mAh', storage: '128GB, 256GB, 512GB', weight: '174g' },
    },
];

/* ================================================================
   USER SEED DATA
================================================================ */
const USERS = [
    {
        name: process.env.ADMIN_NAME || 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@phoneez.com',
        password: process.env.ADMIN_PASSWORD || 'Admin@phoneez123',
        role: 'admin',
    },
    {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'Customer@123',
        role: 'customer',
    },
    {
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password: 'Customer@123',
        role: 'customer',
    },
];

/* ================================================================
   SEED FUNCTION
================================================================ */
async function seed() {
    const args = process.argv.slice(2);
    const clear = args.includes('--clear');
    const force = args.includes('--force');

    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/phoneez';

    try {
        await mongoose.connect(uri);
        logger.info('✅  Connected to MongoDB');

        // ── Optionally wipe all collections ───────────────────────
        if (clear) {
            logger.info('🗑️   Clearing all collections…');
            await Promise.all([
                Product.deleteMany({}),
                User.deleteMany({}),
                Order.deleteMany({}),
                Review.deleteMany({}),
            ]);
            logger.info('   Collections cleared');
        }

        // ── Check if already seeded ────────────────────────────────
        const existingCount = await Product.countDocuments();
        if (existingCount > 0 && !force && !clear) {
            logger.info(`⚠️   Database already has ${existingCount} products. Use --force to re-seed or --clear to wipe first.`);
            process.exit(0);
        }

        // ── Seed products ──────────────────────────────────────────
        logger.info('📱  Seeding products…');
        const products = await Product.insertMany(PRODUCTS);
        logger.info(`   ✓ ${products.length} products inserted`);

        // ── Seed users ────────────────────────────────────────────
        logger.info('👤  Seeding users…');
        let usersSeeded = 0;
        for (const userData of USERS) {
            const exists = await User.findOne({ email: userData.email });
            if (!exists) {
                await User.create(userData);
                usersSeeded++;
            }
        }
        logger.info(`   ✓ ${usersSeeded} users inserted`);

        // ── Seed sample reviews ────────────────────────────────────
        const customers = await User.find({ role: 'customer' });
        if (customers.length >= 1) {
            logger.info('⭐  Seeding sample reviews…');
            const sampleReviews = [
                { product: products[0]._id, user: customers[0]._id, rating: 5, title: 'Incredible camera', body: 'The 200MP camera is absolutely stunning. Night mode is unreal.' },
                { product: products[1]._id, user: customers[0]._id, rating: 5, title: 'Best iPhone ever', body: 'Upgraded from the 15 Pro and the difference is night and day.' },
                { product: products[4]._id, user: customers[0]._id, rating: 4, title: 'Great value', body: 'Still a powerhouse, especially now that the price has dropped.' },
            ];
            // Use upsert to avoid duplicate key errors on re-seed
            for (const r of sampleReviews) {
                await Review.findOneAndUpdate(
                    { product: r.product, user: r.user },
                    r,
                    { upsert: true, new: true }
                );
            }
            logger.info(`   ✓ ${sampleReviews.length} reviews seeded`);
        }

        logger.info('\n🎉  Seed complete!');
        logger.info(`   Products : ${products.length}`);
        logger.info(`   Admin    : ${process.env.ADMIN_EMAIL || 'admin@phoneez.com'}`);
        logger.info(`   Password : ${process.env.ADMIN_PASSWORD || 'Admin@phoneez123'}`);

    } catch (err) {
        logger.error(`Seed failed: ${err.message}`);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
    }
}

seed();