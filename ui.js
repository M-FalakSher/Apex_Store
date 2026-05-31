/**
 * ================================================================
 * UI.JS — Global UI Interactions & Utilities
 * ================================================================
 * Handles all the "glue" UI logic that doesn't belong in a
 * specific feature module:
 *
 *   - Navbar: scroll-based class toggle (transparent → solid)
 *   - Mobile nav drawer: open / close / overlay
 *   - Search bar: toggle visibility, clear
 *   - Toast notifications: queue, show, auto-dismiss
 *   - Quick-view modal: close on backdrop click + ESC key
 *   - Scroll-reveal animations (IntersectionObserver)
 *   - Footer newsletter subscribe handler
 *   - Smooth scroll for anchor links
 *   - Back-to-top behaviour
 * ================================================================
 */

// ================================================================
// 1. NAVBAR — Scroll-based appearance
//    Adds .scrolled class after user scrolls past 60px.
//    CSS transitions background from translucent → solid navy.
// ================================================================
(function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  // Throttle scroll handler with requestAnimationFrame for perf
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Run once on load in case page is already scrolled (e.g. hash link)
  onScroll();
})();

// ================================================================
// 2. MOBILE NAV DRAWER
// ================================================================
(function initMobileNav() {
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const closeBtn = document.getElementById('mobileNavClose');
  const overlay = document.getElementById('overlay');

  if (!menuToggle || !mobileNav) return;

  /**
   * Open the mobile nav drawer.
   * Sets aria-hidden="false" — CSS transition handles the slide.
   */
  function openMobileNav() {
    mobileNav.setAttribute('aria-hidden', 'false');
    overlay.classList.add('visible');
    menuToggle.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    // Move focus to first nav link for accessibility
    const firstLink = mobileNav.querySelector('a');
    if (firstLink) setTimeout(() => firstLink.focus(), 300);
  }

  /**
   * Close the mobile nav drawer.
   * Exposed on window so catalog.js inline onclick can call it.
   */
  function closeMobileNav() {
    mobileNav.setAttribute('aria-hidden', 'true');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    // Only hide overlay if cart is also closed
    const cartDrawer = document.getElementById('cartDrawer');
    if (!cartDrawer || cartDrawer.getAttribute('aria-hidden') === 'true') {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }
    menuToggle.focus();
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileNav.getAttribute('aria-hidden') === 'false';
    isOpen ? closeMobileNav() : openMobileNav();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeMobileNav);

  // ESC key closes mobile nav
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileNav.getAttribute('aria-hidden') === 'false') {
      closeMobileNav();
    }
  });

  // Expose globally for inline HTML onclick
  window.closeMobileNav = closeMobileNav;

  // Expose via UIModule
  window.UIModule = window.UIModule || {};
  window.UIModule.closeMobileNav = closeMobileNav;
})();

// ================================================================
// 3. SEARCH BAR TOGGLE
// ================================================================
(function initSearchBar() {
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');

  if (!searchToggle || !searchBar) return;

  function openSearch() {
    searchBar.hidden = false;
    // Small delay so the element is rendered before focus
    setTimeout(() => searchInput && searchInput.focus(), 50);
  }

  function closeSearch() {
    searchBar.hidden = true;
    if (searchInput) searchInput.value = '';
    // Trigger empty search to reset grid
    searchInput.dispatchEvent(new Event('input'));
    searchToggle.focus();
  }

  searchToggle.addEventListener('click', () => {
    searchBar.hidden ? openSearch() : closeSearch();
  });

  if (searchClose) searchClose.addEventListener('click', closeSearch);

  // ESC while in search bar closes it
  if (searchInput) {
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeSearch();
    });
  }
})();

