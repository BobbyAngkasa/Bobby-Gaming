// ===== GLOBAL VARIABLES =====
let cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];
let darkMode = localStorage.getItem('nexus_darkMode') === 'true';
let currentFilter = 'all';
let chatMessages = [
    {
        id: 1,
        sender: 'bot',
        message: 'Hello! Welcome to Nexus Gaming Support. How can I help you today?',
        time: 'Just now'
    }
];

// ===== DOM ELEMENTS =====
// Update untuk switch baru
const darkModeToggle = document.getElementById('dark-mode-toggle');
const cartButton = document.getElementById('cartButton');
const cartSidebar = document.querySelector('.cart-sidebar');
const cartOverlay = document.querySelector('.cart-overlay');
const closeCart = document.querySelector('.close-cart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const cartSubtotal = document.getElementById('cartSubtotal');
const productsGrid = document.getElementById('productsGrid');
const categoriesGrid = document.getElementById('categoriesGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const chatButton = document.getElementById('chatButton');
const chatPopup = document.getElementById('chatPopup');
const closeChat = document.querySelector('.close-chat');
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');
const sendMessage = document.getElementById('sendMessage');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const backToTop = document.querySelector('.back-to-top');
const loadingScreen = document.querySelector('.loading-screen');
const checkoutBtn = document.querySelector('.checkout-btn');
const continueShopping = document.querySelector('.continue-shopping');
const viewAllBtn = document.querySelector('.view-all-btn');
const copyPromoBtn = document.querySelector('.copy-promo');
const toastContainer = document.getElementById('toastContainer');

// ===== DARK MODE =====
function initDarkMode() {
    // Set initial state based on localStorage
    if (darkModeToggle) {
        darkModeToggle.checked = darkMode;
        
        // Apply theme
        if (darkMode) {
            document.body.classList.add('light-mode');
        }
        
        // Add event listener
        darkModeToggle.addEventListener('change', toggleDarkMode);
    }
}

function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('nexus_darkMode', darkMode);
    
    if (darkMode) {
        document.body.classList.add('light-mode');
        showToast('Light Mode', 'Switched to light theme', 'success');
    } else {
        document.body.classList.remove('light-mode');
        showToast('Dark Mode', 'Switched to dark theme', 'success');
    }
}

// Update the rest of the initializeApp function
async function initializeApp() {
    try {
        // Show loading screen
        showLoadingScreen();
        
        // Initialize core functionality
        initDarkMode();
        initCart();
        initScrollAnimations();
        initEventListeners();
        initMobileMenu();
        initChat();
        
        // Render content
        await Promise.all([
            renderProducts(),
            renderCategories()
        ]);
        
        // Hide loading screen
        setTimeout(() => {
            hideLoadingScreen();
        }, 1000);
        
        // Show welcome message
        setTimeout(() => {
            showToast('Welcome to Nexus Gaming!', 'Explore our premium gaming hardware.', 'success');
        }, 1200);
        
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Error', 'Failed to initialize application. Please refresh.', 'error');
        hideLoadingScreen();
    }
}

// Update event listeners untuk keyboard shortcut
function initEventListeners() {
    // ... existing event listeners ...
    
    // Add keyboard shortcut for dark mode (Ctrl/Cmd + D)
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + D untuk toggle dark mode
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            if (darkModeToggle) {
                darkModeToggle.checked = !darkModeToggle.checked;
                toggleDarkMode();
            }
        }
        
        // ... other shortcuts ...
    });
    
    // Add event listener to navbar toggle
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', toggleDarkMode);
    }
    
    // Also add to mobile toggle if exists
    if (darkModeToggleMobile) {
        darkModeToggleMobile.addEventListener('change', toggleDarkMode);
    }
}

function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('nexus_darkMode', darkMode);
    
    if (darkMode) {
        document.body.classList.add('light-mode');
        showToast('Light Mode', 'Switched to light theme', 'success');
    } else {
        document.body.classList.remove('light-mode');
        showToast('Dark Mode', 'Switched to dark theme', 'success');
    }
    
    // Sync both toggles
    if (darkModeToggle) darkModeToggle.checked = darkMode;
    if (darkModeToggleMobile) darkModeToggleMobile.checked = darkMode;
}

