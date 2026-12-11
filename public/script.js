let PRODUCTS = [];
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const money = n => '₹' + Number(n).toLocaleString('en-IN');
const getProduct = id => PRODUCTS.find(p => p.id === Number(id));
const catInfo = id => CATEGORIES.find(c => c.id === id);
const catName = id => (catInfo(id) || {}).name || id;
const discountPct = p => Math.round((1 - p.price / p.old) * 100);

function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (e) {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        // Storage may be blocked by the browser.
    }
}

const page = document.body.dataset.page;

let cart = load('se_cart', []);
let coupon = load('se_coupon', '');
let wish = load('se_wish', []);
let recent = load('se_recent', []);

const state = {
    cat: 'all',
    sort: 'featured',
    price: 'all',
    q: ''
};

const HEART = `
<svg viewBox="0 0 24 24" width="18" height="18" stroke-linejoin="round">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
    2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
    C13.09 3.81 14.76 3 16.5 3
    19.58 3 22 5.42 22 8.5
    22 12.28 18.6 15.36 13.45 20.03L12 21.35z"/>
</svg>`;

function artStyle(p) {
    return `--c1:${p.c1};--c2:${p.c2};--c3:${p.c3}`;
}

function artHTML(p) {
    return `
        <div class="p-art" style="${artStyle(p)}">
            <img src="images/${p.id}.jpg"
                 alt="${p.name}"
                 loading="lazy"
                 onerror="this.remove()">
        </div>`;
}

/* ---------------- 2. SHARED LAYOUT ---------------- */

