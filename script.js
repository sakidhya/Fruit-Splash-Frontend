/* ===============================
   🍹 FruitSplash — Main Script
   Handles: navbar scroll, subscribe, search, cart counter
   =============================== */

// ==== Smooth scroll (optional, only for anchor links) ====
document.querySelectorAll('.nav-links a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ==== Subscribe form ====
const subscribeForm = document.querySelector('.subscribe-form');
if (subscribeForm) {
    subscribeForm.addEventListener('submit', e => {
        e.preventDefault();
        alert('Thank you for subscribing!');
        subscribeForm.reset();
    });
}

// ==== Search filter (only if search input exists) ====
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    const menuItems = document.querySelectorAll('.menu-item');
    searchInput.addEventListener('keyup', () => {
        const filter = searchInput.value.toLowerCase();
        menuItems.forEach(item => {
            const title = item.querySelector('h3').textContent.toLowerCase();
            item.style.display = title.includes(filter) ? 'block' : 'none';
        });
    });
}

// ==== 🍊 Full itemized cart (stored in localStorage) ====
(function () {
    const COUNT_KEY = 'fruitsplash_cartCount';
    const ITEMS_KEY = 'fruitsplash_cartItems';

    // load state and normalize legacy values
    function loadItems() {
        try {
            const raw = JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
            const normalized = raw.map(it => {
                const price = parseFloat(String(it.price).replace(/[^0-9.]/g, '')) || 0;
                const quantity = Number(it.quantity) || 0;
                return Object.assign({}, it, { price, quantity });
            });
            if (JSON.stringify(normalized) !== JSON.stringify(raw)) {
                localStorage.setItem(ITEMS_KEY, JSON.stringify(normalized));
            }
            return normalized;
        } catch (e) {
            return [];
        }
    }

    function saveItems(items) {
        localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
        // keep count in sync
        const count = items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
        localStorage.setItem(COUNT_KEY, String(count));
        updateBadges(count);
    }

    function updateBadges(count) {
        const badges = document.querySelectorAll('#cart-count, #cartCount');
        badges.forEach(el => {
            el.textContent = count > 0 ? count : '';
            el.classList && el.classList.add('pop');
            setTimeout(() => el.classList && el.classList.remove('pop'), 150);
        });
    }

    // Helper to format currency: show without decimals if whole number, otherwise two decimals
    function formatCurrency(amount) {
        const n = Number(amount) || 0;
        return '₹' + (Number.isInteger(n) ? String(n) : n.toFixed(2));
    }

    // Add item object: { id, name, price, image, quantity }
    function addItem(item) {
        const items = loadItems();
        const existing = items.find(i => i.id === item.id);
        if (existing) {
            existing.quantity = Number(existing.quantity || 0) + 1;
        } else {
            items.push(Object.assign({}, item, { quantity: 1 }));
        }
        saveItems(items);
    }

    // Called from product cards: read DOM to build item
    function addItemFromCard(btn) {
        const card = btn.closest('.juice-card, .menu-item, .product-card');
        if (!card) return;
        const nameEl = card.querySelector('h3');
        const priceEl = card.querySelector('.price');
        const imgEl = card.querySelector('img');
        const name = nameEl ? nameEl.textContent.trim() : 'Product';
        const price = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) || 0 : 0;
        const image = imgEl ? imgEl.getAttribute('src') : '';
        // id derived from name + image (simple)
        const id = (name + '|' + image).replace(/\s+/g, '-').toLowerCase();
        addItem({ id, name, price, image });
        // button feedback
        const original = btn.innerHTML;
        btn.innerHTML = '✅ Added';
        btn.disabled = true;
        setTimeout(() => {
            btn.innerHTML = original;
            btn.disabled = false;
        }, 800);
    }

    // Display cart items on cart page
    function displayCartItems() {
        const container = document.getElementById('cart-items');
        if (!container) return;
        const items = loadItems();
        if (items.length === 0) {
            container.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
            const totalEl = document.getElementById('cart-total-amount');
            if (totalEl) totalEl.textContent = formatCurrency(0);
            return;
        }

        let total = 0;
        container.innerHTML = '';
        items.forEach(it => {
            // Defensive parsing: price/quantity may sometimes be strings (from manual localStorage edits)
            const price = parseFloat(String(it.price).replace(/[^0-9.]/g, '')) || 0;
            const qty = Number(it.quantity) || 0;
            const itemTotal = price * qty;

            const row = document.createElement('div');
            row.className = 'cart-item';
            row.innerHTML = `
                <img src="${it.image}" alt="${it.name}">
                <div>
                    <h3>${it.name}</h3>
                    <p>${formatCurrency(price)}</p>
                </div>
                <div class="qty-control">
                    <button class="qty-minus" data-id="${it.id}">-</button>
                    <span class="qty" data-id="${it.id}">${qty}</span>
                    <button class="qty-plus" data-id="${it.id}">+</button>
                </div>
                <div class="item-total">${formatCurrency(itemTotal)}</div>
                <button class="remove-btn" data-id="${it.id}">×</button>
            `;
            container.appendChild(row);
            total += itemTotal;
        });
        const totalEl = document.getElementById('cart-total-amount');
        if (totalEl) totalEl.textContent = formatCurrency(total);

        // attach listeners
        container.querySelectorAll('.qty-plus').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; changeQuantity(id, 1);
        }));
        container.querySelectorAll('.qty-minus').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; changeQuantity(id, -1);
        }));
        container.querySelectorAll('.remove-btn').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; removeItem(id);
        }));
    }

    function changeQuantity(id, delta) {
        const items = loadItems();
        const it = items.find(x => x.id === id);
        if (!it) return;
        it.quantity = Math.max(0, (Number(it.quantity) || 0) + delta);
        if (it.quantity === 0) {
            const filtered = items.filter(x => x.id !== id);
            saveItems(filtered);
        } else {
            saveItems(items);
        }
        displayCartItems();
    }

    function removeItem(id) {
        const items = loadItems().filter(x => x.id !== id);
        saveItems(items);
        displayCartItems();
    }

    // attach Add buttons across site
    function attachAddButtons() {
        document.querySelectorAll('.add-to-cart, .add-btn').forEach(btn => {
            if (!btn.dataset.cartListener) {
                btn.addEventListener('click', (e) => addItemFromCard(btn));
                btn.dataset.cartListener = 'true';
            }
        });
    }

    // ==== Auth nav: show profile & sign-out when user is logged in ====
    function getStoredUser() {
        try { return JSON.parse(localStorage.getItem('fruitsplash_user') || 'null'); } catch (e) { return null; }
    }

    function manageAuthNav() {
        const user = getStoredUser();
        const navRight = document.querySelector('.nav-right');
        if (!navRight) return;

        // find existing login/register anchors (if any)
        const loginLink = navRight.querySelector('a[href="login.html"]');
        const registerLink = navRight.querySelector('a[href="register.html"]');

        if (user && user.name) {
            // build profile element
            const profile = document.createElement('div');
            profile.className = 'profile-link';
            profile.innerHTML = `
                <div class="user-name">Hi, ${user.name} <i class="fa-solid fa-caret-down"></i></div>
                <div class="profile-dropdown">
                    <div class="profile-info">
                        <p><strong>${user.name}</strong></p>
                        <p>${user.email || ''}</p>
						

                    </div>
                    <button class="sign-out-btn">Sign Out</button>
                </div>
            `;

            // insert profile before cart icon
            const cartIcon = navRight.querySelector('.cart-icon');
            if (loginLink) loginLink.remove();
            if (registerLink) registerLink.remove();
            if (cartIcon) navRight.insertBefore(profile, cartIcon);
            else navRight.appendChild(profile);

            // wire sign out
            const signBtn = profile.querySelector('.sign-out-btn');
            signBtn.addEventListener('click', () => {
                localStorage.removeItem('fruitsplash_user');
                // reload nav and redirect to login
                manageAuthNav();
                window.location.href = 'login.html';
            });
        } else {
            // ensure login/register links exist if user not logged in
            if (!loginLink) {
                const a = document.createElement('a'); a.href = 'login.html'; a.textContent = 'Login';
                navRight.insertBefore(a, navRight.querySelector('.cart-icon'));
            }
            if (!registerLink) {
                const a = document.createElement('a'); a.href = 'register.html'; a.textContent = 'Register';
                navRight.insertBefore(a, navRight.querySelector('.cart-icon'));
            }
        }
    }

    // init
    document.addEventListener('DOMContentLoaded', () => {
        // update badge from items
        const items = loadItems();
        const count = items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
        updateBadges(count);
        // manage auth/nav (show profile if logged in)
        manageAuthNav();
        attachAddButtons();
        if (window.location.pathname.includes('cart.html')) displayCartItems();

        // Clear cart button (if present)
        const clearBtn = document.getElementById('clearCart');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                saveItems([]);
                displayCartItems();
            });
        }
    });

    // expose helpers
    window.changeQuantity = changeQuantity;
    window.removeItem = removeItem;
    window.FruitSplashCart = {
        addItemFromCard,
        getItems: loadItems,
        clear: () => { saveItems([]); }
    };
})();