// ================================================================
// 4. TOAST NOTIFICATION SYSTEM
//    Queues messages, shows one at a time, auto-dismisses.
//    Exposed globally as window.showToast(message, type)
// ================================================================
(function initToast() {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;

  // Queue of pending toasts { message, type }
  const toastQueue = [];
  let toastVisible = false;

  /**
   * Display a toast notification.
   * If one is already showing, the new one is queued.
   *
   * @param {string} message - text to display
   * @param {'success'|'error'|''} type - visual variant
   */
  function showToast(message, type = '') {
    toastQueue.push({ message, type });
    if (!toastVisible) processToastQueue();
  }

  /**
   * Internal: pulls the next toast from the queue and shows it.
   * Recursively called after each toast dismisses.
   */
  function processToastQueue() {
    if (toastQueue.length === 0) {
      toastVisible = false;
      return;
    }

    toastVisible = true;
    const { message, type } = toastQueue.shift();

    // Reset classes
    toastEl.className = 'toast';
    if (type) toastEl.classList.add(type);

    toastEl.textContent = message;
    toastEl.classList.add('show');

    // Auto-dismiss after 2.8s, then process next in queue
    setTimeout(() => {
      toastEl.classList.remove('show');
      // Wait for fade-out transition before showing next
      setTimeout(processToastQueue, 350);
    }, 2800);
  }

  // Expose globally — used by catalog.js, cart.js, compare.js
  window.showToast = showToast;
})();

// ================================================================
// 5. QUICK VIEW MODAL — Close handlers
//    (The modal is opened by catalog.js openQuickView())
// ================================================================
(function initModal() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');

  if (!overlay) return;

  // Close on X button click
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (window.CatalogModule) window.CatalogModule.closeModal();
    });
  }

  // Close on backdrop click (click outside the modal card)
  overlay.addEventListener('click', e => {
    // Only close if the click was directly on the overlay, not the modal itself
    if (e.target === overlay) {
      if (window.CatalogModule) window.CatalogModule.closeModal();
    }
  });

  // ESC key handled globally
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay && !overlay.hidden) {
      if (window.CatalogModule) window.CatalogModule.closeModal();
    }
  });
})();

// ================================================================
// 6. SCROLL-REVEAL ANIMATIONS
//    Uses IntersectionObserver to add .in-view class to elements
//    as they enter the viewport. CSS handles the actual animation.
// ================================================================
(function initScrollReveal() {
  // Only run if IntersectionObserver is supported
  if (!('IntersectionObserver' in window)) return;

  // Add data-reveal to elements you want to animate on scroll
  const targets = document.querySelectorAll(
    '.about-grid, .perks-list li, .floating-card, .stat, .section-header, .compare-slot'
  );

  // Add the base class
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Unobserve after animation to save resources
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,   // trigger when 15% of element is visible
      rootMargin: '0px 0px -40px 0px'  // slight bottom offset
    }
  );

  targets.forEach(el => observer.observe(el));

  // Add the reveal CSS inline so it doesn't require a separate stylesheet entry
  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .reveal.in-view {
      opacity: 1;
      transform: none;
    }
    /* Stagger children of perks-list */
    .perks-list li:nth-child(1) { transition-delay: 0.05s; }
    .perks-list li:nth-child(2) { transition-delay: 0.12s; }
    .perks-list li:nth-child(3) { transition-delay: 0.19s; }
    .perks-list li:nth-child(4) { transition-delay: 0.26s; }
    /* Stagger floating cards */
    .floating-card:nth-child(1) { transition-delay: 0.1s; }
    .floating-card:nth-child(2) { transition-delay: 0.2s; }
    .floating-card:nth-child(3) { transition-delay: 0.3s; }
  `;
  document.head.appendChild(style);
})();

// ================================================================
// 7. FOOTER NEWSLETTER SUBSCRIBE
// ================================================================
/**
 * Handle newsletter form submission.
 * In production: POST to /api/newsletter with the email.
 * @param {HTMLElement} btn - the clicked subscribe button
 */
function subscribeNewsletter(btn) {
  const input = btn.closest('.newsletter-row')?.querySelector('input[type="email"]');
  if (!input) return;

  const email = input.value.trim();

  // Basic email validation
  if (!email || !email.includes('@') || !email.includes('.')) {
    showToast('Please enter a valid email address', 'error');
    input.focus();
    return;
  }

  // Simulate API call (would be fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) }) in prod)
  btn.textContent = '✓';
  btn.disabled = true;
  input.value = '';
  input.placeholder = 'You\'re subscribed!';

  showToast(`Subscribed! Welcome to the phoneez family 🎉`, 'success');

  // Reset button after 3s
  setTimeout(() => {
    btn.textContent = 'Go';
    btn.disabled = false;
    input.placeholder = 'your@email.com';
  }, 3000);
}

// Expose globally for inline onclick in HTML
window.subscribeNewsletter = subscribeNewsletter;

// ================================================================
// 8. ACTIVE NAV LINK HIGHLIGHTING
//    Updates nav link active state based on scroll position.
// ================================================================
(function initActiveNavLinks() {
  const sections = ['hero', 'catalog', 'compare', 'about'];
  const navLinks = document.querySelectorAll('.nav-links a');

  if (!navLinks.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            const active = link.getAttribute('href') === `#${id}`;
            link.style.color = active ? 'var(--white)' : '';
            if (active) link.style.color = 'var(--orange)';
            else link.style.color = '';
          });
        }
      });
    },
    { threshold: 0.4 }
  );

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();

