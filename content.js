// content.js — Subscribe & Save Per-Delivery Totals
// Injects a delivery total next to each date heading on the S&S Deliveries tab.
// Price is read from .subscription-price; qty from .subscription-quantity-message.
// The displayed price already reflects the S&S discount, so we use it directly.

(function () {
  'use strict';

  const BADGE_CLASS = 'sns-ext-total-badge';

  function parsePrice(el) {
    if (!el) return 0;
    const m = el.textContent.replace(/,/g, '').match(/(\d+\.?\d*)/);
    return m ? parseFloat(m[1]) : 0;
  }

  function parseQty(el) {
    if (!el) return 1;
    // "Qty: 2" → 2
    const m = el.textContent.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
  }

  function calcDeliveryTotal(deliveryGrid) {
    // Right column holds all the subscription cards
    const rightCol = deliveryGrid.querySelector('.subscription-information-container');
    if (!rightCol) return null;

    const cards = rightCol.querySelectorAll('.subscription-card');
    if (cards.length === 0) return null;

    let total = 0;
    let hasAnyPrice = false;

    cards.forEach(card => {
      const priceEl = card.querySelector('.subscription-price');
      const qtyEl   = card.querySelector('.subscription-quantity-message');

      const price = parsePrice(priceEl);
      const qty   = parseQty(qtyEl);

      if (price > 0) {
        total += price * qty;
        hasAnyPrice = true;
      }
    });

    return hasAnyPrice ? total : null;
  }

  function injectTotals() {
    // Remove stale badges
    document.querySelectorAll('.' + BADGE_CLASS).forEach(el => el.remove());

    // Each delivery group is a .a-fixed-left-grid-inner
    // The left col has .delivery-information-container with the h2 date
    const deliveryGrids = document.querySelectorAll('.a-fixed-left-grid-inner');

    deliveryGrids.forEach(grid => {
      const dateHeading = grid.querySelector('h2.delivery-header-message');
      if (!dateHeading) return;

      const total = calcDeliveryTotal(grid);
      if (total === null) return;

      // Build the badge
      const badge = document.createElement('span');
      badge.className = BADGE_CLASS;
      badge.textContent = '$' + total.toFixed(2);

      // Insert right after the h2, inside its container div
      dateHeading.insertAdjacentElement('afterend', badge);
    });
  }

  // Run immediately
  injectTotals();

  // Re-run if Amazon updates the DOM dynamically (e.g. skipping an item)
  let debounce;
  const observer = new MutationObserver(() => {
    clearTimeout(debounce);
    debounce = setTimeout(injectTotals, 500);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 20000);

})();
