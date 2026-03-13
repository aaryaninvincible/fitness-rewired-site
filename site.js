(function () {
  const CART_KEY = "pt_cart";
  const USER_KEY = "pt_user";
  const OFFER_KEY = "pt_offer_last_seen";

  const readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJson = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  const getCart = () => readJson(CART_KEY, []);
  const setCart = (cart) => writeJson(CART_KEY, cart);

  const formatAED = (value) => `AED ${Number(value || 0).toFixed(2)}`;

  const updateCartCount = () => {
    const count = getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });
  };

  const addToCart = (item) => {
    const cart = getCart();
    const idx = cart.findIndex((c) => c.id === item.id);
    if (idx >= 0) {
      cart[idx].qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    setCart(cart);
    updateCartCount();
  };

  const bindAddToCart = () => {
    document.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id") || `item-${Date.now()}`;
        const name = btn.getAttribute("data-name") || "Fitness Product";
        const price = Number(btn.getAttribute("data-price") || 0);
        addToCart({ id, name, price });

        const alertEl = btn.closest(".product-card")?.querySelector(".inline-alert");
        if (alertEl) {
          alertEl.textContent = `${name} added to cart.`;
          setTimeout(() => {
            alertEl.textContent = "";
          }, 1600);
        }
      });
    });
  };

  const renderCartPage = () => {
    const body = document.querySelector("#cart-items");
    const totalEl = document.querySelector("#cart-total");
    const emptyEl = document.querySelector("#cart-empty");
    const clearBtn = document.querySelector("[data-clear-cart]");
    if (!body || !totalEl || !emptyEl) return;

    const paint = () => {
      const cart = getCart();
      body.innerHTML = "";

      if (!cart.length) {
        emptyEl.hidden = false;
        totalEl.textContent = formatAED(0);
        return;
      }

      emptyEl.hidden = true;
      let total = 0;

      cart.forEach((item, index) => {
        const line = Number(item.price) * Number(item.qty);
        total += line;
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${item.name}</td>
          <td>${item.qty}</td>
          <td>${formatAED(item.price)}</td>
          <td>${formatAED(line)}</td>
          <td><button class="secondary-btn primary-btn--small" type="button" data-remove-index="${index}">Remove</button></td>
        `;
        body.appendChild(tr);
      });

      totalEl.textContent = formatAED(total);

      body.querySelectorAll("[data-remove-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-remove-index"));
          const current = getCart();
          current.splice(idx, 1);
          setCart(current);
          updateCartCount();
          paint();
        });
      });
    };

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        setCart([]);
        updateCartCount();
        paint();
      });
    }

    paint();
  };

  const updateAuthState = () => {
    const user = readJson(USER_KEY, null);
    document.querySelectorAll("[data-auth-status]").forEach((el) => {
      el.textContent = user?.email ? `Signed in: ${user.email}` : "Not signed in";
    });

    document.querySelectorAll("[data-auth-link]").forEach((el) => {
      el.textContent = user?.email ? "Account" : "Login";
      if (user?.email) {
        el.setAttribute("href", "auth.html");
      }
    });
  };

  const injectOfferPopup = () => {
    if (document.body.getAttribute("data-offer-popup") === "false") return;

    const existing = document.querySelector(".offer-popup");
    if (existing) return;

    const popup = document.createElement("div");
    popup.className = "offer-popup";
    popup.innerHTML = `
      <div class="offer-popup-card" role="dialog" aria-modal="true" aria-label="Limited time offer">
        <h3>Limited Time Offer</h3>
        <p>Claim 30% off Pro Membership + free onboarding call. Offer pricing is shown in AED.</p>
        <div class="offer-popup-actions">
          <a class="primary-btn primary-btn--small" href="membership.html">View Membership</a>
          <button class="secondary-btn" type="button" data-close-offer>Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    popup.addEventListener("click", (event) => {
      if (event.target === popup || event.target.getAttribute("data-close-offer") !== null) {
        popup.classList.remove("is-open");
      }
    });

    const lastSeen = localStorage.getItem(OFFER_KEY);
    const today = new Date().toISOString().slice(0, 10);
    if (lastSeen !== today) {
      setTimeout(() => {
        popup.classList.add("is-open");
      }, 1200);
      localStorage.setItem(OFFER_KEY, today);
    }
  };

  const wireCartCheckout = () => {
    const stripeLinks = window.STRIPE_PAYMENT_LINKS || {};
    const checkoutUrl = stripeLinks.cart || stripeLinks.pro || "payment.html?plan=pro";
    document.querySelectorAll("[data-cart-checkout]").forEach((el) => {
      if (el.tagName.toLowerCase() === "a") {
        el.setAttribute("href", checkoutUrl);
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    bindAddToCart();
    renderCartPage();
    wireCartCheckout();
    updateAuthState();
    injectOfferPopup();
  });
})();

