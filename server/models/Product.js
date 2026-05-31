/**
 * ================================================================
 * server/models/Product.js — iPhone Product Schema
 * ================================================================
 * Represents a single iPhone model in the store.
 *
 * Key design decisions:
 *  - `slug` is auto-generated from `name` on save (unique URL)
 *  - `images` is an array (up to 4) of URL strings
 *  - `colors` is an array of sub-documents { hex, name }
 *  - `specs` is a sub-document so we can query individual fields
 *  - `price` + `oldPrice` enables sale badge display
 *  - `series` (number) enables fast series-filter queries
 *  - Index on `series`, `price`, `slug` for common query patterns
 * ================================================================
 */

const mongoose = require('mongoose');
const slugify = require('slugify');

/* ── Color sub-schema ─────────────────────────────────────────── */
const colorSchema = new mongoose.Schema({
    hex: { type: String, required: true, match: /^#[0-9A-Fa-f]{6}$/ },
    name: { type: String, required: true, trim: true },
}, { _id: false }); // no separate _id per color

/* ── Specs sub-schema ─────────────────────────────────────────── */
const specsSchema = new mongoose.Schema({
    chip: { type: String, required: true, trim: true },  // e.g. "A19 Pro"
    display: { type: String, required: true, trim: true },  // e.g. '6.9" Super Retina XDR'
    camera: { type: String, required: true, trim: true },  // e.g. "200MP Triple"
    battery: { type: String, required: true, trim: true },  // e.g. "5100 mAh"
    storage: { type: String, required: true, trim: true },  // e.g. "128GB, 256GB, 512GB"
    weight: { type: String, required: true, trim: true },  // e.g. "227g"
}, { _id: false });

/* ── Main Product schema ──────────────────────────────────────── */
const productSchema = new mongoose.Schema(
    {
        // ── Identity ─────────────────────────────────────────────
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        slug: {
            type: String,
            unique: true,
            index: true,
        },
        variant: {
            type: String,
            enum: ['Pro Max', 'Pro', 'Plus', 'mini', null],
            default: null,
        },

        // ── Series & Year ─────────────────────────────────────────
        series: {
            type: Number,
            required: [true, 'iPhone series is required'],
            min: [13, 'Minimum supported series is 13'],
            max: [20, 'Maximum supported series is 20'],
            index: true,
        },
        year: {
            type: Number,
            required: true,
            min: 2021,
        },

        // ── Pricing ───────────────────────────────────────────────
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        oldPrice: {
            type: Number,
            default: null,
            min: 0,
        },

        // ── Media ─────────────────────────────────────────────────
        images: {
            type: [String],
            validate: {
                validator: v => v.length >= 1 && v.length <= 4,
                message: 'Products must have between 1 and 4 images',
            },
        },

        // ── Colors ────────────────────────────────────────────────
        colors: {
            type: [colorSchema],
            validate: {
                validator: v => v.length >= 1 && v.length <= 8,
                message: 'Products must have 1–8 color options',
            },
        },

        // ── Technical Specs ───────────────────────────────────────
        specs: {
            type: specsSchema,
            required: [true, 'Product specs are required'],
        },

        // ── Merchandising ─────────────────────────────────────────
        badge: {
            type: String,
            enum: ['NEW', 'PRO', 'SALE', 'REFURB', null],
            default: null,
        },
        featured: { type: Boolean, default: false },
        inStock: { type: Boolean, default: true },

        // ── Stock count (for inventory management) ────────────────
        stockCount: {
            type: Number,
            default: 100,
            min: 0,
        },

        // ── Ratings (computed from reviews) ───────────────────────
        ratingsAverage: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
            set: v => Math.round(v * 10) / 10, // always store 1 decimal
        },
        ratingsCount: { type: Number, default: 0 },
    },
    {
        // ── Schema options ────────────────────────────────────────
        timestamps: true,  // adds createdAt + updatedAt automatically
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

/* ── Indexes for common query patterns ───────────────────────── */
productSchema.index({ price: 1 });
productSchema.index({ series: 1, price: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ badge: 1 });
// Text index for search: db.products.find({ $text: { $search: "pro max" } })
productSchema.index(
    { name: 'text', 'specs.chip': 'text', 'specs.display': 'text' },
    { name: 'ProductTextIndex' }
);

/* ── Virtual: discountPercent ─────────────────────────────────── */
productSchema.virtual('discountPercent').get(function () {
    if (!this.oldPrice || this.oldPrice <= this.price) return 0;
    return Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
});

/* ── Pre-save hook: auto-generate slug ───────────────────────── */
productSchema.pre('save', async function (next) {
    // Only regenerate slug when name changes
    if (!this.isModified('name')) return next();

    let baseSlug = slugify(this.name, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 0;

    // Ensure uniqueness by appending a counter if slug exists
    while (await mongoose.model('Product').findOne({ slug, _id: { $ne: this._id } })) {
        counter++;
        slug = `${baseSlug}-${counter}`;
    }

    this.slug = slug;
    next();
});

/* ── Static method: paginated search ─────────────────────────── */
productSchema.statics.search = async function ({
    series,
    search,
    sort = '-createdAt',
    page = 1,
    limit = 12,
    inStock,
} = {}) {
    // Build filter object dynamically
    const filter = {};
    if (series) filter.series = parseInt(series);
    if (inStock !== undefined) filter.inStock = inStock;
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { 'specs.chip': { $regex: search, $options: 'i' } },
            { 'specs.display': { $regex: search, $options: 'i' } },
        ];
    }

    // Sort map: query param → mongoose sort expression
    const sortMap = {
        'newest': '-year -createdAt',
        'price-asc': 'price',
        'price-desc': '-price',
        'name': 'name',
        'rating': '-ratingsAverage',
    };
    const sortExpr = sortMap[sort] || sortMap['newest'];

    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
        this.find(filter).sort(sortExpr).skip(skip).limit(limit).lean(),
        this.countDocuments(filter),
    ]);

    return { products, total, page, limit };
};

module.exports = mongoose.model('Product', productSchema);