/* ------------------------------
   Profile icon enhancer
   Finds any `.profile-link` created by `manageAuthNav()` and
   replaces the textual "Hi, NAME" with a user icon button, then
   wires toggle/close keyboard and outside-click behavior.
   ------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const profile = document.querySelector('.nav-right .profile-link');
    if (!profile) return;

    // if markup already matches icon style (has .user-btn), skip
    if (profile.querySelector('.user-btn')) return;

    // attempt to extract name/email from pre-existing content
    let name = '';
    let email = '';
    const nameNode = profile.querySelector('.user-name');
    if (nameNode) {
        // "Hi, NAME" or similar
        name = nameNode.textContent.replace(/^Hi,\s*/i, '').trim();
    }
    const infoName = profile.querySelector('.profile-info p strong');
    if (infoName) name = infoName.textContent.trim();
    const infoEmail = profile.querySelector('.profile-info p:nth-of-type(2)');
    if (infoEmail) email = infoEmail.textContent.trim();

    // replace inner HTML with compact icon + dropdown
    profile.innerHTML = `
        <button class="user-btn" aria-expanded="false" aria-haspopup="true" title="User menu">
            <span class="user-icon"><i class="fa-solid fa-user"></i></span>
        </button>
        <div class="profile-dropdown" role="menu" aria-hidden="true">
            <div class="profile-info">
                <p><strong>${name}</strong></p>
                <p>${email}</p>
            </div>
            <button class="sign-out-btn" role="menuitem">Sign Out</button>
        </div>
    `;

    const userBtn = profile.querySelector('.user-btn');
    const dropdown = profile.querySelector('.profile-dropdown');
    const signBtn = profile.querySelector('.sign-out-btn');

    if (!userBtn || !dropdown || !signBtn) return;

    function closeProfile() {
        profile.classList.remove('open');
        userBtn.setAttribute('aria-expanded', 'false');
        dropdown.setAttribute('aria-hidden', 'true');
    }
    function openProfile() {
        profile.classList.add('open');
        userBtn.setAttribute('aria-expanded', 'true');
        dropdown.setAttribute('aria-hidden', 'false');
    }

    userBtn.addEventListener('click', (e) => { e.stopPropagation(); profile.classList.contains('open') ? closeProfile() : openProfile(); });
    userBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); userBtn.click(); }
        if (e.key === 'Escape') closeProfile();
    });

    signBtn.addEventListener('click', () => {
        localStorage.removeItem('fruitsplash_user');
        // rebuild nav to show Login/Register again
        if (typeof manageAuthNav === 'function') manageAuthNav();
        window.location.href = 'login.html';
    });

    // close when clicking outside
    document.addEventListener('click', (e) => { if (!profile.contains(e.target)) closeProfile(); });

    // close on ESC
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProfile(); });
});