// ================================================================
// 9. HERO PHONE — Parallax tilt on mouse move (desktop only)
// ================================================================
(function initHeroParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  const hero = document.querySelector('.hero');
  const phone = document.querySelector('.hero-phone');
  if (!hero || !phone) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    // Normalise mouse position to -1 → +1 range
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    // Apply subtle 3D tilt to the phone element
    phone.style.transform = `
      translateY(${-16 * Math.abs(Math.sin(Date.now() / 2000))}px)
      rotateY(${x * 10}deg)
      rotateX(${-y * 6}deg)
    `;
  });

  hero.addEventListener('mouseleave', () => {
    // Reset to float animation on mouse leave
    phone.style.transform = '';
  });
})();

// ================================================================
// 10. KEYBOARD NAVIGATION — Tab trap for open drawers/modals
// ================================================================
(function initFocusTrap() {
  /**
   * Trap Tab key focus inside a given container element.
   * Called when cart drawer or modal opens.
   * @param {HTMLElement} container
   * @param {KeyboardEvent} e
   */
  function trapFocus(container, e) {
    const focusable = container.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        // Shift+Tab: if on first element, wrap to last
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab: if on last element, wrap to first
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  }

  // Cart drawer focus trap
  const cartDrawer = document.getElementById('cartDrawer');
  if (cartDrawer) {
    cartDrawer.addEventListener('keydown', e => {
      if (cartDrawer.getAttribute('aria-hidden') === 'false') {
        trapFocus(cartDrawer, e);
      }
    });
  }

  // Modal focus trap
  const modalOverlay = document.getElementById('modalOverlay');
  if (modalOverlay) {
    modalOverlay.addEventListener('keydown', e => {
      if (!modalOverlay.hidden) {
        trapFocus(modalOverlay, e);
      }
    });
  }
})();

// ================================================================
// 11. SMOOTH SCROLL FOR ANCHOR LINKS
//     Handles links in the footer that target catalog sections.
// ================================================================
(function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

// ================================================================
// 12. PERFORMANCE — Lazy image loading fallback for older browsers
// ================================================================
(function initLazyImages() {
  // Modern browsers support loading="lazy" natively.
  // For older browsers, use IntersectionObserver as polyfill.
  if ('loading' in HTMLImageElement.prototype) return; // native support

  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  if (!lazyImages.length) return;

  const imgObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        imgObserver.unobserve(img);
      }
    });
  });

  lazyImages.forEach(img => imgObserver.observe(img));
})();

// ================================================================
// 13. PAGE LOAD — Remove shimmer placeholders when catalog renders
// ================================================================
(function watchCatalogReady() {
  // The product grid is populated synchronously by catalog.js on DOMContentLoaded.
  // This small observer removes any leftover shimmer cards after render.
  const observer = new MutationObserver(() => {
    const shimmers = document.querySelectorAll('.shimmer-card');
    if (document.querySelector('.product-card') && shimmers.length) {
      shimmers.forEach(s => s.remove());
      observer.disconnect();
    }
  });

  const grid = document.getElementById('productGrid');
  if (grid) observer.observe(grid, { childList: true });
})();

// ================================================================
// 14. CONSOLE WELCOME MESSAGE
//     Fun little touch for any developer who opens DevTools.
// ================================================================
(function devWelcome() {
  const styles = [
    'color: #FF7A45',
    'font-size: 18px',
    'font-weight: bold',
    'font-family: system-ui'
  ].join(';');

  console.log('%cphoneez 📱⚡', styles);
  console.log(
    '%cBuilt with ❤️  HTML · CSS · Vanilla JS · In-Memory DB\n' +
    'No frameworks. No build step. Just clean code.',
    'color: #B8E1D2; font-size: 12px;'
  );
  console.log(
    '%cDB available: window.PhoneezDB\nCart API: window.CartModule\nCompare API: window.CompareModule',
    'color: #8896A8; font-size: 11px; font-family: monospace;'
  );
})();
