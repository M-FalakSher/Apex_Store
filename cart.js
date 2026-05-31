/**
 * ================================================================
 * CART.JS — Shopping Cart Module
 * ================================================================
 * Manages all cart state, UI rendering, and user interactions.
 *
 * Features:
 *   - Add / remove / update quantity of items
 *   - Persists cart to localStorage so it survives page refreshes
 *   - Animates cart drawer open/close
 *   - Live subtotal calculation
 *   - Badge count on nav cart icon
 *   - Toast notifications on add/remove
 *
 * In production this would sync with a backend cart API
 * (e.g. POST /api/cart, DELETE /api/cart/:itemId)
 * ================================================================
 */

// ----------------------------------------------------------------
// CART STATE
// Stored as an array of cart-item objects:
// { id, name, price, image, color, qty, series }
// ----------------------------------------------------------------
let cartItems = [];

// ----------------------------------------------------------------
// DOM REFS — cached once
// ----------------------------------------------------------------
const CartDrawer = document.getElementById('cartDrawer');
const CartBody = document.getElementById('cartBody');
const CartEmpty = document.getElementById('cartEmpty');
const CartItemsList = document.getElementById('cartItemsList');
const CartFooter = document.getElementById('cartFooter');
const CartTotal = document.getElementById('cartTotal');
const CartCountEl = document.getElementById('cartCount');
const CartToggleBtn = document.getElementById('cartToggle');
const CartCloseBtn = document.getElementById('cartClose');
const CheckoutBtn = document.getElementById('checkoutBtn');
const Overlay = document.getElementById('overlay');

// ================================================================
// PERSISTENCE — save/load cart from localStorage
// In a real app: replace with API calls
// ================================================================

const CART_KEY = 'phoneez_cart_v1';

/**
 * Load cart from localStorage on page init.
 * Falls back to empty array if nothing saved or JSON is corrupt.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    cartItems = raw ? JSON.parse(raw) : [];
  } catch (e) {
    // Corrupt storage — start fresh
    console.warn('[Cart] Failed to load cart from localStorage:', e);
    cartItems = [];
  }
}

/**
 * Save current cartItems to localStorage.
 * Called after every mutation (add, remove, qty change).
 */
function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  } catch (e) {
    console.warn('[Cart] Failed to save cart:', e);
  }
}

// ================================================================
// CART CALCULATIONS
// ================================================================

/**
 * Total quantity of all items in the cart.
 * @returns {number}
 */
function getTotalQty() {
  return cartItems.reduce((sum, item) => sum + item.qty, 0);
}

/**
 * Subtotal price (sum of price × qty for all items).
 * @returns {number}
 */
function getSubtotal() {
  return cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

// ================================================================
// CART MUTATIONS
// ================================================================

/**
 * Add a product to the cart by its DB ID.
 * If already in cart, increments quantity.
 *
 * @param {number} productId - DB product ID
 * @param {string} [colorName] - selected color (optional)
 * @param {number} [qty=1] - quantity to add
 */
function addItem(productId, colorName, qty = 1) {
  const product = window.PhoneezDB.findById(productId);
  if (!product) {
    console.error('[Cart] Product not found:', productId);
    return;
  }

  // Check if already in cart (same id + color)
  const key = `${productId}-${colorName || product.color_names[0]}`;
  const existing = cartItems.find(i => i.key === key);

  if (existing) {
    // Increment quantity (cap at 5 per item for demo)
    if (existing.qty < 5) {
      existing.qty += qty;
    } else {
      showToast(`Max 5 units per item`, 'error');
      return;
    }
  } else {
    // New cart entry
    cartItems.push({
      key,
      id: productId,
      name: product.name,
      price: product.price,
      image: product.images[0],
      color: colorName || product.color_names[0],
      series: product.series,
      qty
    });
  }

  saveCart();
  updateCartUI();

  // Open drawer + show toast
  openCart();
  showToast(`${product.name} added to cart! 🛍️`, 'success');
}

/**
 * Remove an item completely from the cart.
 * @param {string} key - unique cart item key
 */
function removeItem(key) {
  const item = cartItems.find(i => i.key === key);
  cartItems = cartItems.filter(i => i.key !== key);
  saveCart();
  updateCartUI();
  if (item) showToast(`${item.name} removed`, '');
}

/**
 * Update quantity for a cart item.
 * If qty <= 0, removes the item.
 * @param {string} key - unique cart item key
 * @param {number} delta - +1 or -1
 */
function changeQty(key, delta) {
  const item = cartItems.find(i => i.key === key);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    removeItem(key);
  } else if (item.qty > 5) {
    item.qty = 5;
    showToast('Max 5 units per item', 'error');
  }

  saveCart();
  updateCartUI();
}

// ================================================================
// UI UPDATES — re-renders cart drawer contents
// ================================================================

/**
 * Full re-render of cart UI:
 *   - Badge count
 *   - Item list
 *   - Empty / filled state
 *   - Subtotal
 */