// Update initialization untuk sync kedua toggle
function syncDarkModeToggles() {
    if (darkModeToggle && darkModeToggleMobile) {
        darkModeToggle.checked = darkMode;
        darkModeToggleMobile.checked = darkMode;
    }
}

// Dalam initializeApp(), tambahkan:
async function initializeApp() {
    try {
        // Show loading screen
        showLoadingScreen();
        
        // Initialize core functionality
        initDarkMode();
        syncDarkModeToggles(); // Tambah ini
        initCart();
        initScrollAnimations();
        initEventListeners();
        initMobileMenu();
        initChat();
        
        // ... rest of the code
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Error', 'Failed to initialize application. Please refresh.', 'error');
        hideLoadingScreen();
    }
}

// ===== UPDATE EVENT LISTENERS =====
function initEventListeners() {
    // Cart functionality
    if (cartButton) cartButton.addEventListener('click', toggleCart);
    if (closeCart) closeCart.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);
    if (continueShopping) continueShopping.addEventListener('click', toggleCart);
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active state
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter products
            const category = button.dataset.category;
            renderProducts(category);
            
            // Scroll to products if not visible
            const productsSection = document.getElementById('products');
            if (productsSection) {
                const rect = productsSection.getBoundingClientRect();
                if (rect.top < 0 || rect.bottom > window.innerHeight) {
                    productsSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
    
    // Nav links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            
            if (targetId.startsWith('#')) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    // Smooth scroll
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                    
                    // Update active state
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                    
                    // Close mobile menu if open
                    if (window.innerWidth <= 768 && navMenu.classList.contains('active')) {
                        closeMobileMenu();
                    }
                }
            }
        });
    });
    
    // Checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('Empty Cart', 'Your cart is empty. Add some products first!', 'warning');
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            showToast('Checkout', `Proceeding to checkout with total: $${total.toFixed(2)}`, 'success');
            
            // In a real application, this would redirect to checkout page
            setTimeout(() => {
                alert(`Checkout Complete!\n\nTotal: $${total.toFixed(2)}\n\nThank you for your purchase!`);
                cart = [];
                saveCart();
                updateCartCount();
                updateCartDisplay();
                toggleCart();
            }, 1500);
        });
    }
    
    // View all products button
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            renderProducts('all');
            filterButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelector('.filter-btn[data-category="all"]').classList.add('active');
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Copy promo code
    if (copyPromoBtn) {
        copyPromoBtn.addEventListener('click', () => {
            navigator.clipboard.writeText('NEXUS15').then(() => {
                showToast('Promo Code Copied!', 'Use code NEXUS15 at checkout for 15% off.', 'success');
            }).catch(() => {
                showToast('Error', 'Failed to copy promo code. Please try again.', 'error');
            });
        });
    }
    
    // Hero buttons
    document.querySelectorAll('.hero .btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!e.target.hash) return;
            e.preventDefault();
            const target = document.querySelector(e.target.hash);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + D untuk toggle dark mode
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            toggleDarkMode();
        }
        
        // Esc untuk close cart/chat
        if (e.key === 'Escape') {
            if (cartSidebar.classList.contains('active')) {
                toggleCart();
            }
            if (chatPopup.classList.contains('active')) {
                closeChatPopup();
            }
        }
    });
}

