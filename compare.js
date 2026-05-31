/**
 * ================================================================
 * COMPARE.JS — iPhone Comparison Module
 * ================================================================
 * Handles the "Compare Models" section:
 *   - Up to 3 phones can be added to comparison slots
 *   - Each slot shows a mini card (image, name, price)
 *   - When ≥ 2 slots are filled, a detailed spec table renders
 *   - Cards in the product grid show a ⊕ compare toggle button
 *   - Compare state persists in sessionStorage for the session
 *
 * The spec table rows are defined in COMPARE_SPEC_ROWS —
 * easy to add new rows without touching render logic.
 * ================================================================
 */

// ----------------------------------------------------------------
// COMPARE STATE — array of up to 3 product IDs
// ----------------------------------------------------------------
let compareIds = [];

// ----------------------------------------------------------------
// SPEC ROWS DEFINITION
// Each entry: [label, extractor function]
// The extractor receives a product object and returns display text.
// ----------------------------------------------------------------
const COMPARE_SPEC_ROWS = [
  ['Price',        p => `$${p.price.toLocaleString()}`],
  ['Chip',         p => p.chip],
  ['Display',      p => p.display],
  ['Camera',       p => p.camera],
  ['Battery',      p => p.battery],
  ['Storage',      p => p.storage],
  ['Weight',       p => p.weight],
  ['Release Year', p => p.year],
];

// ----------------------------------------------------------------
// MAX COMPARE SLOTS
// ----------------------------------------------------------------
const MAX_COMPARE = 3;

// ----------------------------------------------------------------
// SESSION PERSISTENCE
// Store compare IDs in sessionStorage so they survive page scroll
// but reset when the tab is closed.
// ----------------------------------------------------------------
const COMPARE_KEY = 'phoneez_compare';

function loadCompare() {
  try {
    const raw = sessionStorage.getItem(COMPARE_KEY);
    compareIds = raw ? JSON.parse(raw) : [];
  } catch {
    compareIds = [];
  }
}

function saveCompare() {
  sessionStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
}

// ================================================================
// PUBLIC API — TOGGLE
// ================================================================

/**
 * Toggle a product in the compare list.
 * If already added → removes it.
 * If not added and slots available → adds it.
 *
 * @param {number} productId
 * @returns {boolean} true if the product is NOW in the compare list
 */
function toggleCompare(productId) {
  const idx = compareIds.indexOf(productId);

  if (idx !== -1) {
    // Already in list — remove it
    compareIds.splice(idx, 1);
    saveCompare();
    renderCompareSlots();
    renderCompareTable();
    return false;
  }

  if (compareIds.length >= MAX_COMPARE) {
    showToast(`Max ${MAX_COMPARE} phones in compare. Remove one first.`, 'error');
    return false;
  }

  // Add to list
  compareIds.push(productId);
  saveCompare();
  renderCompareSlots();
  renderCompareTable();

  // Scroll to compare section so user sees the slot fill
  if (compareIds.length === 1) {
    // First add — subtle hint (don't hard-scroll)
    showToast('Phone added to compare. Add another to compare!', '');
  }

  return true;
}

// ================================================================
// RENDER — SLOTS
// ================================================================

/**
 * Re-renders all 3 compare slots based on current compareIds.
 * Empty slots show a "+" prompt.
 * Filled slots show a mini phone card.
 */
function renderCompareSlots() {
  const slotEls = document.querySelectorAll('.compare-slot');

  slotEls.forEach((slotEl, slotIndex) => {
    const productId = compareIds[slotIndex];

    if (!productId) {
      // ── EMPTY SLOT ──
      slotEl.classList.remove('filled');
      slotEl.innerHTML = `
        <div class="slot-empty">
          <span>+</span>
          <p>Add iPhone</p>
        </div>
      `;
      // Clicking empty slot scrolls to catalog with a hint
      slotEl.onclick = () => {
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
        showToast('Tap ⊕ on any iPhone to add it here', '');
      };
      slotEl.setAttribute('tabindex', '0');
      slotEl.setAttribute('aria-label', `Compare slot ${slotIndex + 1}, empty — click to browse phones`);

    } else {
      // ── FILLED SLOT ──
      const p = window.PhoneezDB.findById(productId);
      if (!p) return;

      slotEl.classList.add('filled');
      slotEl.onclick = null; // disable click-to-browse on filled slot
      slotEl.setAttribute('tabindex', '-1');
      slotEl.setAttribute('aria-label', `${p.name} in compare slot ${slotIndex + 1}`);

      slotEl.innerHTML = `
        <!-- Remove button -->
        <button
          class="slot-remove"
          data-remove-id="${p.id}"
          aria-label="Remove ${p.name} from compare"
          title="Remove"
        >✕</button>

        <div class="slot-content">
          <img
            src="${p.images[0]}"
            alt="${p.name}"
            loading="lazy"
            onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=200&h=200&fit=crop'"
          />
          <p class="slot-name">${p.name}</p>
          <p class="slot-price">from $${p.price.toLocaleString()}</p>
        </div>
      `;

      // Remove button listener
      slotEl.querySelector('[data-remove-id]').addEventListener('click', e => {
        e.stopPropagation();
        const id = parseInt(e.target.dataset.removeId);
        removeFromCompare(id);
      });
    }
  });
}