/* ------------------------------
   👤 User Profile Dropdown Enhancer
   When user icon clicked → shows My Profile + Sign Out
   ------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
  const profile = document.querySelector('.nav-right .profile-link');
  if (!profile) return;

  // get stored user
  let user = null;
  try { user = JSON.parse(localStorage.getItem('fruitsplash_user') || 'null'); } catch(e){}

  const name = user?.name || 'User';
  const email = user?.email || '';

  // replace content with icon + dropdown
  profile.innerHTML = `
    <button class="user-btn" aria-expanded="false" aria-haspopup="true" title="User menu">
      <span class="user-icon"><i class="fa-solid fa-user-circle"></i></span>
    </button>
    <div class="profile-dropdown" role="menu" aria-hidden="true">
      <div class="profile-info">
        <p><strong>${name}</strong></p>
      
      </div>
      <hr>
      <button class="my-profile-btn" role="menuitem">My Profile</button>
      <button class="sign-out-btn" role="menuitem">Sign Out</button>
    </div>
  `;

  const userBtn = profile.querySelector('.user-btn');
  const dropdown = profile.querySelector('.profile-dropdown');
  const signBtn = profile.querySelector('.sign-out-btn');
  const profileBtn = profile.querySelector('.my-profile-btn');

  // open/close behavior
  function closeMenu() {
    profile.classList.remove('open');
    userBtn.setAttribute('aria-expanded', 'false');
    dropdown.setAttribute('aria-hidden', 'true');
  }

  function openMenu() {
    profile.classList.add('open');
    userBtn.setAttribute('aria-expanded', 'true');
    dropdown.setAttribute('aria-hidden', 'false');
  }

  userBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profile.classList.contains('open') ? closeMenu() : openMenu();
  });

  document.addEventListener('click', (e) => {
    if (!profile.contains(e.target)) closeMenu();
  });

  // actions
  profileBtn.addEventListener('click', () => {
    window.location.href = 'profile.html';
  });

  signBtn.addEventListener('click', () => {
    localStorage.removeItem('fruitsplash_user');
    if (typeof manageAuthNav === 'function') manageAuthNav();
    window.location.href = 'login.html';
  });
});