// ===== PRODUCT DATA =====
const products = [
    {
        id: 1,
        name: "Intel Core i9-13900K",
        category: "cpu",
        price: 589.99,
        description: "24-core, 32-thread processor with up to 5.8GHz boost",
        icon: "fas fa-microchip",
        badge: "BEST SELLER",
        specs: ["24 Cores", "32 Threads", "5.8GHz Boost", "LGA 1700"]
    },
    {
        id: 2,
        name: "AMD Ryzen 9 7950X",
        category: "cpu",
        price: 649.99,
        description: "16-core, 32-thread Zen 4 processor",
        icon: "fas fa-microchip",
        badge: "NEW",
        specs: ["16 Cores", "32 Threads", "5.7GHz Boost", "AM5"]
    },
    {
        id: 3,
        name: "NVIDIA RTX 4090",
        category: "gpu",
        price: 1599.99,
        description: "24GB GDDR6X, DLSS 3, Ray Tracing",
        icon: "fas fa-gamepad",
        badge: "FLAGSHIP",
        specs: ["24GB GDDR6X", "DLSS 3", "Ray Tracing", "PCIe 4.0"]
    },
    {
        id: 4,
        name: "AMD Radeon RX 7900 XTX",
        category: "gpu",
        price: 999.99,
        description: "24GB GDDR6, RDNA 3 Architecture",
        icon: "fas fa-gamepad",
        badge: "HOT",
        specs: ["24GB GDDR6", "RDNA 3", "DisplayPort 2.1", "PCIe 4.0"]
    },
    {
        id: 5,
        name: "ASUS ROG Maximus Z790",
        category: "motherboard",
        price: 699.99,
        description: "Intel Z790, DDR5, PCIe 5.0",
        icon: "fas fa-server",
        badge: "PREMIUM",
        specs: ["Intel Z790", "DDR5", "PCIe 5.0", "WiFi 6E"]
    },
    {
        id: 6,
        name: "G.Skill Trident Z5 RGB",
        category: "ram",
        price: 199.99,
        description: "32GB (2x16GB) DDR5 6000MHz",
        icon: "fas fa-memory",
        badge: "RGB",
        specs: ["32GB (2x16GB)", "DDR5 6000MHz", "CL36", "RGB"]
    },
    {
        id: 7,
        name: "Corsair RM1000x",
        category: "psu",
        price: 189.99,
        description: "1000W 80+ Gold Fully Modular",
        icon: "fas fa-plug",
        badge: "GOLD",
        specs: ["1000W", "80+ Gold", "Fully Modular", "140mm Fan"]
    },
    {
        id: 8,
        name: "Samsung 990 Pro 2TB",
        category: "storage",
        price: 179.99,
        description: "PCIe 4.0 NVMe M.2 SSD",
        icon: "fas fa-hdd",
        badge: "FAST",
        specs: ["2TB", "PCIe 4.0", "7450MB/s Read", "6900MB/s Write"]
    },
    {
        id: 9,
        name: "NZXT H9 Flow",
        category: "case",
        price: 159.99,
        description: "Dual-chamber Mid-Tower ATX Case",
        icon: "fas fa-desktop",
        badge: "POPULAR",
        specs: ["Mid-Tower", "Dual-Chamber", "Tempered Glass", "ATX"]
    },
    {
        id: 10,
        name: "Corsair iCUE H150i",
        category: "cooling",
        price: 199.99,
        description: "360mm RGB Liquid CPU Cooler",
        icon: "fas fa-fan",
        badge: "RGB",
        specs: ["360mm Radiator", "RGB Fans", "Pump Block", "Intel/AMD"]
    },
    {
        id: 11,
        name: "AMD Ryzen 7 7800X3D",
        category: "cpu",
        price: 449.99,
        description: "8-core with 3D V-Cache technology",
        icon: "fas fa-microchip",
        badge: "GAMING",
        specs: ["8 Cores", "16 Threads", "3D V-Cache", "AM5"]
    },
    {
        id: 12,
        name: "NVIDIA RTX 4070 Ti",
        category: "gpu",
        price: 799.99,
        description: "12GB GDDR6X, DLSS 3",
        icon: "fas fa-gamepad",
        badge: "VALUE",
        specs: ["12GB GDDR6X", "DLSS 3", "Ray Tracing", "PCIe 4.0"]
    }
];