function updateCartUI() {
  const qty = getTotalQty();
  const total = getSubtotal();

  // --- Badge on nav icon ---
  CartCountEl.textContent = qty;
  CartCountEl.dataset.count = qty;
  CartCountEl.style.display = qty > 0 ? 'flex' : 'none';

  // --- Item list ---
  if (cartItems.length === 0) {
    // Empty state
    CartEmpty.style.display = 'flex';
    CartItemsList.style.display = 'none';
    CartFooter.hidden = true;
  } else {
    CartEmpty.style.display = 'none';
    CartItemsList.style.display = 'block';
    CartFooter.hidden = false;

    // Build item HTML
    CartItemsList.innerHTML = cartItems.map(item => buildCartItemHTML(item)).join('');

    // Attach qty button listeners (re-attached on each render)
    CartItemsList.querySelectorAll('[data-qty-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        changeQty(btn.dataset.key, parseInt(btn.dataset.delta));
      });
    });

    CartItemsList.querySelectorAll('[data-remove-btn]').forEach(btn => {
      btn.addEventListener('click', () => removeItem(btn.dataset.key));
    });
  }

  // --- Total ---
  CartTotal.textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}

/**
 * Build HTML for a single cart item row.
 * @param {Object} item - cart item object
 * @returns {string} HTML string
 */
function buildCartItemHTML(item) {
  return `
    <li class="cart-item" data-key="${item.key}">
      <!-- Product image -->
      <img
        class="cart-item-img"
        src="${item.image}"
        alt="${item.name}"
        loading="lazy"
        onerror="this.src='https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=300&h=300&fit=crop'"
      />

      <!-- Item details -->
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-variant">${item.color} · iPhone ${item.series}</p>

        <!-- Quantity controls -->
        <div class="cart-item-controls">
          <button
            class="qty-btn"
            data-qty-btn
            data-key="${item.key}"
            data-delta="-1"
            aria-label="Decrease quantity"
          >−</button>

          <span class="qty-display" aria-label="Quantity: ${item.qty}">${item.qty}</span>

          <button
            class="qty-btn"
            data-qty-btn
            data-key="${item.key}"
            data-delta="1"
            aria-label="Increase quantity"
          >+</button>
        </div>
      </div>

      <!-- Item price -->
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
        <span class="cart-item-price">
          $${(item.price * item.qty).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </span>
        <button
          class="cart-item-remove"
          data-remove-btn
          data-key="${item.key}"
          aria-label="Remove ${item.name} from cart"
        >✕ Remove</button>
      </div>
    </li>
  `;
}

// ================================================================
// DRAWER OPEN / CLOSE
// ================================================================

/**
 * Open the cart drawer + show overlay.
 */
function openCart() {
  CartDrawer.setAttribute('aria-hidden', 'true');
  Overlay.classList.add('visible');
  document.body.style.overflow = 'hidden';

  // Move focus to close button for accessibility
  setTimeout(() => CartCloseBtn.focus(), 100);
}

/**
 * Close the cart drawer + hide overlay.
 * Exported globally so catalog.js empty-state button can call it.
 */
function closeCart() {
  CartDrawer.setAttribute('aria-hidden', 'true');
  // Only remove overlay if modal is also closed
  const modal = document.getElementById('modalOverlay');
  if (!modal || modal.hidden) {
    Overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }
  // Return focus to cart toggle button
  CartToggleBtn.focus();
}

// ================================================================
// CHECKOUT HANDLER (demo — no real payment)
// ================================================================
function handleCheckout() {
  if (cartItems.length === 0) return;

  const total = getSubtotal();

  // In production: redirect to checkout page or open payment modal
  showToast(
    `Order placed! Total: $${total.toLocaleString('en-US', { minimumFractionDigits: 2 })} 🎉`,
    'success'
  );

  // Clear cart after "purchase"
  setTimeout(() => {
    cartItems = [];
    saveCart();
    updateCartUI();
    closeCart();
  }, 1800);
}

// ================================================================
// EVENT LISTENERS
// ================================================================
function initCart() {
  // Load persisted cart
  loadCart();
  updateCartUI();

  // Nav cart toggle button
  CartToggleBtn.addEventListener('click', () => {
    const isOpen = CartDrawer.getAttribute('aria-hidden') === 'false';
    isOpen ? closeCart() : openCart();
  });

  // Close button inside drawer
  CartCloseBtn.addEventListener('click', closeCart);

  // Checkout button
  if (CheckoutBtn) CheckoutBtn.addEventListener('click', handleCheckout);

  // Overlay click closes cart
  Overlay.addEventListener('click', () => {
    closeCart();
    // Also close mobile nav if open
    if (window.UIModule) window.UIModule.closeMobileNav();
  });

  // Keyboard: Escape closes cart
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (CartDrawer.getAttribute('aria-hidden') === 'false') closeCart();
    }
  });
}

// ================================================================
// BOOTSTRAP
// ================================================================
document.addEventListener('DOMContentLoaded', initCart);

// Expose public API so other modules can call addItem etc.
window.CartModule = {
  addItem,
  removeItem,
  changeQty,
  openCart,
  closeCart,
  getSubtotal,
  getTotalQty,
  getItems: () => [...cartItems]
};

// Also expose closeCart globally for inline HTML use
window.closeCart = closeCart;
