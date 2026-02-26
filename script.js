// ===== API CONFIG =====
const BACKEND_PORT = 5000;
const API_URL = (() => {
    try {
        const { protocol, hostname, port } = window.location;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            if (port === String(BACKEND_PORT)) return '';
            return `http://localhost:${BACKEND_PORT}`;
        }
        if (protocol === 'file:') return `http://localhost:${BACKEND_PORT}`;
        return '';
    } catch (e) {
        return '';
    }
})();

// ===== SUPABASE CLIENT =====
let sb = window.supabaseClient;
// Re-check for client in case of race conditions
const getSB = () => sb || window.supabaseClient;

// ===== PRODUCT LOADING =====
const fetchProducts = async () => {
    try {
        const client = getSB();
        if (client) {
            const { data, error } = await client.from('products').select('*');
            if (!error && data) return data;
        }

        const response = await fetch(`${API_URL}/api/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        return await response.json();
    } catch (error) {
        console.error('Error fetching products:', error);
        return null;
    }
};

const renderProducts = (products) => {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    if (!products || products.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <p>No flowers found at the moment. Please try refreshing or check back later.</p>
                <button class="btn btn-secondary" onclick="location.reload()">Refresh Page</button>
            </div>
        `;
        return;
    }

    productsGrid.innerHTML = '';
    products.forEach(product => {
        // Fix image path if it's missing the assets/ prefix or has a Supabase placeholder
        let imgPath = product.image;
        if (!imgPath || imgPath.includes('placeholder') || imgPath.includes('placeholder-image')) {
            imgPath = 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&q=80&w=800';
        } else if (!imgPath.startsWith('http') && !imgPath.startsWith('assets/')) {
            imgPath = `assets/${imgPath}`;
        }

        const productHtml = `
            <div class="product-card" data-category="${product.category}">
                <div class="product-image">
                    <img src="${imgPath}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&q=80&w=800'">
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">$${(product.price || 0).toFixed(2)}</p>
                    <div class="product-actions">
                        <button class="btn btn-secondary add-to-cart" data-product="${product.name}"
                            data-price="${product.price}" data-image="${imgPath}">Add to Cart</button>
                        <button class="btn btn-primary buy-now" data-product="${product.name}" 
                            data-price="${product.price}" data-image="${imgPath}">Buy Now</button>
                    </div>
                </div>
            </div>
        `;
        productsGrid.insertAdjacentHTML('beforeend', productHtml);
    });

    observeProducts();
};

const observeProducts = () => {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.product-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });
};

