/* ==========================================================================
   LOVE FOR CAFE // WORLD-CLASS INTERACTIVE ENGINE
   1. Dynamic Open/Closed Status Ribbon
   2. Subtle Dynamic Sunlit Refraction + 3D Tilt + Hover Steam
   3. Living 4-Scene Hero Coffee Reel with Dot Controls
   4. Photorealistic Drink Customizer (Size, Roast, Milk, Note -> Real Bag)
   5. Live Barista & Bakery Station Switcher (Real Sunlit Portraits)
   6. Loyalty Bean Club (10-Stamp Visual Card + Promo Code) & Table Booking
   7. Real Slide-Over Cart Drawer (localStorage, Qty Stepper, Promo, Checkout)
   8. Accessible Lightbox (Arrow/Escape Keys), Menu Search & Contact Form Alert
   ========================================================================== */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mouseX = window.innerWidth * 0.5;
  let mouseY = window.innerHeight * 0.5;
  let smoothX = mouseX;
  let smoothY = mouseY;

  /* ------------------------------------------------------------------------
     0. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-open');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     1. Live Open / Closed Status in Daylight Ribbon
     ------------------------------------------------------------------------ */
  const openBadge = document.getElementById('live-open-badge');
  if (openBadge) {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 6=Sat
    const hour = now.getHours() + now.getMinutes() / 60;
    const isWeekend = day === 0 || day === 6;
    const openAt = isWeekend ? 8 : 7;
    const closeAt = isWeekend ? 18 : 20;
    const isOpen = hour >= openAt && hour < closeAt;

    openBadge.classList.toggle('is-closed', !isOpen);
    const label = openBadge.querySelector('span:last-child');
    if (label) {
      label.textContent = isOpen
        ? `Open Now · Until ${isWeekend ? '6pm' : '8pm'}`
        : `Closed · Opens ${isWeekend ? '8am' : '7am'}`;
    }
  }

  /* ------------------------------------------------------------------------
     2. Cursor Halo, 3D Tilt & Scroll Reveal
     ------------------------------------------------------------------------ */
  const cursorRing = document.createElement('div');
  cursorRing.className = 'cursor-ring';
  cursorRing.setAttribute('aria-hidden', 'true');
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.body.appendChild(cursorRing);
    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorRing.classList.add('is-ready');
      cursorRing.classList.toggle('is-active', Boolean(e.target.closest('a, button, input, textarea, select')));
    }, { passive: true });
  }

  document.querySelectorAll('.tilt-surface').forEach((card) => {
    if (reduceMotion) return;
    const maxTilt = Number(card.getAttribute('data-tilt') || '4');
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });

  const revealTargets = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window && revealTargets.length > 0 && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    revealTargets.forEach((el) => io.observe(el));
    // Failsafe so no section ever stays hidden
    setTimeout(() => {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }, 1200);
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3. Dynamic Sunlit Refraction Canvas + Gentle Hover Steam
     ------------------------------------------------------------------------ */
  const sunCanvas = document.getElementById('sunlight-canvas');
  if (sunCanvas && sunCanvas.getContext && !reduceMotion) {
    const ctx = sunCanvas.getContext('2d');
    const steamWisps = [];
    let hoveredRect = null;

    document.querySelectorAll('.hero-photo, .live-drink-frame, .showcase-img-wrap, .menu-photo-wrap, .barista-photo, .gallery-frame').forEach((frame) => {
      frame.addEventListener('pointerenter', () => { hoveredRect = frame.getBoundingClientRect(); });
      frame.addEventListener('pointermove', () => { hoveredRect = frame.getBoundingClientRect(); });
      frame.addEventListener('pointerleave', () => { hoveredRect = null; });
    });

    function resizeSun() {
      sunCanvas.width = window.innerWidth;
      sunCanvas.height = window.innerHeight;
    }
    resizeSun();
    window.addEventListener('resize', resizeSun);

    function drawSunField(now) {
      const t = now * 0.001;
      smoothX += (mouseX - smoothX) * 0.12;
      smoothY += (mouseY - smoothY) * 0.12;
      cursorRing.style.left = `${smoothX}px`;
      cursorRing.style.top = `${smoothY}px`;

      ctx.clearRect(0, 0, sunCanvas.width, sunCanvas.height);

      const orb1X = sunCanvas.width * (0.18 + Math.sin(t * 0.22) * 0.06);
      const orb1Y = sunCanvas.height * (0.24 + Math.cos(t * 0.18) * 0.06);
      const g1 = ctx.createRadialGradient(orb1X, orb1Y, 20, orb1X, orb1Y, 380);
      g1.addColorStop(0, 'rgba(192, 116, 59, 0.14)');
      g1.addColorStop(1, 'rgba(250, 246, 239, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, sunCanvas.width, sunCanvas.height);

      const orb2X = sunCanvas.width * (0.82 + Math.cos(t * 0.2) * 0.06);
      const orb2Y = sunCanvas.height * (0.72 + Math.sin(t * 0.16) * 0.06);
      const g2 = ctx.createRadialGradient(orb2X, orb2Y, 20, orb2X, orb2Y, 420);
      g2.addColorStop(0, 'rgba(142, 75, 34, 0.10)');
      g2.addColorStop(1, 'rgba(250, 246, 239, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, sunCanvas.width, sunCanvas.height);

      if (hoveredRect && Math.random() < 0.35) {
        steamWisps.push({
          x: hoveredRect.left + hoveredRect.width * (0.28 + Math.random() * 0.44),
          y: hoveredRect.top + 8,
          vy: -1.1 - Math.random() * 1.1,
          vx: (Math.random() - 0.5) * 0.5,
          r: 4 + Math.random() * 6,
          life: 0.48
        });
      }

      for (let i = steamWisps.length - 1; i >= 0; i--) {
        const w = steamWisps[i];
        w.x += w.vx;
        w.y += w.vy;
        w.r += 0.16;
        w.life -= 0.014;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(142, 75, 34, ${Math.max(0, w.life * 0.28)})`;
        ctx.fill();
        if (w.life <= 0) steamWisps.splice(i, 1);
      }

      requestAnimationFrame(drawSunField);
    }
    requestAnimationFrame(drawSunField);
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* ------------------------------------------------------------------------
     5. Real Slide-Over Shopping Bag / Cart Drawer (Shared on All 5 Pages)
     ------------------------------------------------------------------------ */
  const formatBDT = (amount) => `৳${Math.round(amount).toLocaleString('en-US')}`;
  let cart = [];
  let appliedPromo = localStorage.getItem('lfc_promo') || '';

  try {
    const savedCart = JSON.parse(localStorage.getItem('lfc_cart_bdt') || '[]');
    if (Array.isArray(savedCart)) cart = savedCart;
  } catch (_) {
    cart = [];
  }

  function saveCart() {
    localStorage.setItem('lfc_cart_bdt', JSON.stringify(cart));
  }

  // Inject Cart Drawer once into body so every page shares identical cart UX
  const backdrop = document.createElement('div');
  backdrop.className = 'drawer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const drawer = document.createElement('aside');
  drawer.className = 'cart-drawer';
  drawer.id = 'cart-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'cart-drawer-title');
  drawer.innerHTML = `
    <div class="cart-header">
      <h2 id="cart-drawer-title">Your Order</h2>
      <button id="cart-close-btn" class="cart-close" type="button" aria-label="Close order drawer">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
    <div id="cart-body" class="cart-body"></div>
    <div class="cart-footer">
      <div class="promo-row">
        <input id="promo-input" class="field-input" type="text" placeholder="Reward code (LFC-FREE-CUP)" aria-label="Reward code" />
        <button id="promo-apply-btn" class="btn btn-outline btn-sm" type="button">Apply</button>
      </div>
      <div class="cart-totals tabular">
        <div class="cart-total-line"><span class="muted">Subtotal</span><span id="cart-subtotal">৳0</span></div>
        <div id="cart-discount-row" class="cart-total-line" style="display:none; color: var(--sage-700);"><span>Reward Discount</span><span id="cart-discount">-৳0</span></div>
        <div class="cart-total-line is-grand"><span>Total</span><span id="cart-total">৳0</span></div>
      </div>
      <button id="cart-checkout-btn" class="btn btn-primary btn-full" type="button">Confirm Order</button>
      <div id="cart-order-status" class="status-banner" role="status" aria-live="polite"></div>
    </div>
  `;
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const cartBody = drawer.querySelector('#cart-body');
  const cartCloseBtn = drawer.querySelector('#cart-close-btn');
  const cartSubtotalEl = drawer.querySelector('#cart-subtotal');
  const cartDiscountRow = drawer.querySelector('#cart-discount-row');
  const cartDiscountEl = drawer.querySelector('#cart-discount');
  const cartTotalEl = drawer.querySelector('#cart-total');
  const promoInput = drawer.querySelector('#promo-input');
  const promoApplyBtn = drawer.querySelector('#promo-apply-btn');
  const checkoutBtn = drawer.querySelector('#cart-checkout-btn');
  const orderStatusEl = drawer.querySelector('#cart-order-status');

  function openCart() {
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    document.body.classList.add('drawer-open');
    cartCloseBtn.focus();
  }

  function closeCart() {
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
  }

  function renderCart() {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    document.querySelectorAll('#bag-count, [data-bag-count]').forEach((el) => {
      el.textContent = String(count);
    });

    if (cart.length === 0) {
      cartBody.innerHTML = `<div class="cart-empty"><p>No items selected yet.</p><p class="muted" style="font-size:0.875rem; margin-top:6px;">Tap Order Now on any coffee, pastry, or roast.</p></div>`;
    } else {
      cartBody.innerHTML = cart.map((item) => `
        <div class="cart-item" data-cart-id="${item.id}">
          <img src="${item.img}" alt="${item.name}" />
          <div>
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-meta">${item.variant || 'Freshly prepared'}</div>
            <div class="qty-controls">
              <button class="qty-btn" type="button" data-qty-delta="-1" aria-label="Decrease quantity">-</button>
              <span class="qty-val tabular">${item.qty}</span>
              <button class="qty-btn" type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <strong class="mono tabular" style="color:var(--caramel-600);">${formatBDT(item.price * item.qty)}</strong>
            <button class="cart-remove" type="button" data-remove-item="true">Remove</button>
          </div>
        </div>
      `).join('');
    }

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    let discount = 0;
    if (appliedPromo === 'LFC-FREE-CUP' && subtotal > 0) {
      discount = Math.min(625, subtotal);
    }

    cartSubtotalEl.textContent = formatBDT(subtotal);
    if (discount > 0) {
      cartDiscountRow.style.display = 'flex';
      cartDiscountEl.textContent = `-${formatBDT(discount)}`;
    } else {
      cartDiscountRow.style.display = 'none';
    }
    cartTotalEl.textContent = formatBDT(Math.max(0, subtotal - discount));
    checkoutBtn.disabled = cart.length === 0;
  }

  function addToCart(item) {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart();
    renderCart();
      showToast(`Added ${item.name} to order`);
  }

  cartBody.addEventListener('click', (e) => {
    const row = e.target.closest('[data-cart-id]');
    if (!row) return;
    const id = row.getAttribute('data-cart-id');
    const idx = cart.findIndex((c) => c.id === id);
    if (idx === -1) return;

    if (e.target.matches('[data-remove-item]')) {
      cart.splice(idx, 1);
      saveCart();
      renderCart();
    } else if (e.target.matches('[data-qty-delta]')) {
      const delta = Number(e.target.getAttribute('data-qty-delta'));
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      saveCart();
      renderCart();
    }
  });

  document.querySelectorAll('[data-open-bag], .bag-pill').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  });

  cartCloseBtn.addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);

  promoApplyBtn.addEventListener('click', () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'LFC-FREE-CUP') {
      appliedPromo = code;
      localStorage.setItem('lfc_promo', code);
      orderStatusEl.textContent = 'Reward applied: up to ৳625 off your order.';
      orderStatusEl.classList.remove('is-warn');
      orderStatusEl.classList.add('is-visible');
      renderCart();
    } else {
      orderStatusEl.textContent = 'Invalid code. Earn 300 beans in Bean Club for LFC-FREE-CUP.';
      orderStatusEl.classList.add('is-warn', 'is-visible');
    }
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    const orderCode = `LFC-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const total = cartTotalEl.textContent;
    orderStatusEl.textContent = `Order confirmed (${total}) · Pickup Pass: ${orderCode}`;
    orderStatusEl.classList.remove('is-warn');
    orderStatusEl.classList.add('is-visible');
    cart = [];
    appliedPromo = '';
    localStorage.removeItem('lfc_promo');
    promoInput.value = '';
    saveCart();
    renderCart();
    showToast(`Order placed! Pass: ${orderCode}`);
  });

  if (appliedPromo && promoInput) promoInput.value = appliedPromo;
  renderCart();

  // Wire up generic Add-to-Bag buttons across Menu & Merch
  document.querySelectorAll('[data-add-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-name') || 'Cafe Item';
      const price = Number(btn.getAttribute('data-price') || '500');
      const img = btn.getAttribute('data-img') || 'assets/drink_latte.jpg';
      const variant = btn.getAttribute('data-variant') || 'Freshly prepared';
      const id = btn.getAttribute('data-id') || `${name.toLowerCase().replace(/\s+/g, '-')}`;
      addToCart({ id, name, price, img, variant });
      const orig = btn.textContent;
      btn.textContent = 'Ordered';
      setTimeout(() => { btn.textContent = orig; }, 950);
    });
  });

  /* ------------------------------------------------------------------------
     6. Hero Welcome Coffee Video Controls (Autoplay / Loop / Mute / Pause)
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById('hero-coffee-video');
  const heroVideoToggle = document.getElementById('hero-video-toggle');
  const heroVideoMute = document.getElementById('hero-video-mute');

  if (heroVideo) {
    if (reduceMotion) {
      heroVideo.pause();
      if (heroVideoToggle) {
        heroVideoToggle.textContent = 'Play';
        heroVideoToggle.setAttribute('aria-pressed', 'true');
      }
    } else {
      heroVideo.play().catch(() => {});
    }

    if (heroVideoToggle) {
      heroVideoToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (heroVideo.paused) {
          heroVideo.play().catch(() => {});
          heroVideoToggle.textContent = 'Pause';
          heroVideoToggle.setAttribute('aria-pressed', 'false');
          heroVideoToggle.setAttribute('aria-label', 'Pause video');
        } else {
          heroVideo.pause();
          heroVideoToggle.textContent = 'Play';
          heroVideoToggle.setAttribute('aria-pressed', 'true');
          heroVideoToggle.setAttribute('aria-label', 'Play video');
        }
      });
    }

    if (heroVideoMute) {
      heroVideoMute.addEventListener('click', (e) => {
        e.stopPropagation();
        heroVideo.muted = !heroVideo.muted;
        heroVideoMute.textContent = heroVideo.muted ? 'Unmute' : 'Mute';
        heroVideoMute.setAttribute('aria-pressed', String(heroVideo.muted));
        heroVideoMute.setAttribute('aria-label', heroVideo.muted ? 'Unmute video' : 'Mute video');
      });
    }
  }

  /* Legacy reel support (if present on other pages) */
  const reelSlides = document.querySelectorAll('.hero-reel-slide');
  const reelOverlay = document.getElementById('hero-cine-overlay');
  const reelLabel = document.getElementById('hero-reel-label');
  const reelToggle = document.getElementById('hero-reel-toggle');
  const reelDots = document.querySelectorAll('[data-reel-idx]');
  const REEL_TITLES = [
    '01 · Velvet Latte',
    '02 · Espresso Crema',
    '03 · Iced Cold Brew',
    '04 · Spiced Chai'
  ];

  if (reelSlides.length > 0) {
    let reelIdx = 0;
    let reelPlaying = !reduceMotion;

    function goToReel(nextIdx) {
      reelSlides[reelIdx].classList.remove('is-active');
      reelIdx = nextIdx;
      reelSlides[reelIdx].classList.add('is-active');
      if (reelLabel) reelLabel.textContent = REEL_TITLES[reelIdx] || 'Live Reel';
      reelDots.forEach((d) => d.classList.toggle('is-active', Number(d.getAttribute('data-reel-idx')) === reelIdx));
    }

    reelDots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToReel(Number(dot.getAttribute('data-reel-idx')));
      });
    });

    setInterval(() => {
      if (!reelPlaying) return;
      goToReel((reelIdx + 1) % reelSlides.length);
    }, 3800);

    if (reelToggle) {
      reelToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        reelPlaying = !reelPlaying;
        reelToggle.textContent = reelPlaying ? 'Pause' : 'Play';
        reelToggle.setAttribute('aria-pressed', String(!reelPlaying));
      });
    }

    if (reelOverlay && reelOverlay.getContext) {
      const rctx = reelOverlay.getContext('2d');
      const motes = Array.from({ length: 18 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 3,
        vy: -0.001 - Math.random() * 0.0018,
        vx: (Math.random() - 0.5) * 0.0008,
        a: 0.16 + Math.random() * 0.28
      }));

      function sizeReelCanvas() {
        const box = reelOverlay.parentElement;
        if (!box) return;
        reelOverlay.width = box.clientWidth || 480;
        reelOverlay.height = box.clientHeight || 360;
      }
      sizeReelCanvas();
      window.addEventListener('resize', sizeReelCanvas);

      function renderLivingHero(now) {
        const w = reelOverlay.width;
        const h = reelOverlay.height;
        const t = now * 0.001;
        rctx.clearRect(0, 0, w, h);

        if (reelPlaying) {
          const beamX = w * (0.35 + Math.sin(t * 0.42) * 0.25);
          const beam = rctx.createLinearGradient(beamX - 100, 0, beamX + 100, h);
          beam.addColorStop(0, 'rgba(255, 248, 232, 0)');
          beam.addColorStop(0.5, 'rgba(255, 244, 214, 0.18)');
          beam.addColorStop(1, 'rgba(255, 248, 232, 0)');
          rctx.fillStyle = beam;
          rctx.fillRect(0, 0, w, h);

          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            m.x += m.vx + Math.sin(t + i) * 0.0003;
            m.y += m.vy;
            if (m.y < -0.05) { m.y = 1.05; m.x = 0.2 + Math.random() * 0.6; }
            rctx.beginPath();
            rctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
            rctx.fillStyle = `rgba(255, 250, 238, ${m.a})`;
            rctx.fill();
          }
        }
        requestAnimationFrame(renderLivingHero);
      }
      requestAnimationFrame(renderLivingHero);
    }
  }

  /* ------------------------------------------------------------------------
     7. Live Barista & Bakery Station Switcher (Real Sunlit Portraits)
     ------------------------------------------------------------------------ */
  const CREW = {
    jane: {
      name: 'Jane Smith',
      role: 'Head Barista',
      img: 'assets/jane.jpg',
      action: 'Pouring golden morning crema and hand-crafting balanced rosette lattes.'
    },
    john: {
      name: 'John Doe',
      role: 'Master Baker',
      img: 'assets/john.jpg',
      action: 'Baking flaky golden croissants, muffins, and cinnamon rolls fresh every dawn.'
    },
    sarah: {
      name: 'Sarah Johnson',
      role: 'Cafe Manager',
      img: 'assets/sarah.jpg',
      action: 'Curating small-batch roasts and welcoming every neighbor with warmth.'
    }
  };

  const stageImg = document.getElementById('stage-crew-img');
  const stageName = document.getElementById('stage-crew-name');
  const stageRole = document.getElementById('stage-crew-role');
  const stageAction = document.getElementById('stage-crew-action');

  document.querySelectorAll('[data-crew-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = CREW[btn.getAttribute('data-crew-id')];
      if (!data) return;
      document.querySelectorAll('[data-crew-id]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (stageImg) {
        stageImg.src = data.img;
        stageImg.alt = `${data.name} — ${data.role}`;
      }
      if (stageName) stageName.textContent = data.name;
      if (stageRole) stageRole.textContent = data.role;
      if (stageAction) stageAction.textContent = data.action;
    });
  });

  /* ------------------------------------------------------------------------
     8. Photorealistic Drink Customizer (With Size Selector + Real Bag)
     ------------------------------------------------------------------------ */
  const taste = {
    flavor: 'Velvet Latte',
    size: 'Regular',
    roast: 'Medium Caramel',
    milk: 'Microfoam',
    note: 'Vanilla'
  };

  const DRINKS = {
    'Espresso': { img: 'assets/drink_espresso.jpg', basePrice: 440, body: 92, roast: 85, silk: 28 },
    'Velvet Latte': { img: 'assets/drink_latte.jpg', basePrice: 560, body: 72, roast: 66, silk: 88 },
    'Iced Cold Brew': { img: 'assets/drink_iced.jpg', basePrice: 440, body: 64, roast: 58, silk: 54 },
    'Spiced Chai': { img: 'assets/drink_chai.jpg', basePrice: 560, body: 68, roast: 60, silk: 82 }
  };

  const SIZE_MOD = {
    'Small': -60,
    'Regular': 0,
    'Large': 90
  };

  const drinkFrame = document.getElementById('live-drink-frame');
  const drinkPhoto = document.getElementById('live-drink-photo');
  const drinkBadge = document.getElementById('live-drink-badge');
  const fillBar = document.getElementById('brew-progress-fill');
  const haloRing = document.getElementById('brew-halo-ring');
  const meterBody = document.getElementById('meter-body');
  const meterRoast = document.getElementById('meter-roast');
  const meterSilk = document.getElementById('meter-silk');
  const cupTitle = document.getElementById('custom-cup-title');
  const cupSpec = document.getElementById('custom-cup-spec');
  const cupPrice = document.getElementById('custom-cup-price');
  const cupStatus = document.getElementById('custom-brew-status');
  const addCustomBtn = document.getElementById('instant-order-btn');

  let brewTimer = null;

  function computeCustomPrice() {
    const info = DRINKS[taste.flavor] || DRINKS['Velvet Latte'];
    return Math.max(250, info.basePrice + (SIZE_MOD[taste.size] || 0));
  }

  function updateHaloProgress(pct) {
    if (fillBar) fillBar.style.width = `${pct}%`;
    if (haloRing) {
      const circ = 641;
      haloRing.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    }
  }

  function updateSensoryMeters(info) {
    const roastBoost = taste.roast === 'Rich Dark' ? 14 : taste.roast === 'Light Floral' ? -14 : 0;
    const milkBoost = taste.milk === 'Black' ? -30 : taste.milk === 'Oat Silk' ? 10 : 6;
    const clamp = (v) => Math.max(16, Math.min(100, v));
    if (meterBody) meterBody.style.width = `${clamp(info.body + (taste.size === 'Large' ? 6 : 0))}%`;
    if (meterRoast) meterRoast.style.width = `${clamp(info.roast + roastBoost)}%`;
    if (meterSilk) meterSilk.style.width = `${clamp(info.silk + milkBoost)}%`;
  }

  function renderCustomDrink(animate) {
    const info = DRINKS[taste.flavor] || DRINKS['Velvet Latte'];
    const price = computeCustomPrice();
    if (cupTitle) cupTitle.textContent = `${taste.size} ${taste.flavor}`;
    if (cupSpec) cupSpec.textContent = `${taste.roast} · ${taste.milk} · ${taste.note}`;
    if (cupPrice) cupPrice.textContent = formatBDT(price);
    if (drinkBadge) drinkBadge.textContent = `${taste.size} · ${taste.milk}`;
    updateSensoryMeters(info);

    if (drinkPhoto) {
      if (animate) drinkPhoto.style.opacity = '0.35';
      drinkPhoto.src = info.img;
      drinkPhoto.alt = `${taste.size} ${taste.roast} ${taste.flavor}`;
      requestAnimationFrame(() => { drinkPhoto.style.opacity = '1'; });
    }

    clearInterval(brewTimer);
    if (!animate) {
      updateHaloProgress(100);
      if (cupStatus) cupStatus.textContent = 'Freshly brewed & ready';
      return;
    }

    if (drinkFrame) drinkFrame.classList.add('is-brewing');
    let pct = 20;
    updateHaloProgress(pct);
    if (cupStatus) cupStatus.textContent = `Crafting ${taste.flavor}...`;

    brewTimer = setInterval(() => {
      pct = Math.min(100, pct + 20);
      updateHaloProgress(pct);
      if (pct >= 100) {
        clearInterval(brewTimer);
        if (drinkFrame) drinkFrame.classList.remove('is-brewing');
        if (cupStatus) cupStatus.textContent = 'Freshly brewed & ready';
      }
    }, 80);
  }

  document.querySelectorAll('[data-taste-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const grp = btn.getAttribute('data-taste-group');
      const val = btn.getAttribute('data-taste-val');
      taste[grp] = val;
      document.querySelectorAll(`[data-taste-group="${grp}"]`).forEach((b) => {
        const sel = b === btn;
        b.classList.toggle('is-selected', sel);
        b.setAttribute('aria-pressed', String(sel));
      });
      renderCustomDrink(true);
    });
  });

  if (addCustomBtn) {
    addCustomBtn.addEventListener('click', () => {
      const info = DRINKS[taste.flavor] || DRINKS['Velvet Latte'];
      const price = computeCustomPrice();
      const variant = `${taste.size} · ${taste.roast} · ${taste.milk} · ${taste.note}`;
      addToCart({
        id: `custom-${taste.flavor}-${taste.size}-${taste.roast}-${taste.milk}-${taste.note}`.toLowerCase().replace(/\s+/g, '-'),
        name: taste.flavor,
        variant,
        price,
        img: info.img
      });
      renderCustomDrink(true);
      openCart();
    });
  }
  if (drinkPhoto) renderCustomDrink(false);

  /* ------------------------------------------------------------------------
     9. Loyalty Bean Club (Visual 10-Stamp Card) & Table Booking Persistence
     ------------------------------------------------------------------------ */
  const loyaltyPtsEl = document.getElementById('loyalty-points');
  const loyaltyFillEl = document.getElementById('loyalty-fill');
  const loyaltyTierEl = document.getElementById('loyalty-tier');
  const loyaltyStatusEl = document.getElementById('loyalty-status');
  const stampGrid = document.getElementById('stamp-row');
  const claimBtn = document.getElementById('claim-beans-btn');
  const redeemBtn = document.getElementById('redeem-reward-btn');

  let beans = Number(localStorage.getItem('lfc_beans') ?? '240');

  function updateLoyaltyUI() {
    if (!loyaltyPtsEl || !loyaltyFillEl || !loyaltyTierEl) return;
    loyaltyPtsEl.textContent = `${beans} / 300 Beans`;
    loyaltyFillEl.style.width = `${Math.min(100, (beans / 300) * 100)}%`;
    const remain = Math.max(0, 300 - beans);
    loyaltyTierEl.textContent = remain === 0
      ? 'Platinum Member · Free drink reward unlocked'
      : `Golden Member · ${remain} beans to your free reward`;

    if (stampGrid) {
      const filled = Math.min(10, Math.floor(beans / 30));
      stampGrid.innerHTML = Array.from({ length: 10 }, (_, idx) => {
        const active = idx < filled;
        return `<span class="stamp-dot ${active ? 'is-stamped' : ''}" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg>
        </span>`;
      }).join('');
    }
  }
  updateLoyaltyUI();

  if (claimBtn) {
    claimBtn.addEventListener('click', () => {
      beans += 20;
      localStorage.setItem('lfc_beans', String(beans));
      updateLoyaltyUI();
      if (loyaltyStatusEl) {
        loyaltyStatusEl.textContent = '+20 Beans added to your Bean Club card.';
        loyaltyStatusEl.classList.remove('is-warn');
        loyaltyStatusEl.classList.add('is-visible');
      }
      showToast('+20 Beans added to your card');
    });
  }

  if (redeemBtn) {
    redeemBtn.addEventListener('click', () => {
      if (!loyaltyStatusEl) return;
      if (beans < 300) {
        loyaltyStatusEl.textContent = `Collect ${300 - beans} more beans to unlock your free cup.`;
        loyaltyStatusEl.classList.add('is-warn', 'is-visible');
        return;
      }
      beans -= 300;
      localStorage.setItem('lfc_beans', String(beans));
      updateLoyaltyUI();
      loyaltyStatusEl.innerHTML = `<span>Reward unlocked: <strong>LFC-FREE-CUP</strong> (apply in Order)</span>`;
      loyaltyStatusEl.classList.remove('is-warn');
      loyaltyStatusEl.classList.add('is-visible');
      showToast('Reward code LFC-FREE-CUP unlocked');
    });
  }

  const bookingForm = document.getElementById('table-booking-form');
  const bookingStatus = document.getElementById('booking-status');
  const bookDateInput = document.getElementById('book-date');
  if (bookDateInput && !bookDateInput.value) {
    bookDateInput.valueAsDate = new Date();
  }

  function renderSavedBooking() {
    if (!bookingStatus) return;
    try {
      const saved = JSON.parse(localStorage.getItem('lfc_booking') || 'null');
      if (!saved) {
        bookingStatus.classList.remove('is-visible');
        return;
      }
      bookingStatus.innerHTML = `
        <span>Reserved: ${saved.guest} (${saved.party}, ${saved.time}, ${saved.zone}) · Pass: <strong>${saved.code}</strong></span>
        <button id="cancel-booking-btn" class="cart-remove" type="button" style="margin-top:0;">Cancel</button>
      `;
      bookingStatus.classList.remove('is-warn');
      bookingStatus.classList.add('is-visible');
      bookingStatus.querySelector('#cancel-booking-btn')?.addEventListener('click', () => {
        localStorage.removeItem('lfc_booking');
        renderSavedBooking();
        showToast('Reservation cancelled');
      });
    } catch (_) {}
  }
  renderSavedBooking();

  if (bookingForm && bookingStatus) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const booking = {
        guest: document.getElementById('book-name')?.value.trim() || 'Guest',
        party: document.getElementById('book-guests')?.value || '2 Guests',
        date: document.getElementById('book-date')?.value || '',
        time: document.getElementById('book-time')?.value || '11:30 AM',
        zone: document.getElementById('book-zone')?.value || 'Sunlit Window',
        code: `LFC-TBL-${Math.floor(1000 + Math.random() * 9000)}`
      };
      localStorage.setItem('lfc_booking', JSON.stringify(booking));
      renderSavedBooking();
      bookingForm.reset();
      if (bookDateInput) bookDateInput.valueAsDate = new Date();
      showToast(`Table reserved! Pass: ${booking.code}`);
    });
  }

  /* ------------------------------------------------------------------------
     10. Menu Filters + Live Search
     ------------------------------------------------------------------------ */
  const menuSearch = document.getElementById('menu-search');
  const menuEmpty = document.getElementById('menu-empty');
  let activeMenuFilter = 'all';

  function applyMenuFilter() {
    const query = (menuSearch?.value || '').trim().toLowerCase();
    let totalVisible = 0;

    document.querySelectorAll('[data-category-section]').forEach((sec) => {
      const cat = sec.getAttribute('data-category-section');
      const catAllowed = activeMenuFilter === 'all' || activeMenuFilter === cat;
      let secVisible = 0;

      sec.querySelectorAll('.menu-card').forEach((card) => {
        const text = card.textContent.toLowerCase();
        const match = catAllowed && (!query || text.includes(query));
        card.style.display = match ? '' : 'none';
        if (match) { secVisible += 1; totalVisible += 1; }
      });

      sec.style.display = secVisible > 0 ? '' : 'none';
    });

    if (menuEmpty) menuEmpty.classList.toggle('is-visible', totalVisible === 0);
  }

  document.querySelectorAll('[data-menu-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMenuFilter = btn.getAttribute('data-menu-filter');
      document.querySelectorAll('[data-menu-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      applyMenuFilter();
    });
  });

  if (menuSearch) menuSearch.addEventListener('input', applyMenuFilter);

  /* ------------------------------------------------------------------------
     11. Accessible Gallery Lightbox (Keyboard Arrows + Escape)
     ------------------------------------------------------------------------ */
  const lb = document.getElementById('gallery-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCount = document.getElementById('lightbox-count');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  let lbIdx = 0;

  function showLightboxAt(idx) {
    if (!lb || !lbImg || !lbTitle || galleryTriggers.length === 0) return;
    lbIdx = (idx + galleryTriggers.length) % galleryTriggers.length;
    const el = galleryTriggers[lbIdx];
    const img = el.querySelector('img');
    lbImg.src = img ? img.src : el.getAttribute('data-lightbox-src');
    lbImg.alt = el.getAttribute('data-lightbox-title') || '';
    lbTitle.textContent = el.getAttribute('data-lightbox-title') || '';
    if (lbCount) lbCount.textContent = `${String(lbIdx + 1).padStart(2, '0')} / ${String(galleryTriggers.length).padStart(2, '0')}`;
    lb.classList.add('is-open');
    document.body.classList.add('drawer-open');
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
  }

  galleryTriggers.forEach((el, idx) => {
    el.addEventListener('click', () => showLightboxAt(idx));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showLightboxAt(idx);
      }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => showLightboxAt(lbIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => showLightboxAt(lbIdx + 1));
  if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-open')) closeCart();
      if (lb?.classList.contains('is-open')) closeLightbox();
    } else if (lb?.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') showLightboxAt(lbIdx - 1);
      if (e.key === 'ArrowRight') showLightboxAt(lbIdx + 1);
    }
  });

  /* ------------------------------------------------------------------------
     12. Contact Form Alert (Required by Guide Spec)
     ------------------------------------------------------------------------ */
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you! Your message has been sent.');
      if (feedback) {
        feedback.textContent = 'Thank you! Your message has been sent. We will reply within 24 hours.';
        feedback.classList.add('is-visible');
      }
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     13. Circular Orbital Roastery Shop Carousel (Touch / Drag / Click / Arrows)
     ------------------------------------------------------------------------ */
  const orbitalStage = document.getElementById('orbital-stage');
  const orbitalTrack = document.getElementById('orbital-track');
  const orbitCards = Array.from(document.querySelectorAll('.orbit-card'));
  const orbitDots = Array.from(document.querySelectorAll('[data-orbit-dot]'));
  const orbitPrevBtn = document.getElementById('orbit-prev-btn');
  const orbitNextBtn = document.getElementById('orbit-next-btn');
  const orbitCounter = document.getElementById('orbit-counter');

  if (orbitalTrack && orbitCards.length > 0) {
    let activeOrbit = 0;
    const totalOrbit = orbitCards.length;

    function layoutOrbit(dragPx = 0) {
      const mobile = window.innerWidth < 768;
      const spread = mobile ? 148 : 340;
      const arcDrop = mobile ? 22 : 34;

      orbitCards.forEach((card, idx) => {
        let diff = idx - activeOrbit;
        if (diff > totalOrbit / 2) diff -= totalOrbit;
        if (diff < -totalOrbit / 2) diff += totalOrbit;

        const tx = diff * spread + dragPx * 0.45;
        const arc = Math.abs(diff) * arcDrop;
        const scale = diff === 0 ? 1 : mobile ? 0.72 : 0.78;
        const rot = diff * (mobile ? 4 : 6);
        const opacity = diff === 0 ? 1 : mobile ? 0.64 : 0.82;
        const z = diff === 0 ? 12 : 4;

        card.setAttribute('data-orbit-pos', String(diff));
        card.setAttribute('aria-hidden', String(diff !== 0));
        card.style.transform = `translate3d(${tx}px, ${arc}px, 0) scale(${scale}) rotate(${rot}deg)`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(z);
      });

      orbitDots.forEach((dot, idx) => {
        const isOn = idx === activeOrbit;
        dot.classList.toggle('is-active', isOn);
        dot.setAttribute('aria-selected', String(isOn));
      });
      if (orbitCounter) {
        orbitCounter.textContent = `${String(activeOrbit + 1).padStart(2, '0')} / ${String(totalOrbit).padStart(2, '0')}`;
      }
    }

    function stepOrbit(delta) {
      activeOrbit = (activeOrbit + delta + totalOrbit) % totalOrbit;
      layoutOrbit(0);
    }

    orbitPrevBtn?.addEventListener('click', () => stepOrbit(-1));
    orbitNextBtn?.addEventListener('click', () => stepOrbit(1));
    orbitDots.forEach((dot, idx) => dot.addEventListener('click', () => {
      activeOrbit = idx;
      layoutOrbit(0);
    }));

    orbitCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const pos = Number(card.getAttribute('data-orbit-pos'));
        if (pos !== 0) {
          activeOrbit = idx;
          layoutOrbit(0);
        }
      });
    });

    orbitalStage?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepOrbit(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepOrbit(1); }
    });

    // Touch & pointer swipe with instant snap one-by-one left or right
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swiping = false;
    let lastSwipeAt = 0;

    function beginSwipe(x, y, target) {
      if (target.closest('button')) return;
      swipeStartX = x;
      swipeStartY = y;
      swiping = true;
      orbitalTrack.classList.add('is-dragging');
    }

    function moveSwipe(x, y) {
      if (!swiping) return;
      const dx = x - swipeStartX;
      const dy = y - swipeStartY;
      if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) {
        layoutOrbit(dx);
      }
    }

    function endSwipe(x) {
      if (!swiping) return;
      swiping = false;
      orbitalTrack.classList.remove('is-dragging');
      const dx = x - swipeStartX;
      if (Math.abs(dx) > 32 && Date.now() - lastSwipeAt > 180) {
        lastSwipeAt = Date.now();
        stepOrbit(dx < 0 ? 1 : -1);
      } else {
        layoutOrbit(0);
      }
    }

    orbitalTrack.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      if (t) beginSwipe(t.clientX, t.clientY, e.target);
    }, { passive: true });

    orbitalTrack.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (t) moveSwipe(t.clientX, t.clientY);
    }, { passive: true });

    orbitalTrack.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      if (t) endSwipe(t.clientX);
    }, { passive: true });

    orbitalTrack.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      beginSwipe(e.clientX, e.clientY, e.target);
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      moveSwipe(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return;
      endSwipe(e.clientX);
    });

    window.addEventListener('resize', () => layoutOrbit(0));
    layoutOrbit(0);
  }

  /* ------------------------------------------------------------------------
     14. Bidirectional Continuous Scroll-Across-Pages Navigation
         (Home -> About -> Menu -> Gallery -> Contact, and reverse scrolling up)
     ------------------------------------------------------------------------ */
  const PAGE_FLOW = [
    { slug: 'index', path: 'index.html', title: 'Home' },
    { slug: 'about', path: 'about.html', title: 'About' },
    { slug: 'menu', path: 'menu.html', title: 'Menu' },
    { slug: 'gallery', path: 'gallery.html', title: 'Gallery' },
    { slug: 'contact', path: 'contact.html', title: 'Contact' }
  ];

  const currentSlug = (window.location.pathname.replace(/\/+$/, '').split('/').pop() || 'index').replace(/\.html$/i, '') || 'index';
  const currentIdx = PAGE_FLOW.findIndex((p) => p.slug === currentSlug);

  if (currentIdx !== -1) {
    const prevPage = currentIdx > 0 ? PAGE_FLOW[currentIdx - 1] : null;
    const nextPage = currentIdx < PAGE_FLOW.length - 1 ? PAGE_FLOW[currentIdx + 1] : null;

    // Handle scroll entrance direction cleanly when arriving from neighbor page
    const urlParams = new URLSearchParams(window.location.search);
    const arriveDir = urlParams.get('scroll');
    let edgeLockedUntil = Date.now() + 900;

    if (arriveDir === 'down' || arriveDir === 'up') {
      document.body.classList.add(arriveDir === 'down' ? 'page-enter-down' : 'page-enter-up');
      if (arriveDir === 'up') {
        requestAnimationFrame(() => {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.max(0, maxScroll - 96), behavior: 'instant' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      urlParams.delete('scroll');
      const cleanQs = urlParams.toString();
      history.replaceState(null, '', window.location.pathname + (cleanQs ? `?${cleanQs}` : '') + window.location.hash);
    }

    // Build unobtrusive floating scroll-edge portal bar
    const portalBar = document.createElement('div');
    portalBar.className = 'scroll-portal-bar';
    portalBar.id = 'scroll-portal-bar';
    portalBar.setAttribute('aria-live', 'polite');
    portalBar.innerHTML = `
      <button id="scroll-portal-btn" class="scroll-portal-btn" type="button">Next Page</button>
      <div class="scroll-portal-meter" aria-hidden="true"><div id="scroll-portal-fill" class="scroll-portal-fill"></div></div>
    `;
    document.body.appendChild(portalBar);

    const portalBtn = portalBar.querySelector('#scroll-portal-btn');
    const portalFill = portalBar.querySelector('#scroll-portal-fill');

    let edgeDir = null; // 'down' or 'up'
    let edgeCharge = 0; // 0..100
    let decayTimer = null;
    let navigating = false;

    function navigateFlow(targetPage, dir) {
      if (!targetPage || navigating) return;
      navigating = true;
      document.body.classList.add('is-page-leaving');
      setTimeout(() => {
        window.location.href = `${targetPage.path}?scroll=${dir}`;
      }, 180);
    }

    function updatePortalUI() {
      if (!edgeDir) {
        portalBar.classList.remove('is-visible');
        return;
      }
      const target = edgeDir === 'down' ? nextPage : prevPage;
      if (!target) {
        portalBar.classList.remove('is-visible');
        return;
      }
      portalBtn.textContent = edgeDir === 'down'
        ? `Keep scrolling for ${target.title} →`
        : `↑ Keep scrolling for ${target.title}`;
      portalBtn.onclick = () => navigateFlow(target, edgeDir);
      if (portalFill) portalFill.style.width = `${Math.min(100, edgeCharge)}%`;
      portalBar.classList.add('is-visible');
    }

    function chargeEdge(dir, stepAmount) {
      if (navigating || Date.now() < edgeLockedUntil) return;
      const target = dir === 'down' ? nextPage : prevPage;
      if (!target) return;
      if (edgeDir !== dir) {
        edgeDir = dir;
        edgeCharge = 0;
      }
      edgeCharge = Math.min(100, edgeCharge + stepAmount);
      updatePortalUI();

      clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        edgeCharge = 0;
        if (edgeFillCheck()) updatePortalUI();
        else { edgeDir = null; updatePortalUI(); }
      }, 950);

      if (edgeCharge >= 100) {
        navigateFlow(target, dir);
      }
    }

    function isAtBottom() {
      const docH = document.documentElement.scrollHeight;
      return window.scrollY + window.innerHeight >= docH - 6;
    }

    function isAtTop() {
      return window.scrollY <= 4;
    }

    function edgeFillCheck() {
      if (nextPage && isAtBottom()) return 'down';
      if (prevPage && isAtTop()) return 'up';
      return null;
    }

    function isOverlayOrInput(target) {
      if (!target || !target.closest) return false;
      return Boolean(
        drawer.classList.contains('is-open') ||
        lb?.classList.contains('is-open') ||
        target.closest('.cart-drawer, .lightbox, input, textarea, select')
      );
    }

    window.addEventListener('scroll', () => {
      const edge = edgeFillCheck();
      if (!edge) {
        edgeDir = null;
        edgeCharge = 0;
        updatePortalUI();
      } else if (Date.now() >= edgeLockedUntil) {
        // Show ready indicator gently once user sits at bottom edge (or after scrolling up to top)
        if (edge === 'down' && !edgeDir) {
          edgeDir = 'down';
          edgeCharge = 0;
          updatePortalUI();
        }
      }
    }, { passive: true });

    window.addEventListener('wheel', (e) => {
      if (isOverlayOrInput(e.target)) return;
      if (e.deltaY > 12 && nextPage && isAtBottom()) {
        chargeEdge('down', Math.min(55, Math.max(28, Math.abs(e.deltaY) * 0.45)));
      } else if (e.deltaY < -12 && prevPage && isAtTop()) {
        chargeEdge('up', Math.min(55, Math.max(28, Math.abs(e.deltaY) * 0.45)));
      }
    }, { passive: true });

    // Mobile vertical edge-overscroll support
    let touchEdgeStartY = null;
    window.addEventListener('touchstart', (e) => {
      if (isOverlayOrInput(e.target) || e.target.closest?.('[data-orbital-stage]')) {
        touchEdgeStartY = null;
        return;
      }
      touchEdgeStartY = e.touches[0]?.clientY ?? null;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (touchEdgeStartY === null || isOverlayOrInput(e.target)) return;
      const curY = e.touches[0]?.clientY ?? touchEdgeStartY;
      const dy = curY - touchEdgeStartY;
      if (dy < -42 && nextPage && isAtBottom()) {
        chargeEdge('down', 40);
        touchEdgeStartY = curY;
      } else if (dy > 42 && prevPage && isAtTop()) {
        chargeEdge('up', 40);
        touchEdgeStartY = curY;
      }
    }, { passive: true });
  }
})();