function renderLayout() {
    const links = [
        ['index.html', 'Home', 'home'],
        ['collections.html', 'Collections', 'collections'],
        ['about.html', 'About Us', 'about'],
        ['contact.html', 'Contact Us', 'contact']
    ];

    $('#site-header').innerHTML = `
        <div class="topbar">
            Free shipping above ₹3,000 &nbsp;·&nbsp;
            Use code <b>SAREE10</b> for 10% off
        </div>

        <header class="navbar" id="navbar">
            <div class="container nav-inner">

                <a href="index.html" class="logo">
                    Saree <span>Elegance</span>
                </a>

                <nav aria-label="Main">
                    <ul class="nav-links" id="nav-links">
                        ${links.map(l => `
                            <li>
                                <a href="${l[0]}"
                                   class="${page === l[2] ? 'active' : ''}">
                                    ${l[1]}
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </nav>

                <div class="search-wrap">
                    <form class="search-box" id="search-form" autocomplete="off">
                        <svg width="18" height="18" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor"
                             stroke-width="2" stroke-linecap="round">
                            <circle cx="11" cy="11" r="7"/>
                            <path d="m20 20-3.5-3.5"/>
                        </svg>

                        <input type="text"
                               id="search-input"
                               placeholder="Search silk, bridal, cotton…"
                               aria-label="Search sarees">
                    </form>

                    <div class="suggestions" id="suggestions"></div>
                </div>

                <div class="nav-actions">

                    <button class="icon-btn" id="wish-btn"
                            aria-label="Open wishlist">
                        <svg width="20" height="20" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor"
                             stroke-width="2" stroke-linejoin="round">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36
                            2 12.28 2 8.5 2 5.42 4.42 3 7.5 3
                            c1.74 0 3.41.81 4.5 2.09
                            C13.09 3.81 14.76 3 16.5 3
                            19.58 3 22 5.42 22 8.5
                            c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                        <span class="badge" id="wish-count"
                              style="display:none">0</span>
                    </button>

                    <button class="icon-btn" id="cart-btn"
                            aria-label="Open cart">
                        <svg width="20" height="20" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor"
                             stroke-width="2" stroke-linecap="round">
                            <path d="M6 7h12l-1 13H7L6 7Z"/>
                            <path d="M9 7a3 3 0 0 1 6 0"/>
                        </svg>
                        <span class="badge" id="cart-count">0</span>
                    </button>

                    <button class="icon-btn hamburger" id="hamburger"
                            aria-label="Menu">
                        <svg width="20" height="20" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor"
                             stroke-width="2" stroke-linecap="round">
                            <path d="M4 7h16M4 12h16M4 17h16"/>
                        </svg>
                    </button>

                </div>
            </div>
        </header>`;

    $('#site-footer').innerHTML = `
        <footer class="footer-slim">
            <div class="container footer-row">

                <a href="index.html" class="logo">
                    Saree <span>Elegance</span>
                </a>

                <ul>
                    ${links.map(l => `
                        <li><a href="${l[0]}">${l[1]}</a></li>
                    `).join('')}
                </ul>

                <p>© 2026 Saree Elegance. All rights reserved.</p>
            </div>
        </footer>`;

    $('#overlay-root').innerHTML = `
        <div class="overlay" id="overlay"></div>

        <aside class="drawer" id="drawer" aria-label="Shopping cart">

            <div class="drawer-head">
                <h3>Your Cart</h3>
                <button class="close-btn" id="drawer-close"
                        aria-label="Close cart">✕</button>
            </div>

            <div class="ship-bar">
                <span id="ship-text"></span>
                <div class="ship-track">
                    <div class="ship-fill" id="ship-fill"></div>
                </div>
            </div>

            <div class="cart-items" id="cart-items"></div>

            <div class="drawer-foot" id="drawer-foot">

                <div class="coupon">
                    <input type="text" id="coupon-input"
                           placeholder="Coupon code (try SAREE10)">
                    <button id="coupon-apply">Apply</button>
                </div>

                <div class="coupon-msg" id="coupon-msg"></div>

                <div class="sum-row">
                    <span>Subtotal</span>
                    <span id="sum-sub">₹0</span>
                </div>

                <div class="sum-row">
                    <span>Discount</span>
                    <span id="sum-disc">−₹0</span>
                </div>

                <div class="sum-row">
                    <span>Shipping</span>
                    <span id="sum-ship">₹0</span>
                </div>

                <div class="sum-row total">
                    <span>Total</span>
                    <span id="sum-total">₹0</span>
                </div>

                <button class="btn btn-primary" id="checkout-btn">
                    Proceed to Checkout
                </button>

                <button class="clear-link" id="clear-cart">
                    Clear cart
                </button>
            </div>
        </aside>

        <aside class="drawer" id="wish-drawer" aria-label="Wishlist">

            <div class="drawer-head">
                <h3>Your Wishlist</h3>
                <button class="close-btn" id="wish-close"
                        aria-label="Close wishlist">✕</button>
            </div>

            <div class="cart-items" id="wish-items"></div>

            <div class="drawer-foot" id="wish-foot">
                <button class="btn btn-primary" id="wish-addall">
                    Add All to Cart
                </button>
            </div>
        </aside>

        <div class="modal" id="modal" role="dialog" aria-modal="true"></div>
        <div class="toast" id="toast"></div>

        <button class="to-top" id="to-top" aria-label="Back to top">
            ↑
        </button>`;
}

/* ---------------- 3. PRODUCT CARD ---------------- */

function productCard(p, i = 0) {
    return `
    <article class="card"
             style="animation-delay:${Math.min(i, 11) * 50}ms">

        <div class="card-media" data-view="${p.id}">
            ${artHTML(p)}

            ${p.badge ? `<span class="tag">${p.badge}</span>` : ''}

            <button class="wish ${wish.includes(p.id) ? 'active' : ''}"
                    data-wish="${p.id}"
                    aria-label="Save ${p.name} to wishlist">
                ${HEART}
            </button>

            <button class="quick" data-view="${p.id}" tabindex="-1">
                Quick view
            </button>

            <span class="card-image-caption">SAREE ELEGANCE</span>
        </div>

        <div class="card-body">

            <div class="card-heading-row">
                <span class="card-cat">${catName(p.cat)}</span>

                <span class="rate">
                    ★ ${p.rating}
                    <small>(${p.reviews})</small>
                </span>
            </div>

            <h3>${p.name}</h3>

            <p class="card-meta">
                ${p.fabric}
                <span aria-hidden="true">·</span>
                ${p.work}
            </p>

            <p class="card-desc">${p.desc}</p>

            <div class="card-purchase-row">
                <div class="price-block">
                    <strong>${money(p.price)}</strong>
                    <del>${money(p.old)}</del>
                    <span class="off-txt">${discountPct(p)}% off</span>
                </div>
            </div>

            <button class="add-btn" data-add="${p.id}">
                <span>Add to Cart</span>
                <span aria-hidden="true">→</span>
            </button>

        </div>
    </article>`;
}

/* ---------------- 4. CART ---------------- */

const cartCount = () =>
    cart.reduce((s, i) => s + i.qty, 0);

const cartSubtotal = () =>
    cart.reduce((s, i) => {
        const p = getProduct(i.id);
        return s + (p ? p.price * i.qty : 0);
    }, 0);

function addToCart(id, qty = 1) {
    const item = cart.find(i => i.id === Number(id));

    if (item) {
        item.qty += qty;
    } else {
        cart.push({ id: Number(id), qty });
    }

    persistCart();

    const p = getProduct(id);
    if (p) showToast(`✅ ${p.name} added to cart`);

    const badge = $('#cart-count');
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === Number(id));
    if (!item) return;

    item.qty += delta;

    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== Number(id));
    }

    persistCart();
}

function removeItem(id) {
    cart = cart.filter(i => i.id !== Number(id));
    persistCart();
}

function persistCart() {
    save('se_cart', cart);
    renderCart();
}

function renderCart() {
    $('#cart-count').textContent = cartCount();

    const box = $('#cart-items');
    const foot = $('#drawer-foot');

    if (!cart.length) {
        box.innerHTML = `
            <div class="cart-empty">
                <div>🛍️</div>
                <h4>Your cart is empty</h4>
                <p>Add some beautiful sarees!</p>
            </div>`;

        foot.style.display = 'none';
    } else {
        foot.style.display = '';

        box.innerHTML = cart.map(i => {
            const p = getProduct(i.id);
            if (!p) return '';

            return `
            <div class="cart-item">

                <div class="ci-thumb p-art" style="${artStyle(p)}">
                    <img src="images/${p.id}.jpg"
                         alt=""
                         onerror="this.remove()">
                </div>

                <div class="ci-info">
                    <h5>${p.name}</h5>
                    <small>${catName(p.cat)}</small>

                    <div class="ci-price">
                        ${money(p.price * i.qty)}
                    </div>

                    <div class="qty">
                        <button data-dec="${p.id}"
                                aria-label="Decrease">−</button>
                        <span>${i.qty}</span>
                        <button data-inc="${p.id}"
                                aria-label="Increase">+</button>
                    </div>
                </div>

                <button class="ci-remove"
                        data-remove="${p.id}"
                        aria-label="Remove">🗑</button>
            </div>`;
        }).join('');
    }

    const sub = cartSubtotal();
    const rate = COUPONS[coupon] || 0;
    const disc = Math.round(sub * rate);
    const net = sub - disc;
    const ship = sub === 0 || net >= FREE_SHIP_AT
        ? 0
        : SHIPPING_FEE;

    $('#sum-sub').textContent = money(sub);
    $('#sum-disc').textContent = '−' + money(disc);
    $('#sum-ship').textContent = ship === 0 ? 'FREE' : money(ship);
    $('#sum-total').textContent = money(net + ship);

    $('#ship-fill').style.width =
        Math.min(100, (net / FREE_SHIP_AT) * 100) + '%';

    $('#ship-text').textContent = sub === 0
        ? `Add items worth ${money(FREE_SHIP_AT)} for free shipping`
        : net < FREE_SHIP_AT
            ? `Add ${money(FREE_SHIP_AT - net)} more for FREE shipping 🚚`
            : '🎉 You have unlocked FREE shipping!';

    if (coupon && COUPONS[coupon]) {
        setCouponMsg(
            `Coupon ${coupon} applied — ${Math.round(rate * 100)}% off`,
            true
        );
    }
}

function setCouponMsg(text, ok) {
    const el = $('#coupon-msg');
    el.textContent = text;
    el.className = 'coupon-msg ' + (ok ? 'ok' : 'bad');
}

function applyCoupon() {
    const code = $('#coupon-input').value.trim().toUpperCase();

    if (!code) {
        return setCouponMsg('Please enter a coupon code.', false);
    }

    if (!COUPONS[code]) {
        return setCouponMsg('Invalid coupon code.', false);
    }

    coupon = code;
    save('se_coupon', coupon);
    renderCart();
}

function openCart() {
    $('#drawer').classList.add('open');
    $('#overlay').classList.add('show');
    document.body.classList.add('no-scroll');
}

function closeAll() {
    $('#drawer').classList.remove('open');
    $('#wish-drawer').classList.remove('open');
    $('#modal').classList.remove('open');
    $('#overlay').classList.remove('show');
    document.body.classList.remove('no-scroll');
}

function checkout() {
    if (!cart.length) return;

    const total = $('#sum-total').textContent;
    const orderId = 'SE' + Math.floor(100000 + Math.random() * 900000);

    $('#drawer').classList.remove('open');

    $('#modal').innerHTML = `
        <button class="close-btn" data-close aria-label="Close">✕</button>

        <div class="success-box">
            <div class="tick">✓</div>
            <h2>Order Placed Successfully!</h2>

            <p>
                Thank you for shopping with Saree Elegance.<br>
                Order ID: <b>${orderId}</b>
                &nbsp;|&nbsp;
                Amount: <b>${total}</b><br>
                <small>
                    (Demo checkout — connect a payment gateway to go live.)
                </small>
            </p>

            <button class="btn btn-primary" data-close>
                Continue Shopping
            </button>
        </div>`;

    $('#modal').classList.add('open');

    cart = [];
    coupon = '';

    save('se_coupon', '');
    persistCart();
}

/* ---------------- 5. SEARCH ---------------- */

function searchProducts(q) {
    q = q.trim().toLowerCase();

    if (!q) return [];

    return PRODUCTS.filter(p =>
        [
            p.name,
            catName(p.cat),
            p.fabric,
            p.work,
            p.desc
        ].join(' ').toLowerCase().includes(q)
    );
}

function initSearch() {
    const input = $('#search-input');
    const box = $('#suggestions');

    input.addEventListener('input', () => {
        const q = input.value;

        if (page === 'collections') {
            state.q = q;

            if (q.trim() && state.cat !== 'all') {
                state.cat = 'all';
                renderTabs();
            }

            renderCollection();
        }

        if (!q.trim()) {
            return box.classList.remove('show');
        }

        const res = searchProducts(q).slice(0, 5);

        box.innerHTML = res.length
            ? res.map(p => `
                <div class="sg-item" data-view="${p.id}">
                    <div class="sg-thumb p-art"
                         style="${artStyle(p)}"></div>

                    <div>
                        <h5>${p.name}</h5>
                        <small>
                            ${catName(p.cat)} • ${money(p.price)}
                        </small>
                    </div>
                </div>
            `).join('')
            : `<div class="sg-empty">No sarees found for “${q}”</div>`;

        box.classList.add('show');
    });

    $('#search-form').addEventListener('submit', e => {
        e.preventDefault();

        const q = input.value.trim();
        box.classList.remove('show');

        if (page !== 'collections') {
            location.href = 'collections.html' +
                (q ? '?q=' + encodeURIComponent(q) : '');
        }
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.search-wrap')) {
            box.classList.remove('show');
        }
    });
}

/* ---------------- 6. COLLECTIONS PAGE ---------------- */

function initCollections() {
    const params = new URLSearchParams(location.search);

    state.cat = catInfo(params.get('cat'))
        ? params.get('cat')
        : 'all';

    state.q = params.get('q') || '';

    $('#search-input').value = state.q;

    $('#sort').addEventListener('change', e => {
        state.sort = e.target.value;
        renderCollection();
    });

    $('#price-filter').addEventListener('change', e => {
        state.price = e.target.value;
        renderCollection();
    });

    renderTabs();
    renderCollection();
}

function renderTabs() {
    const count = id =>
        id === 'all'
            ? PRODUCTS.length
            : PRODUCTS.filter(p => p.cat === id).length;

    $('#tabs').innerHTML = [
        { id: 'all', name: 'All Sarees' },
        ...CATEGORIES
    ].map(c => `
        <button class="tab ${state.cat === c.id ? 'active' : ''}"
                data-cat="${c.id}"
                role="tab">
            ${c.name}
            <span>${count(c.id)}</span>
        </button>
    `).join('');
}

function setCategory(id) {
    state.cat = id;
    renderTabs();
    renderCollection();
}

function renderCollection() {
    let list = [...PRODUCTS];

    if (state.cat !== 'all') {
        list = list.filter(p => p.cat === state.cat);
    }

    if (state.q.trim()) {
        const ids = searchProducts(state.q).map(p => p.id);
        list = list.filter(p => ids.includes(p.id));
    }

    if (state.price !== 'all') {
        const [min, max] = state.price.split('-').map(Number);

        list = list.filter(p =>
            p.price >= min && p.price < max
        );
    }

    switch (state.sort) {
        case 'low':
            list.sort((a, b) => a.price - b.price);
            break;

        case 'high':
            list.sort((a, b) => b.price - a.price);
            break;

        case 'rating':
            list.sort((a, b) => b.rating - a.rating);
            break;

        case 'name':
            list.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    const info = catInfo(state.cat);

    $('#cat-title').textContent =
        info ? info.name : 'All Sarees';

    $('#cat-tag').textContent =
        info ? info.tag : 'Our complete range of handpicked sarees';

    const intro = $('#cat-intro');

    intro.style.animation = 'none';
    void intro.offsetWidth;
    intro.style.animation = '';

    // "All" view with no search, price filter or custom sort:
    // group the sarees under their category headings.
    const grouped = state.cat === 'all'
        && !state.q.trim()
        && state.price === 'all'
        && state.sort === 'featured';

    if (grouped) {
        const order = CATEGORIES.map(c => c.id);
        list.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
    }

    let html = '';
    let lastCat = '';

    list.forEach((p, i) => {
        if (grouped && p.cat !== lastCat) {
            lastCat = p.cat;
            const c = catInfo(p.cat);

            html += `
                <div class="group-head">
                    <h4>${c.name}</h4>
                    <p>${c.tag}</p>
                </div>`;
        }

        html += productCard(p, i);
    });

    $('#product-grid').innerHTML = html;

    $('#empty').hidden = list.length > 0;

    $('#result-count').textContent =
        `Showing ${list.length} saree${list.length === 1 ? '' : 's'}` +
        (state.q.trim() ? ` for “${state.q.trim()}”` : '');
}

function clearFilters() {
    Object.assign(state, {
        cat: 'all',
        sort: 'featured',
        price: 'all',
        q: ''
    });

    $('#sort').value = 'featured';
    $('#price-filter').value = 'all';
    $('#search-input').value = '';

    renderTabs();
    renderCollection();
}

/* ---------------- 7. QUICK VIEW, WISHLIST, RECENT ---------------- */

function openQuickView(id) {
    const p = getProduct(id);

    if (!p) return;

    trackRecent(id);

    $('#modal').innerHTML = `
        <button class="close-btn" data-close aria-label="Close">✕</button>

        <div class="qv-grid">

            <div class="qv-media">
                ${artHTML(p)}
            </div>

            <div class="qv-info">

                <span class="qv-cat">${catName(p.cat)}</span>

                <h2>${p.name}</h2>

                <div class="qv-rate">
                    ${'★'.repeat(Math.round(p.rating))}
                    <span>${p.rating} (${p.reviews} reviews)</span>
                </div>

                <p>${p.desc}</p>

                <ul class="qv-meta">
                    <li><b>Fabric</b> ${p.fabric}</li>
                    <li><b>Work</b> ${p.work}</li>
                    <li><b>Length</b> 5.5 m saree + 0.8 m blouse piece</li>
                    <li><b>Care</b> Dry clean recommended</li>
                </ul>

                <div class="qv-price">
                    ${money(p.price)}
                    <del>${money(p.old)}</del>
                </div>

                <div class="qv-actions">

                    <div class="qty">
                        <button data-qv="-1">−</button>
                        <span id="qv-n">1</span>
                        <button data-qv="1">+</button>
                    </div>

                    <button class="btn btn-primary"
                            id="qv-add"
                            data-id="${p.id}">
                        Add to Cart
                    </button>

                    <button class="btn btn-ghost wish-inline
                            ${wish.includes(p.id) ? 'active' : ''}"
                            data-wish="${p.id}">
                        ${HEART} Wishlist
                    </button>

                </div>
            </div>
        </div>`;

    $('#modal').classList.add('open');
    $('#overlay').classList.add('show');
    document.body.classList.add('no-scroll');
}

function toggleWish(id) {
    id = Number(id);

    const wasSaved = wish.includes(id);

    wish = wasSaved
        ? wish.filter(x => x !== id)
        : [id, ...wish];

    save('se_wish', wish);

    syncHearts();
    renderWish();

    showToast(
        wasSaved
            ? 'Removed from wishlist'
            : '❤️ Saved to wishlist'
    );
}

function syncHearts() {
    $$('[data-wish]').forEach(b => {
        b.classList.toggle(
            'active',
            wish.includes(Number(b.dataset.wish))
        );
    });

    const n = $('#wish-count');

    n.textContent = wish.length;
    n.style.display = wish.length ? '' : 'none';

    n.classList.remove('bump');
    void n.offsetWidth;
    n.classList.add('bump');
}

function renderWish() {
    const list = wish.map(getProduct).filter(Boolean);

    $('#wish-foot').style.display =
        list.length ? '' : 'none';

    $('#wish-items').innerHTML = list.length
        ? list.map(p => `
            <div class="cart-item">

                <div class="ci-thumb p-art"
                     style="${artStyle(p)}">
                    <img src="images/${p.id}.jpg"
                         alt=""
                         onerror="this.remove()">
                </div>

                <div class="ci-info">
                    <h5>${p.name}</h5>
                    <small>${catName(p.cat)}</small>
                    <div class="ci-price">${money(p.price)}</div>

                    <button class="add-btn mini" data-add="${p.id}">
                        Add to Cart
                    </button>
                </div>

                <button class="ci-remove"
                        data-wrm="${p.id}"
                        aria-label="Remove from wishlist">🗑</button>
            </div>
        `).join('')
        : `
            <div class="cart-empty">
                <div>🤍</div>
                <h4>Your wishlist is empty</h4>
                <p>Tap the heart on any saree to save it here.</p>
            </div>`;
}

function openWish() {
    $('#wish-drawer').classList.add('open');
    $('#overlay').classList.add('show');
    document.body.classList.add('no-scroll');
}

function addAllWishToCart() {
    wish.forEach(id => {
        const item = cart.find(i => i.id === id);

        if (item) {
            item.qty += 1;
        } else {
            cart.push({ id, qty: 1 });
        }
    });

    persistCart();
    closeAll();
    showToast('✅ Wishlist added to cart');
}

function trackRecent(id) {
    id = Number(id);

    recent = [
        id,
        ...recent.filter(x => x !== id)
    ].slice(0, 4);

    save('se_recent', recent);
    renderRecent();
}

function renderRecent() {
    const box = $('#recent');

    if (!box) return;

    const list = recent.map(getProduct).filter(Boolean);

    box.hidden = list.length === 0;

    const grid = $('#recent-grid');
    if (!grid) return;

    grid.innerHTML = list.map(p => `
        <div class="rv" data-view="${p.id}">

            <div class="rv-thumb p-art"
                 style="${artStyle(p)}">
                <img src="images/${p.id}.jpg"
                     alt=""
                     onerror="this.remove()">
            </div>

            <div>
                <h5>${p.name}</h5>
                <small>${catName(p.cat)}</small>
                <b>${money(p.price)}</b>
            </div>
        </div>
    `).join('');
}

/* ---------------- 8. EFFECTS & CONTACT FORM ---------------- */

let toastTimer;

function showToast(msg) {
    const t = $('#toast');

    t.textContent = msg;
    t.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        t.classList.remove('show');
    }, 2400);
}

function initReveal() {
    const items = $$('.reveal');

    if (!('IntersectionObserver' in window)) {
        return items.forEach(i => i.classList.add('visible'));
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                en.target.classList.add('visible');
                io.unobserve(en.target);
            }
        });
    }, { threshold: 0.12 });

    items.forEach((el, i) => {
        el.style.transitionDelay = (i % 4) * 90 + 'ms';
        io.observe(el);
    });
}

function initCounters() {
    const run = el => {
        const target = Number(el.dataset.target);
        const dec = Number(el.dataset.decimals || 0);
        const suffix = el.dataset.suffix || '';

        const start = performance.now();
        const dur = 1600;

        const step = now => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);

            el.textContent =
                (target * eased).toFixed(dec) + suffix;

            if (t < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    };

    const els = $$('.count');

    if (!('IntersectionObserver' in window)) {
        return els.forEach(el => {
            el.textContent =
                el.dataset.target + (el.dataset.suffix || '');
        });
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                run(en.target);
                io.unobserve(en.target);
            }
        });
    }, { threshold: 0.6 });

    els.forEach(el => io.observe(el));
}

function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = Object.fromEntries(new FormData(form).entries());

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Submission failed');
            }

            alert(result.message);
            form.reset();

        } catch (error) {
            console.error('Contact form error:', error);
            alert('Unable to send message. Please try again.');
        }
    });
}


function bindEvents() {
    document.addEventListener('click', e => {
        const t = e.target;

        // Wishlist
        const heart = t.closest('[data-wish]');
        if (heart) {
            return toggleWish(heart.dataset.wish);
        }

        const wrm = t.closest('[data-wrm]');
        if (wrm) {
            return toggleWish(wrm.dataset.wrm);
        }

        if (t.closest('#wish-btn')) return openWish();
        if (t.closest('#wish-close')) return closeAll();
        if (t.closest('#wish-addall')) return addAllWishToCart();

        if (t.closest('[data-clearrecent]')) {
            recent = [];
            save('se_recent', recent);
            return renderRecent();
        }

        // Add to cart
        const add = t.closest('[data-add]');

        if (add) {
            addToCart(add.dataset.add);

            const original = add.innerHTML;

            add.innerHTML = '<span>Added ✓</span>';
            add.classList.add('added');

            setTimeout(() => {
                add.innerHTML = original;
                add.classList.remove('added');
            }, 1200);

            return;
        }

        // Quick view
        const view = t.closest('[data-view]');

        if (view) {
            $('#suggestions').classList.remove('show');
            return openQuickView(view.dataset.view);
        }

        // Category tabs
        const tab = t.closest('[data-cat]');

        if (tab) {
            return setCategory(tab.dataset.cat);
        }

        if (t.closest('#cart-btn')) return openCart();

        if (
            t.closest('#drawer-close') ||
            t.closest('[data-close]') ||
            t.id === 'overlay'
        ) {
            return closeAll();
        }

        // Cart quantity controls
        const inc = t.closest('[data-inc]');
        if (inc) return changeQty(inc.dataset.inc, 1);

        const dec = t.closest('[data-dec]');
        if (dec) return changeQty(dec.dataset.dec, -1);

        const rem = t.closest('[data-remove]');
        if (rem) return removeItem(rem.dataset.remove);

        // Coupon and checkout
        if (t.closest('#coupon-apply')) return applyCoupon();
        if (t.closest('#checkout-btn')) return checkout();

        if (t.closest('#clear-cart')) {
            cart = [];
            coupon = '';
            save('se_coupon', '');
            return persistCart();
        }

        // Clear filters (empty-state button + sidebar link)
        if (t.closest('#clear-filters, [data-clear-filters]')) {
            return clearFilters();
        }

        // Quick-view quantity
        const qv = t.closest('[data-qv]');

        if (qv) {
            const n = $('#qv-n');

            n.textContent = Math.max(
                1,
                Number(n.textContent) + Number(qv.dataset.qv)
            );

            return;
        }

        const qvAdd = t.closest('#qv-add');

        if (qvAdd) {
            addToCart(
                qvAdd.dataset.id,
                Number($('#qv-n').textContent)
            );

            return closeAll();
        }

        // Navigation and page controls
        if (t.closest('#hamburger')) {
            return $('#nav-links').classList.toggle('open');
        }

        if (t.closest('#to-top')) {
            return window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeAll();
    });

    window.addEventListener('scroll', () => {
        const navbar = $('#navbar');
        const toTop = $('#to-top');

        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 10);
        }

        if (toTop) {
            toTop.classList.toggle('show', window.scrollY > 600);
        }
    }, { passive: true });
}

/* ---------------- 10. START-UP ---------------- */


/* ---------------- 10. START-UP ---------------- */

document.addEventListener('DOMContentLoaded', async () => {
    renderLayout();

    initSearch();
    bindEvents();

    try {
        const response = await fetch('/api/products');

        if (!response.ok) {
            throw new Error('Failed to load products: ' + response.status);
        }

        PRODUCTS = await response.json();

        console.log('Products loaded:', PRODUCTS.length);

        renderCart();
        renderWish();
        renderRecent();
        syncHearts();

        if (page === 'collections') {
            initCollections();
        }

    } catch (error) {
        console.error('Product loading error:', error);

        const grid = $('#product-grid');
        if (grid) {
            grid.innerHTML = '<p>Unable to load sarees. Please refresh the page.</p>';
        }
    }

    initContactForm();
    initReveal();
    initCounters();
});
document.addEventListener("DOMContentLoaded", () => {
    const animations = [
        { id: "craft-animation", path: "/animations/craft.json" },
        { id: "quality-animation", path: "/animations/quality.json" },
        { id: "prices-animation", path: "/animations/prices.json" },
        { id: "customer-animation", path: "/animations/customer.json" }
    ];

    animations.forEach(({ id, path }) => {
        const container = document.getElementById(id);

        if (!container) return;

        lottie.loadAnimation({
            container: container,
            renderer: "svg",
            loop: true,
            autoplay: true,
            path: path
        });
    });
});

// HOMEPAGE AUTOMATIC BANNER SLIDESHOW

document.addEventListener("DOMContentLoaded", () => {
    const slides = document.querySelectorAll(".hero-slide");
    const indicators = document.querySelectorAll(".hero-slide-indicators button");

    if (!slides.length || !indicators.length) return;

    let currentSlide = 0;
    let slideTimer;

    function showSlide(index) {
        slides[currentSlide].classList.remove("active");
        indicators[currentSlide].classList.remove("active");

        currentSlide = index;

        slides[currentSlide].classList.add("active");
        indicators[currentSlide].classList.add("active");
    }

    function nextSlide() {
        showSlide((currentSlide + 1) % slides.length);
    }

    function startSlideshow() {
        clearInterval(slideTimer);
        slideTimer = setInterval(nextSlide, 4000);
    }

    indicators.forEach((indicator, index) => {
        indicator.addEventListener("click", () => {
            showSlide(index);
            startSlideshow();
        });
    });

    startSlideshow();
});