// ===== CART DRAWER LOGIC =====
const injectCartDrawer = () => {
    if (document.getElementById('cartDrawer')) return;

    const drawerHtml = `
        <div class="cart-overlay" id="cartOverlay"></div>
        <div class="cart-drawer" id="cartDrawer">
            <div class="cart-drawer-header">
                <h2>Your Shopping Cart</h2>
                <button class="cart-close" id="cartClose">&times;</button>
            </div>
            <div class="cart-items" id="cartDrawerItems"></div>
            <div class="cart-drawer-footer">
                <div class="cart-total-row">
                    <span>Subtotal:</span>
                    <span id="cartDrawerTotal">$0.00</span>
                </div>
                <button class="btn btn-primary btn-full" id="cartToCheckout">Proceed to Checkout</button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', drawerHtml);
};

injectCartDrawer();

const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartToggle = document.getElementById('cartToggle');
const cartCountElements = document.querySelectorAll('.cart-count');
const cartDrawerItems = document.getElementById('cartDrawerItems');
const cartDrawerTotal = document.getElementById('cartDrawerTotal');
const cartToCheckout = document.getElementById('cartToCheckout');

// ===== AUTHENTICATION CHECK & MODAL =====
const isLoggedIn = () => localStorage.getItem('isLoggedIn') === 'true';

const checkAuthAsync = async () => {
    // Quick check for bypass/offline
    const localStatus = localStorage.getItem('isLoggedIn') === 'true';
    if (localStatus) return true;

    const client = getSB();
    if (client) {
        try {
            const { data: { session }, error } = await client.auth.getSession();
            if (session?.user) {
                localStorage.setItem('isLoggedIn', 'true');
                return true;
            }
        } catch (e) {
            console.warn('Auth check failed:', e);
        }
    }
    return false;
};

const injectAuthModal = () => {
    if (document.getElementById('authModalOverlay')) return;

    const modalHtml = `
        <div class="modal-overlay" id="authModalOverlay" role="dialog" aria-modal="true" aria-label="Sign in required">
            <div class="auth-modal">
                <button class="modal-close" id="modalClose" aria-label="Close">&times;</button>
                <div class="modal-icon">🌸</div>
                <h2 class="modal-title">Sign In to Shop</h2>
                <p class="modal-text">Please sign in or create a free account to browse and purchase our floral collections.</p>

                <form class="modal-signin-form" id="modalSigninForm">
                    <div class="modal-input-group">
                        <input type="email" id="modalEmail" class="modal-input" placeholder="Email address" required autocomplete="email">
                    </div>
                    <div class="modal-input-group">
                        <input type="password" id="modalPassword" class="modal-input" placeholder="Password" required autocomplete="current-password">
                    </div>
                    <div id="modalError" class="modal-error" style="display:none;"></div>
                    <button type="submit" class="btn btn-primary btn-full" id="modalSigninBtn">Sign In &rarr;</button>
                </form>

                <div class="modal-divider"><span>or</span></div>
                <div class="modal-actions">
                    <a href="signup.html" class="btn btn-secondary btn-full">Create a Free Account</a>
                    <div style="margin-top: 1rem; text-align: center;">
                        <button type="button" id="devBypass" style="background: none; border: none; font-size: 0.8rem; color: #ccc; cursor: pointer; text-decoration: underline;">Developer Bypass (Instant Test)</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const overlay = document.getElementById('authModalOverlay');
    const closeBtn = document.getElementById('modalClose');
    const modalForm = document.getElementById('modalSigninForm');
    const modalError = document.getElementById('modalError');
    const devBypass = document.getElementById('devBypass');

    if (closeBtn) closeBtn.onclick = () => overlay.classList.remove('active');
    if (overlay) overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove('active'); };

    if (devBypass) {
        devBypass.onclick = () => {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', 'test-user@bloomstem.com');
            window.location.href = 'cart.html';
        };
    }

    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('modalEmail').value;
            const password = document.getElementById('modalPassword').value;
            const btn = document.getElementById('modalSigninBtn');

            if (modalError) modalError.style.display = 'none';
            if (btn) { btn.textContent = 'Signing in...'; btn.disabled = true; }

            try {
                const client = getSB();
                if (client) {
                    const { error } = await client.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                }
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', email);
                overlay.classList.remove('active');

                // If they were adding to cart, take them to the cart
                window.location.href = 'cart.html';
            } catch (err) {
                if (modalError) {
                    let msg = err.message || 'Login failed';
                    if (msg.toLowerCase().includes('invalid login credentials')) {
                        msg = 'Invalid email or password. <br><a href="signup.html" style="color:var(--primary-color); font-weight:700;">New here? Create a free account &rarr;</a>';
                    }
                    modalError.innerHTML = msg;
                    modalError.style.display = 'block';
                }
                if (btn) { btn.textContent = 'Sign In →'; btn.disabled = false; }
            }
        });
    }
};

// Handle Signup/Signin Pages
const setupAuthPages = () => {
    const signupForm = document.getElementById('signupForm');
    const signinForm = document.getElementById('signinForm');

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password')?.value;
            const fullName = document.getElementById('fullname')?.value;

            if (confirmPassword && password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }

            try {
                const client = getSB();
                if (client) {
                    const { error } = await client.auth.signUp({
                        email,
                        password,
                        options: { data: { full_name: fullName } }
                    });
                    if (error) throw error;
                    alert('Signup successful! Redirecting to your cart...');
                }
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', email);
                window.location.href = 'cart.html';
            } catch (err) {
                alert(err.message || 'Signup failed');
            }
        });
    }

    if (signinForm) {
        signinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const client = getSB();
                if (client) {
                    const { error } = await client.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                }
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', email);
                window.location.href = 'cart.html';
            } catch (err) {
                let msg = err.message || 'Login failed';
                if (msg.toLowerCase().includes('invalid login credentials')) {
                    alert('Invalid email or password. If you haven\'t joined us yet, please click "Create Account" below!');
                } else {
                    alert(msg);
                }
            }
        });
    }
};

const showAuthModal = () => {
    injectAuthModal();
    const overlay = document.getElementById('authModalOverlay');
    if (overlay) overlay.classList.add('active');
};

// ===== CART ACTIONS =====
const updateCartCount = () => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const count = cart.reduce((acc, item) => acc + (item.quantity || 0), 0);
        if (cartCountElements) cartCountElements.forEach(el => el.textContent = count);
    } catch (e) { console.error(e); }
};

const renderCartDrawer = () => {
    if (!cartDrawerItems || !cartDrawerTotal) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartDrawerItems.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartDrawerItems.innerHTML = '<div class="cart-empty-msg">Your cart is empty</div>';
        cartDrawerTotal.textContent = '$0.00';
        return;
    }

    cart.forEach((item, index) => {
        const itemHtml = `
            <div class="cart-item">
                <img src="${item.image || 'assets/placeholder.jpg'}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${(item.price || 0).toFixed(2)}</div>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
                    </div>
                    <div class="cart-item-remove" onclick="removeCartItem(${index})">Remove</div>
                </div>
            </div>
        `;
        cartDrawerItems.insertAdjacentHTML('beforeend', itemHtml);
        total += (item.price || 0) * (item.quantity || 0);
    });

    cartDrawerTotal.textContent = `$${total.toFixed(2)}`;
};