const categories = [
    { id: "cpu", name: "Processors", icon: "fas fa-microchip", count: 3, color: "#00d9ff" },
    { id: "gpu", name: "Graphics Cards", icon: "fas fa-gamepad", count: 3, color: "#ff2a6d" },
    { id: "motherboard", name: "Motherboards", icon: "fas fa-server", count: 1, color: "#8a2be2" },
    { id: "ram", name: "Memory", icon: "fas fa-memory", count: 1, color: "#00ff88" },
    { id: "psu", name: "Power Supplies", icon: "fas fa-plug", count: 1, color: "#ffaa00" },
    { id: "storage", name: "Storage", icon: "fas fa-hdd", count: 1, color: "#00bfff" },
    { id: "case", name: "PC Cases", icon: "fas fa-desktop", count: 1, color: "#9d4edd" },
    { id: "cooling", name: "Cooling", icon: "fas fa-fan", count: 1, color: "#00d9ff" }
];

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    try {
        // Show loading screen
        showLoadingScreen();
        
        // Initialize core functionality
        initDarkMode();
        initCart();
        initScrollAnimations();
        initEventListeners();
        initMobileMenu();
        initChat();
        
        // Render content
        await Promise.all([
            renderProducts(),
            renderCategories()
        ]);
        
        // Hide loading screen
        setTimeout(() => {
            hideLoadingScreen();
        }, 1000);
        
        // Show welcome message
        setTimeout(() => {
            showToast('Welcome to Nexus Gaming!', 'Explore our premium gaming hardware.', 'success');
        }, 1200);
        
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Error', 'Failed to initialize application. Please refresh.', 'error');
        hideLoadingScreen();
    }
}

// ===== LOADING SCREEN =====
function showLoadingScreen() {
    if (loadingScreen) {
        loadingScreen.style.display = 'flex';
        document.body.classList.add('no-scroll');
    }
}

function hideLoadingScreen() {
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            document.body.classList.remove('no-scroll');
        }, 500);
    }
}

// ===== DARK MODE =====
function initDarkMode() {
    if (darkMode) {
        document.body.classList.add('light-mode');
        darkModeToggle.checked = true;
    }
    
    darkModeToggle.addEventListener('change', toggleDarkMode);
}

function toggleDarkMode() {
    darkMode = darkModeToggle.checked;
    localStorage.setItem('nexus_darkMode', darkMode);
    
    if (darkMode) {
        document.body.classList.add('light-mode');
        showToast('Light Mode', 'Switched to light theme', 'success');
    } else {
        document.body.classList.remove('light-mode');
        showToast('Dark Mode', 'Switched to dark theme', 'success');
    }
}

// ===== MOBILE MENU =====
function initMobileMenu() {
    if (!mobileMenuBtn || !navMenu) return;
    
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target) && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        }
    });
    
    // Close menu when clicking nav links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                closeMobileMenu();
            }
        });
    });
}

function toggleMobileMenu() {
    navMenu.classList.toggle('active');
    const icon = mobileMenuBtn.querySelector('i');
    
    if (navMenu.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
        document.body.classList.add('no-scroll');
    } else {
        closeMobileMenu();
    }
}

function closeMobileMenu() {
    navMenu.classList.remove('active');
    const icon = mobileMenuBtn.querySelector('i');
    icon.classList.remove('fa-times');
    icon.classList.add('fa-bars');
    document.body.classList.remove('no-scroll');
}

// ===== SHOPPING CART =====
function initCart() {
    updateCartCount();
    updateCartDisplay();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartCount();
    updateCartDisplay();
    showToast('Added to Cart', `${product.name} has been added to your cart.`, 'success');
    
    // Update button state
    const addButton = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
    if (addButton) {
        addButton.textContent = 'ADDED ✓';
        addButton.classList.add('added');
        addButton.disabled = true;
        
        setTimeout(() => {
            addButton.textContent = 'ADD TO CART';
            addButton.classList.remove('added');
            addButton.disabled = false;
        }, 2000);
    }
}

function removeFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    updateCartDisplay();
    showToast('Removed', 'Item has been removed from your cart.', 'success');
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function updateCartDisplay() {
    if (!cartItems || !cartSubtotal || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <a href="#products" class="btn btn-outline">Browse Products</a>
            </div>
        `;
        cartSubtotal.textContent = '$0.00';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    let itemsHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        itemsHTML += `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    <i class="${item.icon}"></i>
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn decrease" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn increase" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                        <button class="remove-item" onclick="removeFromCart(${item.id})" aria-label="Remove item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = itemsHTML;
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartTotal.textContent = `$${subtotal.toFixed(2)}`;
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        updateCartCount();
        updateCartDisplay();
    }
}

