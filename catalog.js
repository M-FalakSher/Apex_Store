/**
 * ================================================================
 * CATALOG.JS — Product Grid Renderer & Filter Logic
 * ================================================================
 * Responsible for:
 *   - Rendering product cards from DB data
 *   - Handling pill filter clicks (by series)
 *   - Handling sort dropdown changes
 *   - Handling live search input
 *   - Image gallery (4 images per card with dot navigation)
 *   - Quick view modal
 *   - Connecting "Add to Cart" → cart.js
 *   - Connecting "Compare" → compare.js
 * ================================================================
 */

// ----------------------------------------------------------------
// STATE — tracks current filter/sort/search state
// ----------------------------------------------------------------
const CatalogState = {
    filter: 'all',   // 'all' | '13' | '14' | '15' | '16' | '17'
    sort: 'newest',
    search: ''
};

// ----------------------------------------------------------------
// DOM REFERENCES — cached once on init for performance
// ----------------------------------------------------------------
const Grid = document.getElementById('productGrid');
const CountEl = document.getElementById('productCount');
const EmptyState = document.getElementById('emptyState');
const SortSelect = document.getElementById('sortSelect');
const SearchInput = document.getElementById('searchInput');

// ----------------------------------------------------------------
// INIT — called after DOM + DB are ready
// ----------------------------------------------------------------
function initCatalog() {
    renderGrid();
    attachFilterListeners();
    attachSortListener();
    attachSearchListener();
    attachFooterFilterLinks();
}

// ================================================================
// RENDER — builds and injects all product cards into the grid
// ================================================================
function renderGrid() {
    // Query the in-memory DB with current state
    let query = window.PhoneezDB.select();

    // Apply series filter (WHERE series = X)
    if (CatalogState.filter !== 'all') {
        query = query.where('series', parseInt(CatalogState.filter));
    }

    // Apply search term
    if (CatalogState.search) {
        query = query.search(CatalogState.search);
    }

    // Apply sort (ORDER BY)
    query = query.orderBy(CatalogState.sort);

    const products = query.get();
    const total = query.count();

    // Update product count label
    CountEl.textContent = `${total} phone${total !== 1 ? 's' : ''}`;

    // Show empty state if no results
    if (total === 0) {
        Grid.innerHTML = '';
        EmptyState.hidden = false;
        return;
    }

    EmptyState.hidden = true;

    // Build card HTML string for all products at once (fast batch insert)
    const html = products.map(product => buildCardHTML(product)).join('');
    Grid.innerHTML = html;

    // Attach event listeners to dynamically created card elements
    attachCardListeners();
}