const toggleDrawer = (forceOpen = null, useOverlay = true) => {
    if (!cartDrawer || !cartOverlay) return;
    const shouldOpen = forceOpen !== null ? forceOpen : !cartDrawer.classList.contains('active');

    if (shouldOpen) {
        renderCartDrawer();
        cartDrawer.classList.add('active');
        if (useOverlay) {
            cartOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    } else {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
};

// Global Delegation for Cart Buttons
document.body.addEventListener('click', async (e) => {
    const btn = e.target.closest('.add-to-cart, .buy-now');
    if (!btn) return;

    e.preventDefault();
    const productName = btn.getAttribute('data-product');
    const productPrice = parseFloat(btn.getAttribute('data-price'));
    const productImage = btn.getAttribute('data-image');

    const authed = await checkAuthAsync();
    if (!authed) {
        showAuthModal();
        return;
    }

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(i => i.name === productName);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ name: productName, price: productPrice, image: productImage, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    // 3. Handle Navigation
    if (btn.classList.contains('buy-now')) {
        // Buy Now goes straight to checkout
        window.location.href = 'checkout.html';
    } else {
        // Add to Cart goes to the full-screen cart management page
        window.location.href = 'cart.html';
    }
});

// Setup Listeners
if (cartToggle) cartToggle.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = 'cart.html';
});
if (cartClose) cartClose.addEventListener('click', () => toggleDrawer(false));
if (cartOverlay) cartOverlay.addEventListener('click', () => toggleDrawer(false));
if (cartToCheckout) cartToCheckout.addEventListener('click', () => window.location.href = 'checkout.html');

window.changeQty = (index, delta) => {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart[index]) {
        cart[index].quantity = Math.max(0, (cart[index].quantity || 1) + delta);
        if (cart[index].quantity < 1) cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCartDrawer();
        updateCartCount();
        if (window.location.pathname.includes('checkout.html')) renderCheckoutPage();
    }
};

window.removeCartItem = (index) => {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartDrawer();
    updateCartCount();
    if (window.location.pathname.includes('checkout.html')) renderCheckoutPage();
};

const renderCheckoutPage = () => {
    const container = document.getElementById('orderSummaryContainer');
    if (!container) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let itemsHtml = '';
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<h2>Order Summary</h2><p>Your cart is empty.</p>';
        return;
    }

    cart.forEach(item => {
        total += item.price * item.quantity;
        itemsHtml += `
            <div class="summary-item" style="display: flex; gap: 1rem; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color);">
                <img src="${item.image || 'assets/placeholder.jpg'}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1;">
                    <div style="font-weight: 600;">${item.name}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Qty: ${item.quantity} × $${item.price.toFixed(2)}</div>
                </div>
                <div style="font-weight: 700;">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `;
    });

    container.innerHTML = `
        <h2>Order Summary</h2>
        <div class="summary-list">
            ${itemsHtml}
        </div>
        <div class="summary-totals" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 2px solid var(--primary-color);">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <span>Subtotal</span>
                <span>$${total.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                <span>Shipping</span>
                <span style="color: var(--primary-color); font-weight: 700;">FREE</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 800; color: var(--primary-color);">
                <span>Total</span>
                <span>$${total.toFixed(2)}</span>
            </div>
        </div>
    `;
};