function saveCart() {
    localStorage.setItem('nexus_cart', JSON.stringify(cart));
}

function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
    document.body.classList.toggle('no-scroll', cartSidebar.classList.contains('active'));
    
    if (cartSidebar.classList.contains('active')) {
        updateCartDisplay();
    }
}

// ===== PRODUCTS & CATEGORIES =====
async function renderProducts(filter = 'all') {
    if (!productsGrid) return;
    
    currentFilter = filter;
    let filteredProducts = products;
    
    if (filter !== 'all') {
        filteredProducts = products.filter(product => product.category === filter);
    }
    
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try selecting a different category</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.style.animationDelay = `${index * 0.1}s`;
        
        productCard.innerHTML = `
            <div class="product-image">
                <i class="${product.icon}"></i>
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
            </div>
            <div class="product-info">
                <div class="product-category">${product.category.toUpperCase()}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-specs">
                    ${product.specs ? product.specs.map(spec => `<span class="spec">${spec}</span>`).join('') : ''}
                </div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart" data-id="${product.id}">
                    ADD TO CART
                </button>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
    
    // Re-attach event listeners
    attachAddToCartListeners();
}

function attachAddToCartListeners() {
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            addToCart(productId);
        });
    });
}

async function renderCategories() {
    if (!categoriesGrid) return;
    
    categoriesGrid.innerHTML = '';
    
    categories.forEach((category, index) => {
        const categoryCard = document.createElement('div');
        categoryCard.className = 'category-card';
        categoryCard.style.animationDelay = `${index * 0.1}s`;
        categoryCard.dataset.category = category.id;
        categoryCard.style.borderColor = category.color;
        
        categoryCard.innerHTML = `
            <div class="category-icon" style="color: ${category.color}">
                <i class="${category.icon}"></i>
            </div>
            <h3>${category.name}</h3>
            <div class="category-count">${category.count} Products</div>
        `;
        
        categoriesGrid.appendChild(categoryCard);
        
        // Add click event
        categoryCard.addEventListener('click', () => {
            // Update filter buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            const filterBtn = document.querySelector(`.filter-btn[data-category="${category.id}"]`);
            if (filterBtn) filterBtn.classList.add('active');
            
            // Filter products
            renderProducts(category.id);
            
            // Scroll to products section
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ===== LIVE CHAT =====
function initChat() {
    if (!chatButton || !chatPopup) return;
    
    // Render chat messages
    renderChatMessages();
    
    chatButton.addEventListener('click', toggleChat);
    closeChat.addEventListener('click', closeChatPopup);
    
    sendMessage.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChatMessage();
        }
    });
    
    // Close chat when clicking outside
    document.addEventListener('click', (e) => {
        if (chatPopup.classList.contains('active') &&
            !chatPopup.contains(e.target) &&
            !chatButton.contains(e.target)) {
            closeChatPopup();
        }
    });
}

function toggleChat() {
    chatPopup.classList.toggle('active');
    if (chatPopup.classList.contains('active')) {
        chatInput.focus();
        scrollChatToBottom();
    }
}

function closeChatPopup() {
    chatPopup.classList.remove('active');
}

function renderChatMessages() {
    if (!chatBody) return;
    
    chatBody.innerHTML = '';
    chatMessages.forEach(msg => {
        addChatMessageToDOM(msg.message, msg.sender, msg.time);
    });
}

function addChatMessageToDOM(message, sender, time = null) {
    if (!chatBody) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    
    const messageTime = time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${message}</p>
            <span class="message-time">${messageTime}</span>
        </div>
    `;
    
    chatBody.appendChild(messageDiv);
    scrollChatToBottom();
}