// ================================================================
// RENDER — SPEC TABLE
// ================================================================

/**
 * Build and show the comparison table when ≥ 2 phones are selected.
 * Hides it when < 2.
 */
function renderCompareTable() {
  const tableWrap = document.getElementById('compareTableWrap');
  const table     = document.getElementById('compareTable');

  if (compareIds.length < 2) {
    // Hide table — not enough phones to compare
    tableWrap.hidden = true;
    return;
  }

  // Fetch product objects for all selected IDs
  const products = compareIds
    .map(id => window.PhoneezDB.findById(id))
    .filter(Boolean); // safety filter

  if (products.length < 2) {
    tableWrap.hidden = true;
    return;
  }

  // ── Build thead ──────────────────────────────────────────────
  // First column is the "Spec" label column; remaining are phones
  const theadHTML = `
    <thead>
      <tr>
        <th scope="col">Spec</th>
        ${products.map(p => `
          <th scope="col">
            <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
              <img
                src="${p.images[0]}"
                alt="${p.name}"
                style="width:60px;height:60px;object-fit:contain;border-radius:8px;background:rgba(255,255,255,0.1);padding:4px;"
                onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=100&h=100&fit=crop'"
              />
              ${p.name}
            </div>
          </th>
        `).join('')}
      </tr>
    </thead>
  `;

  // ── Build tbody rows ─────────────────────────────────────────
  const tbodyHTML = `
    <tbody>
      ${COMPARE_SPEC_ROWS.map(([label, extractor]) => {
        // Get the value for each product
        const values = products.map(p => extractor(p));

        // Highlight the best value in price row (lowest = best)
        // and in other rows where comparison makes sense
        const isPrice = label === 'Price';
        let bestIdx = -1;

        if (isPrice) {
          // Best price = lowest
          const nums = products.map(p => p.price);
          bestIdx = nums.indexOf(Math.min(...nums));
        }

        return `
          <tr>
            <td>${label}</td>
            ${values.map((val, i) => `
              <td style="${i === bestIdx ? 'color:var(--green);font-weight:800;' : ''}">
                ${val}
                ${i === bestIdx && isPrice ? ' ✓' : ''}
              </td>
            `).join('')}
          </tr>
        `;
      }).join('')}

      <!-- Action row: Add to Cart buttons for each phone -->
      <tr>
        <td>Action</td>
        ${products.map(p => `
          <td>
            <button
              class="btn btn-primary btn-sm"
              onclick="window.CartModule&&window.CartModule.addItem(${p.id});showToast('${p.name} added!','success');"
              style="margin:0 auto;"
            >Add to Cart</button>
          </td>
        `).join('')}
      </tr>
    </tbody>
  `;

  table.innerHTML = theadHTML + tbodyHTML;
  tableWrap.hidden = false;

  // Smooth scroll to table
  setTimeout(() => {
    table.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 100);
}

// ================================================================
// HELPERS
// ================================================================

/**
 * Remove a product from compare by ID.
 * Also updates the compare button on the product card if visible.
 * @param {number} productId
 */
function removeFromCompare(productId) {
  compareIds = compareIds.filter(id => id !== productId);
  saveCompare();
  renderCompareSlots();
  renderCompareTable();

  // Update card compare button in the product grid
  const cardBtn = document.querySelector(`.card-compare-btn[data-id="${productId}"]`);
  if (cardBtn) {
    cardBtn.classList.remove('active');
    cardBtn.textContent = '⊕';
    cardBtn.title = 'Add to compare';
  }
}

/**
 * Clear all compare slots.
 */
function clearCompare() {
  compareIds = [];
  saveCompare();
  renderCompareSlots();
  renderCompareTable();

  // Reset all card compare buttons in the grid
  document.querySelectorAll('.card-compare-btn.active').forEach(btn => {
    btn.classList.remove('active');
    btn.textContent = '⊕';
    btn.title = 'Add to compare';
  });

  showToast('Comparison cleared', '');
}

/**
 * Get list of currently compared product IDs.
 * Used by catalog.js to sync card button states after re-render.
 * @returns {number[]}
 */
function getCompareIds() {
  return [...compareIds];
}

// ================================================================
// INIT
// ================================================================
function initCompare() {
  // Restore compare state from session
  loadCompare();
  renderCompareSlots();
  renderCompareTable();

  // "Clear Comparison" button
  const clearBtn = document.getElementById('clearCompare');
  if (clearBtn) clearBtn.addEventListener('click', clearCompare);
}

// ================================================================
// BOOTSTRAP
// ================================================================
document.addEventListener('DOMContentLoaded', initCompare);

// Expose public API
window.CompareModule = {
  toggle:    toggleCompare,
  remove:    removeFromCompare,
  clear:     clearCompare,
  getIds:    getCompareIds,
  render:    renderCompareSlots
};