// ===== SEARCH, FILTERS & UI =====
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize UI (Non-blocking)
    injectCartDrawer();
    updateCartCount();

    // 2. Auth Sync (Parallel)
    checkAuthAsync().then(authStatus => {
        const signInLinks = document.querySelectorAll('.sign-in-nav');
        if (authStatus) {
            const userEmail = localStorage.getItem('userEmail') || 'User';
            signInLinks.forEach(link => {
                link.textContent = 'Account';
                link.href = '#';
                link.onclick = (e) => {
                    e.preventDefault();
                    if (confirm('Sign out?')) {
                        localStorage.clear();
                        location.reload();
                    }
                };
            });
        }
    });

    // 3. Product Loading (Parallel & Faster)
    const productsGrid = document.getElementById('productsGrid');
    const isProductsPage = window.location.pathname.includes('products.html') || productsGrid;

    if (isProductsPage && productsGrid) {
        // Show loading state if grid is currently empty or has broken static content
        if (productsGrid.children.length === 0) {
            productsGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;">Loading our collections...</div>';
        }

        // Try fetching with a small retry if Supabase isn't ready
        const loadWithRetry = async (retries = 2) => {
            for (let i = 0; i < retries; i++) {
                const products = await fetchProducts();
                if (products && products.length > 0) {
                    renderProducts(products);
                    return;
                }
                if (i < retries - 1) await new Promise(r => setTimeout(r, 1000)); // Wait 1s before retry
            }
            // If still no products, don't clear the grid if it has static content, 
            // but ensure static images are fixed
            document.querySelectorAll('.product-image img').forEach(img => {
                if (!img.complete || img.naturalWidth === 0) {
                    img.src = 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&q=80&w=800';
                }
            });
        };

        loadWithRetry();
    }

    if (window.location.pathname.includes('checkout.html')) {
        renderCheckoutPage();
    }

    // Auth Pages Setup
    setupAuthPages();

    // Misc UI
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    if (hamburger && navMenu) {
        hamburger.onclick = () => {
            navMenu.classList.toggle('active');
            const spans = hamburger.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translateY(8px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translateY(-8px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        };
    }

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.getAttribute('data-category');
            document.querySelectorAll('.product-card').forEach(card => {
                const cardCat = card.getAttribute('data-category');
                card.style.display = (category === 'all' || cardCat === category) ? 'block' : 'none';
            });
        };
    });

    const search = document.getElementById('productSearch');
    if (search) {
        search.oninput = (e) => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('.product-card').forEach(card => {
                const title = card.querySelector('.product-name')?.textContent.toLowerCase() || '';
                card.style.display = title.includes(query) ? 'block' : 'none';
            });
        };
    }
});

// ===== GOOGLE PAY INTEGRATION (Professional Setup) =====
const baseRequest = {
    apiVersion: 2,
    apiVersionMinor: 0
};

const allowedCardNetworks = ["AMEX", "DISCOVER", "INTERAC", "JCB", "MASTERCARD", "VISA"];
const allowedCardAuthMethods = ["PAN_ONLY", "CRYPTOGRAM_3DS"];

const tokenizationSpecification = {
    type: 'PAYMENT_GATEWAY',
    parameters: {
        'gateway': 'example',
        'gatewayMerchantId': 'exampleGatewayMerchantId'
    }
};

const baseCardPaymentMethod = {
    type: 'CARD',
    parameters: {
        allowedAuthMethods: allowedCardAuthMethods,
        allowedCardNetworks: allowedCardNetworks
    }
};

const cardPaymentMethod = Object.assign(
    {},
    baseCardPaymentMethod,
    { tokenizationSpecification: tokenizationSpecification }
);

let paymentsClient = null;

function getGoogleIsReadyToPayRequest() {
    return Object.assign(
        {},
        baseRequest,
        {
            allowedPaymentMethods: [baseCardPaymentMethod]
        }
    );
}

function getGooglePaymentDataRequest() {
    const paymentDataRequest = Object.assign({}, baseRequest);
    paymentDataRequest.allowedPaymentMethods = [cardPaymentMethod];
    paymentDataRequest.transactionInfo = getGoogleTransactionInfo();
    paymentDataRequest.merchantInfo = {
        merchantName: 'Bloom & Stem Floral Design'
    };
    return paymentDataRequest;
}

function getGoogleTransactionInfo() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
    return {
        countryCode: 'US',
        currencyCode: 'USD',
        totalPriceStatus: 'FINAL',
        totalPrice: total.toFixed(2)
    };
}

function onGooglePayLoaded() {
    paymentsClient = new google.payments.api.PaymentsClient({ environment: 'TEST' });
    const isReadyToPayRequest = getGoogleIsReadyToPayRequest();

    paymentsClient.isReadyToPay(isReadyToPayRequest)
        .then(function (response) {
            if (response.result) {
                addGooglePayButton();
            }
        })
        .catch(function (err) {
            console.error("GPay Ready Error:", err);
        });
}

function addGooglePayButton() {
    const container = document.getElementById('google-pay-button');
    if (!container) return;

    const button = paymentsClient.createButton({
        buttonColor: 'black',
        buttonType: 'buy',
        onClick: onGooglePayButtonClicked
    });
    container.innerHTML = ''; // Clear loading state
    container.appendChild(button);
}

function onGooglePayButtonClicked() {
    const paymentDataRequest = getGooglePaymentDataRequest();
    paymentsClient.loadPaymentData(paymentDataRequest)
        .then(function (paymentData) {
            processPayment(paymentData);
        })
        .catch(function (err) {
            console.error("Payment Failed:", err);
        });
}

function processPayment(paymentData) {
    console.log("Payment Success:", paymentData);
    // Simulate server side processing
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((s, i) => s + (i.price * i.quantity), 0);

    // Clear cart and redirect
    localStorage.removeItem('cart');
    window.location.href = 'confirmation.html';
}

window.onGooglePayLoaded = onGooglePayLoaded;