function scrollChatToBottom() {
    if (chatBody) {
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

function sendChatMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addChatMessageToDOM(message, 'user');
    chatInput.value = '';
    
    // Save to messages array
    chatMessages.push({
        id: Date.now(),
        sender: 'user',
        message: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    
    // Simulate bot response after delay
    setTimeout(() => {
        const responses = [
            "Thanks for your message! Our support team typically responds within 1 hour.",
            "I can help you with product recommendations. What type of component are you looking for?",
            "Most orders ship within 24 hours and arrive in 2-3 business days with free shipping on orders over $299.",
            "We offer a 30-day return policy on all products and a 3-year warranty on most components.",
            "You can track your order using the tracking link sent to your email after shipment.",
            "Need help choosing components for your gaming PC? What's your budget and what games do you play?",
            "All our products are tested for compatibility and performance before shipping."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        addChatMessageToDOM(randomResponse, 'bot');
        
        // Save bot response
        chatMessages.push({
            id: Date.now(),
            sender: 'bot',
            message: randomResponse,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
    }, 1000 + Math.random() * 2000);
}

// ===== SCROLL ANIMATIONS & EFFECTS =====
function initScrollAnimations() {
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe elements
    document.querySelectorAll('.product-card, .category-card, .feature').forEach(el => {
        observer.observe(el);
    });
    
    // Navbar scroll effect
    window.addEventListener('scroll', handleScroll);
    
    // Back to top button
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function handleScroll() {
    // Navbar effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }
    
    // Back to top button
    if (backToTop) {
        if (window.scrollY > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }
    
    // Update active nav link
    updateActiveNavLink();
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===== EVENT LISTENERS =====
function initEventListeners() {
    // Cart functionality
    if (cartButton) cartButton.addEventListener('click', toggleCart);
    if (closeCart) closeCart.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);
    if (continueShopping) continueShopping.addEventListener('click', toggleCart);
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active state
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter products
            const category = button.dataset.category;
            renderProducts(category);
            
            // Scroll to products if not visible
            const productsSection = document.getElementById('products');
            if (productsSection) {
                const rect = productsSection.getBoundingClientRect();
                if (rect.top < 0 || rect.bottom > window.innerHeight) {
                    productsSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
    
    // Nav links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            
            if (targetId.startsWith('#')) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    // Smooth scroll
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                    
                    // Update active state
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    });
    
    // Checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('Empty Cart', 'Your cart is empty. Add some products first!', 'warning');
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            showToast('Checkout', `Proceeding to checkout with total: $${total.toFixed(2)}`, 'success');
            
            // In a real application, this would redirect to checkout page
            setTimeout(() => {
                alert(`Checkout Complete!\n\nTotal: $${total.toFixed(2)}\n\nThank you for your purchase!`);
                cart = [];
                saveCart();
                updateCartCount();
                updateCartDisplay();
                toggleCart();
            }, 1500);
        });
    }
    
    // View all products button
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            renderProducts('all');
            filterButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelector('.filter-btn[data-category="all"]').classList.add('active');
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Copy promo code
    if (copyPromoBtn) {
        copyPromoBtn.addEventListener('click', () => {
            navigator.clipboard.writeText('NEXUS15').then(() => {
                showToast('Promo Code Copied!', 'Use code NEXUS15 at checkout for 15% off.', 'success');
            }).catch(() => {
                showToast('Error', 'Failed to copy promo code. Please try again.', 'error');
            });
        });
    }
    
    // Hero buttons
    document.querySelectorAll('.hero .btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!e.target.hash) return;
            e.preventDefault();
            const target = document.querySelector(e.target.hash);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(title, message, type = 'info') {
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'alert');
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" aria-label="Close notification">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Add close event
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) toast.remove();
            }, 300);
        }
    }, 5000);
}

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showToast('Error', 'An unexpected error occurred. Please refresh the page.', 'error');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('Error', 'An unexpected error occurred. Please refresh the page.', 'error');
});

// ===== GLOBAL FUNCTIONS (for onclick attributes) =====
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.addToCart = addToCart;

// ===== EXPOSE FOR TESTING =====
window.__NEXUS_APP = {
    cart,
    products,
    toggleCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    renderProducts,
    showToast
};