// ================================================================
// BUILD CARD HTML — returns HTML string for one product card
// ================================================================
function buildCardHTML(p) {
    // --- Badge markup ---
    const badgeMap = {
        'NEW': 'badge-new',
        'PRO': 'badge-pro',
        'SALE': 'badge-sale',
        'REFURB': 'badge-refurb'
    };

    const badgeHTML = p.badge
        ? `<div class="card-badges"><span class="badge ${badgeMap[p.badge] || 'badge-new'}">${p.badge}</span></div>`
        : '';

    // --- 4 Gallery images (src + fallback to placeholder) ---
    // Each image is lazy-loaded for performance
    const imagesHTML = p.images.map((src, i) => `
    <img
      class="gallery-img"
      src="${src}"
      alt="${p.name} - view ${i + 1}"
      loading="lazy"
      onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop'"
    />
  `).join('');

    // --- Gallery navigation dots (one per image) ---
    const dotsHTML = p.images.map((_, i) =>
        `<button class="gallery-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="View image ${i + 1}"></button>`
    ).join('');

    // --- Color swatches ---
    const colorsHTML = p.colors.slice(0, 5).map((hex, i) => `
    <button
      class="color-swatch ${i === 0 ? 'active' : ''}"
      style="background-color: ${hex}; border-color: ${i === 0 ? '#1A2A3A' : ''}"
      data-color-index="${i}"
      title="${p.color_names[i]}"
      aria-label="${p.color_names[i]}"
    ></button>
  `).join('');

    // --- Price display (with optional old/sale price) ---
    const priceHTML = p.old_price
        ? `<span class="old-price">$${p.old_price.toLocaleString()}</span>$${p.price.toLocaleString()}`
        : `$${p.price.toLocaleString()}`;

    // --- Key specs to display as pills ---
    const specPills = [
        p.chip,
        p.display.split('"')[0] + '"',    // just the size e.g. "6.9""
        p.camera.split(' ')[0] + ' cam'   // e.g. "200MP cam"
    ].map(s => `<span class="spec-pill">${s}</span>`).join('');

    // --- Full card HTML ---
    return `
    <article
      class="product-card"
      role="listitem"
      data-product-id="${p.id}"
      data-series="${p.series}"
    >
      ${badgeHTML}

      <!-- Compare toggle button (top-right) -->
      <button
        class="card-compare-btn"
        data-id="${p.id}"
        title="Add to compare"
        aria-label="Add ${p.name} to compare"
      >⊕</button>

      <!-- ─── Image Gallery ─── -->
      <div class="card-gallery" data-gallery>
        <div class="gallery-images" data-gallery-track>
          ${imagesHTML}
        </div>

        <!-- Left/right arrows (visible on hover via CSS) -->
        <button class="gallery-arrow gallery-arrow-prev" data-prev aria-label="Previous image">‹</button>
        <button class="gallery-arrow gallery-arrow-next" data-next aria-label="Next image">›</button>

        <!-- Dot indicators -->
        <div class="gallery-dots" role="group" aria-label="Image gallery navigation">
          ${dotsHTML}
        </div>
      </div>

      <!-- ─── Card Body ─── -->
      <div class="card-body">
        <p class="card-series">iPhone ${p.series} Series · ${p.year}</p>
        <h3 class="card-name">${p.name}</h3>

        <div class="card-specs">${specPills}</div>

        <div class="card-colors" aria-label="Color options">${colorsHTML}</div>

        <div class="card-footer">
          <div class="card-price">${priceHTML}</div>
          <div class="card-actions">
            <button
              class="btn-quick-view"
              data-quick-view="${p.id}"
              aria-label="Quick view ${p.name}"
            >View</button>
            <button
              class="btn-add-cart"
              data-add-cart="${p.id}"
              aria-label="Add ${p.name} to cart"
            >Add to Cart</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

// ================================================================
// CARD LISTENERS — attach after cards are injected into DOM
// ================================================================
function attachCardListeners() {

    // ── Gallery: prev/next arrows ──────────────────────────────────
    Grid.querySelectorAll('[data-gallery]').forEach(gallery => {
        const track = gallery.querySelector('[data-gallery-track]');
        const dots = gallery.querySelectorAll('.gallery-dot');
        const total = dots.length; // always 4
        let current = 0;

        /**
         * Navigate to a specific image index.
         * Updates: CSS transform on track, active dot styling.
         * @param {number} idx - target image index (0–3)
         */
        function goTo(idx) {
            // Clamp index within bounds
            current = ((idx % total) + total) % total;
            // Slide the track by translating X
            track.style.transform = `translateX(-${current * 100}%)`;
            // Update dot states
            dots.forEach((d, i) => {
                d.classList.toggle('active', i === current);
            });
        }

        // Arrow buttons
        const prevBtn = gallery.querySelector('[data-prev]');
        const nextBtn = gallery.querySelector('[data-next]');
        if (prevBtn) prevBtn.addEventListener('click', e => { e.stopPropagation(); goTo(current - 1); });
        if (nextBtn) nextBtn.addEventListener('click', e => { e.stopPropagation(); goTo(current + 1); });

        // Dot buttons
        dots.forEach((dot, i) => {
            dot.addEventListener('click', e => { e.stopPropagation(); goTo(i); });
        });

        // Touch swipe support for mobile
        let touchStartX = 0;
        gallery.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
        gallery.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
        });
    });

    // ── Add to Cart buttons ────────────────────────────────────────
    Grid.querySelectorAll('[data-add-cart]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.addCart);
            // Delegate to cart.js
            if (window.CartModule) {
                window.CartModule.addItem(id);
            }
            // Visual feedback — bounce animation
            btn.textContent = '✓ Added';
            btn.style.background = '#00C48C';
            setTimeout(() => {
                btn.textContent = 'Add to Cart';
                btn.style.background = '';
            }, 1400);
        });
    });

    // ── Quick View buttons ─────────────────────────────────────────
    Grid.querySelectorAll('[data-quick-view]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.quickView);
            openQuickView(id);
        });
    });

    // ── Compare toggle buttons ─────────────────────────────────────
    Grid.querySelectorAll('.card-compare-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            if (window.CompareModule) {
                const added = window.CompareModule.toggle(id);
                // Update button appearance
                btn.classList.toggle('active', added);
                btn.textContent = added ? '✓' : '⊕';
                btn.title = added ? 'Remove from compare' : 'Add to compare';
                btn.setAttribute('aria-label', added
                    ? `Remove from compare`
                    : `Add to compare`
                );
            }
        });
    });

    // ── Color swatch clicks ────────────────────────────────────────
    Grid.querySelectorAll('.card-colors').forEach(swatchGroup => {
        swatchGroup.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', () => {
                // Remove active from siblings
                swatchGroup.querySelectorAll('.color-swatch').forEach(s => {
                    s.classList.remove('active');
                    s.style.borderColor = '';
                });
                swatch.classList.add('active');
                swatch.style.borderColor = '#1A2A3A';
            });
        });
    });

    // Sync compare button states for any products already in compare list
    if (window.CompareModule) {
        const compareIds = window.CompareModule.getIds();
        compareIds.forEach(id => {
            const btn = Grid.querySelector(`.card-compare-btn[data-id="${id}"]`);
            if (btn) {
                btn.classList.add('active');
                btn.textContent = '✓';
            }
        });
    }
}

// ================================================================
// QUICK VIEW MODAL
// ================================================================
/**
 * Opens the quick view modal for a given product ID.
 * Builds a detailed view with full spec table and all 4 images.
 * @param {number} id - product ID from DB
 */
function openQuickView(id) {
    const p = window.PhoneezDB.findById(id);
    if (!p) return;

    const overlay = document.getElementById('modalOverlay');
    const content = document.getElementById('modalContent');

    // Build 4 thumbnails for the modal gallery
    const thumbsHTML = p.images.map((src, i) => `
    <img
      src="${src}"
      alt="${p.name} view ${i + 1}"
      class="modal-thumb ${i === 0 ? 'active' : ''}"
      data-thumb="${i}"
      loading="lazy"
      onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop'"
    />
  `).join('');

    // Spec rows for the detailed table
    const specs = [
        ['Chip', p.chip],
        ['Display', p.display],
        ['Camera', p.camera],
        ['Battery', p.battery],
        ['Storage', p.storage],
        ['Weight', p.weight],
        ['Year', p.year],
    ];

    const specsHTML = specs.map(([label, val]) => `
    <tr><td>${label}</td><td>${val}</td></tr>
  `).join('');

    const priceHTML = p.old_price
        ? `<span class="old-price">$${p.old_price.toLocaleString()}</span> $${p.price.toLocaleString()}`
        : `$${p.price.toLocaleString()}`;

    // Color swatches
    const colorsHTML = p.colors.map((hex, i) => `
    <button class="color-swatch ${i === 0 ? 'active' : ''}" style="background:${hex}" title="${p.color_names[i]}" aria-label="${p.color_names[i]}"></button>
  `).join('');

    content.innerHTML = `
    <div class="modal-layout">
      <!-- Gallery column -->
      <div>
        <div class="modal-main-img-wrap">
          <img
            id="modalMainImg"
            src="${p.images[0]}"
            alt="${p.name}"
            style="width:100%;aspect-ratio:1;object-fit:contain;background:var(--off-white);border-radius:var(--r-lg);padding:2rem;"
            onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400&h=400&fit=crop'"
          />
        </div>
        <!-- Thumbnail strip -->
        <div class="modal-thumbs" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          ${thumbsHTML}
        </div>
      </div>

      <!-- Info column -->
      <div class="modal-info">
        <p class="card-series" style="margin-bottom:4px;">iPhone ${p.series} · ${p.year}</p>
        <h2 id="modalTitle" class="card-name" style="font-size:1.5rem;margin-bottom:8px;">${p.name}</h2>

        <div class="card-price" style="font-size:1.4rem;margin-bottom:16px;">${priceHTML}</div>

        <!-- Color selector -->
        <p style="font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-light);margin-bottom:8px;">Color</p>
        <div class="card-colors" style="margin-bottom:20px;">${colorsHTML}</div>

        <!-- Spec table -->
        <table class="modal-specs-table">
          <tbody>${specsHTML}</tbody>
        </table>

        <!-- Actions -->
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;">
          <button
            class="btn btn-primary"
            onclick="window.CartModule&&window.CartModule.addItem(${p.id});showToast('${p.name} added to cart!','success');closeModal();"
          >Add to Cart — $${p.price.toLocaleString()}</button>
          <button
            class="btn btn-ghost"
            onclick="closeModal()"
          >Close</button>
        </div>
      </div>
    </div>
  `;

    // Wire thumbnail clicks to update main image
    content.querySelectorAll('.modal-thumb').forEach(thumb => {
        // Style thumbnails inline
        Object.assign(thumb.style, {
            width: '64px', height: '64px',
            objectFit: 'contain', padding: '6px',
            background: 'var(--off-white)',
            borderRadius: 'var(--r-md)',
            cursor: 'pointer',
            border: '2px solid transparent',
            transition: 'border-color .15s'
        });

        thumb.addEventListener('click', () => {
            document.getElementById('modalMainImg').src = thumb.src;
            content.querySelectorAll('.modal-thumb').forEach(t => t.style.borderColor = 'transparent');
            thumb.style.borderColor = 'var(--navy)';
        });
    });

    // Set first thumb border
    const firstThumb = content.querySelector('.modal-thumb');
    if (firstThumb) firstThumb.style.borderColor = 'var(--navy)';

    // Show the overlay
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus trap — move focus to close button
    setTimeout(() => {
        const closeBtn = document.getElementById('modalClose');
        if (closeBtn) closeBtn.focus();
    }, 100);
}

/**
 * Close the quick view modal.
 * Exported globally so inline onclick handlers can call it.
 */
function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// ================================================================
// FILTER LISTENERS
// ================================================================
function attachFilterListeners() {
    const pills = document.querySelectorAll('.pill[data-filter]');

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            // Update active pill styling
            pills.forEach(p => {
                p.classList.remove('active');
                p.setAttribute('aria-pressed', 'false');
            });
            pill.classList.add('active');
            pill.setAttribute('aria-pressed', 'true');

            // Update state and re-render
            CatalogState.filter = pill.dataset.filter;
            renderGrid();

            // Scroll to catalog grid smoothly
            document.getElementById('catalogMain').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

// ================================================================
// SORT LISTENER
// ================================================================
function attachSortListener() {
    SortSelect.addEventListener('change', () => {
        CatalogState.sort = SortSelect.value;
        renderGrid();
    });
}

// ================================================================
// SEARCH LISTENER — debounced for performance
// ================================================================
function attachSearchListener() {
    if (!SearchInput) return;

    let debounceTimer;

    SearchInput.addEventListener('input', () => {
        // Debounce: wait 250ms after user stops typing before re-rendering
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            CatalogState.search = SearchInput.value.trim();
            CatalogState.filter = 'all'; // Reset series filter on search

            // Reset pill UI too
            document.querySelectorAll('.pill[data-filter]').forEach(p => {
                p.classList.toggle('active', p.dataset.filter === 'all');
                p.setAttribute('aria-pressed', p.dataset.filter === 'all' ? 'true' : 'false');
            });

            renderGrid();
        }, 250);
    });
}

// ================================================================
// FOOTER NAV LINKS — clicking series links in footer filters grid
// ================================================================
function attachFooterFilterLinks() {
    document.querySelectorAll('[data-filter-nav]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const series = link.dataset.filterNav;
            CatalogState.filter = series;

            // Activate matching pill
            document.querySelectorAll('.pill[data-filter]').forEach(p => {
                const active = p.dataset.filter === series;
                p.classList.toggle('active', active);
                p.setAttribute('aria-pressed', active ? 'true' : 'false');
            });

            renderGrid();

            // Scroll to catalog
            document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ================================================================
// GLOBAL HELPERS (called from inline HTML)
// ================================================================

/**
 * Reset filter to show all phones.
 * Called by the "Show All" button in empty state.
 */
function resetFilter() {
    CatalogState.filter = 'all';
    CatalogState.search = '';
    if (SearchInput) SearchInput.value = '';

    document.querySelectorAll('.pill[data-filter]').forEach(p => {
        const active = p.dataset.filter === 'all';
        p.classList.toggle('active', active);
        p.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    renderGrid();
}

/**
 * Scroll to a section by selector.
 * Used in cart empty state CTA.
 * @param {string} selector - CSS selector
 */
function scrollToSection(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ================================================================
// BOOTSTRAP — Run initCatalog after DOM is ready
// ================================================================
document.addEventListener('DOMContentLoaded', initCatalog);

// Expose globals needed by other modules
window.CatalogModule = {
    renderGrid,
    openQuickView,
    closeModal,
    resetFilter
};