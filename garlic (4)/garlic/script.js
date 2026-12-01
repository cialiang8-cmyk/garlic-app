// ============================================================
// NAVBAR — scroll effect & mobile menu
// ============================================================
const navbar      = document.getElementById("navbar");
const burgerButton = document.getElementById("burgerButton");
const navLinks    = document.getElementById("navLinks");

// Navbar background saat scroll
window.addEventListener("scroll", function () {
    if (navbar) {
        navbar.classList.toggle("scrolled", window.scrollY > 40);
    }
});

// Burger toggle
if (burgerButton && navLinks) {
    burgerButton.addEventListener("click", function () {
        navLinks.classList.toggle("open");
        const isOpen = navLinks.classList.contains("open");
        burgerButton.setAttribute("aria-expanded", isOpen);
        burgerButton.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
    });

    navLinks.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
            navLinks.classList.remove("open");
            burgerButton.setAttribute("aria-expanded", "false");
            burgerButton.setAttribute("aria-label", "Buka menu");
        }
    });
}

// ============================================================
// REVEAL ON SCROLL
// ============================================================
function initReveal() {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    els.forEach(function (el) { observer.observe(el); });
}

// ============================================================
// DATA MENU
// ============================================================
const products = [
    { id: 1, nama: "Nasi Goreng",    harga: 25000, stok: 12, kategori: "Makanan",  gambar: "images/nasi goreng.jpg" },
    { id: 2, nama: "Sate Ayam",      harga: 30000, stok: 4,  kategori: "Makanan",  gambar: "images/sate ayam.jpg" },
    { id: 3, nama: "Ayam Betutu",    harga: 40000, stok: 0,  kategori: "Makanan",  gambar: "images/ayam betutu.jpg" },
    { id: 4, nama: "Es Teh Manis",   harga: 8000,  stok: 15, kategori: "Minuman",  gambar: "images/teh manis dingin.jpg" },
    { id: 5, nama: "Es Cendol",      harga: 15000, stok: 8,  kategori: "Minuman",  gambar: "images/es cendol.jpg" },
    { id: 6, nama: "Es Jeruk",       harga: 10000, stok: 3,  kategori: "Minuman",  gambar: "images/es jeruk.jpg" },
    { id: 7, nama: "Risol",          harga: 12000, stok: 6,  kategori: "Camilan",  gambar: "images/risol.jpg" },
    { id: 8, nama: "Pisang Goreng",  harga: 15000, stok: 10, kategori: "Camilan",  gambar: "images/pisang goreng.jpg" },
    { id: 9, nama: "Pisang Bakar",   harga: 18000, stok: 5,  kategori: "Camilan",  gambar: "images/pisang bakar.jpg" }
];

// ============================================================
// HELPERS
// ============================================================
function formatRupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

function getStockStatus(stok) {
    if (stok === 0)  return { teks: "Habis",         kelas: "empty" };
    if (stok <= 5)   return { teks: "Stok Menipis",  kelas: "low" };
    return               { teks: "Tersedia",       kelas: "available" };
}

function getProductById(id) {
    return products.find(p => p.id === id);
}

// ============================================================
// ELEMEN DOM
// ============================================================
const productList    = document.getElementById("productList");
const productCount   = document.getElementById("productCount");
const stockCount     = document.getElementById("stockCount");
const searchInput    = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const cartCountEl    = document.getElementById("cartCount");
const cartItemsEl    = document.getElementById("cartItems");
const cartTotalEl    = document.getElementById("cartTotal");
const cartEmptyMsg   = document.getElementById("cartEmptyMsg");
const checkoutBtn    = document.getElementById("checkoutButton");
const clearCartBtn   = document.getElementById("clearCartButton");

const checkoutSection = document.getElementById("checkoutSection");
const checkoutForm    = document.getElementById("checkoutForm");
const checkoutList    = document.getElementById("checkoutList");
const checkoutTotal   = document.getElementById("checkoutTotal");
const backToCartBtn   = document.getElementById("backToCartButton");

const successModal    = document.getElementById("successModal");
const modalOrderName  = document.getElementById("modalOrderName");
const modalOrderTable = document.getElementById("modalOrderTable");
const modalOrderItems = document.getElementById("modalOrderItems");
const modalOrderTotal = document.getElementById("modalOrderTotal");
const closeModalBtn   = document.getElementById("closeModalButton");

// ============================================================
// KERANJANG
// ============================================================
let cart = [];

function addToCart(productId) {
    const product = getProductById(productId);
    if (!product || product.stok === 0) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        if (existing.quantity >= product.stok) {
            showToast("Jumlah pesanan melebihi stok yang tersedia.");
            return;
        }
        existing.quantity++;
    } else {
        cart.push({ id: product.id, nama: product.nama, harga: product.harga, quantity: 1 });
    }

    renderCart();
    renderProducts(getFilteredProducts());
    showToast("✅ " + product.nama + " ditambahkan ke keranjang!");
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
    renderProducts(getFilteredProducts());
}

function changeQty(productId, delta) {
    const product = getProductById(productId);
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;

    if (newQty <= 0) {
        removeFromCart(productId);
        return;
    }

    if (product && newQty > product.stok) {
        showToast("Jumlah pesanan melebihi stok yang tersedia.");
        return;
    }

    item.quantity = newQty;
    renderCart();
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.harga * item.quantity, 0);
}

function getTotalItems() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function renderCart() {
    const total      = getCartTotal();
    const totalItems = getTotalItems();

    if (cartCountEl) cartCountEl.textContent = totalItems;
    if (cartTotalEl) cartTotalEl.textContent  = formatRupiah(total);

    if (!cartItemsEl) return;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = "";
        if (cartEmptyMsg) cartEmptyMsg.style.display = "flex";
        if (checkoutBtn)  checkoutBtn.disabled = true;
        if (clearCartBtn) clearCartBtn.disabled = true;
    } else {
        if (cartEmptyMsg) cartEmptyMsg.style.display = "none";
        if (checkoutBtn)  checkoutBtn.disabled = false;
        if (clearCartBtn) clearCartBtn.disabled = false;

        cartItemsEl.innerHTML = cart.map(function (item) {
            const product = getProductById(item.id);
            const maxQty  = product ? product.stok : item.quantity;

            return `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <span class="cart-item-name">${item.nama}</span>
                    <span class="cart-item-price">${formatRupiah(item.harga)} / porsi</span>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Kurangi">−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" data-action="increase" data-id="${item.id}"
                        ${item.quantity >= maxQty ? "disabled" : ""}
                        aria-label="Tambah">+</button>
                    <button class="remove-btn" data-id="${item.id}" aria-label="Hapus">🗑</button>
                </div>
                <div class="cart-item-subtotal">${formatRupiah(item.harga * item.quantity)}</div>
            </div>`;
        }).join("");
    }
}

// Event delegasi keranjang
if (cartItemsEl) {
    cartItemsEl.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-id]");
        if (!btn) return;

        const id = Number(btn.dataset.id);

        if (btn.classList.contains("qty-btn")) {
            changeQty(id, btn.dataset.action === "increase" ? 1 : -1);
        }

        if (btn.classList.contains("remove-btn")) {
            removeFromCart(id);
        }
    });
}

// Tombol Tambah ke Keranjang di kartu menu
if (productList) {
    productList.addEventListener("click", function (e) {
        const btn = e.target.closest(".add-to-cart");
        if (!btn) return;
        addToCart(Number(btn.dataset.id));
    });
}

// Kosongkan keranjang
if (clearCartBtn) {
    clearCartBtn.addEventListener("click", function () {
        if (cart.length === 0) return;
        if (confirm("Kosongkan semua item dari keranjang?")) {
            cart = [];
            renderCart();
            renderProducts(getFilteredProducts());
        }
    });
}

// ============================================================
// CHECKOUT
// ============================================================
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
        if (cart.length === 0) return;

        if (checkoutList) {
            checkoutList.innerHTML = cart.map(item => `
                <div class="checkout-row">
                    <span>${item.nama} × ${item.quantity}</span>
                    <span>${formatRupiah(item.harga * item.quantity)}</span>
                </div>`).join("");
        }

        if (checkoutTotal) checkoutTotal.textContent = formatRupiah(getCartTotal());

        if (checkoutSection) {
            checkoutSection.style.display = "block";
            checkoutSection.scrollIntoView({ behavior: "smooth" });
        }
    });
}

if (backToCartBtn) {
    backToCartBtn.addEventListener("click", function () {
        if (checkoutSection) checkoutSection.style.display = "none";
        const cartSection = document.getElementById("keranjang");
        if (cartSection) cartSection.scrollIntoView({ behavior: "smooth" });
    });
}

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const nama    = document.getElementById("customerName").value.trim();
        const meja    = document.getElementById("tableNumber").value.trim();
        const catatan = document.getElementById("orderNote").value.trim();

        if (!nama || !meja) {
            showToast("⚠️ Nama dan nomor meja wajib diisi.");
            return;
        }

        if (modalOrderName)  modalOrderName.textContent  = nama;
        if (modalOrderTable) modalOrderTable.textContent = meja;

        if (modalOrderItems) {
            modalOrderItems.innerHTML = cart.map(item => `
                <div class="checkout-row">
                    <span>${item.nama} × ${item.quantity}</span>
                    <span>${formatRupiah(item.harga * item.quantity)}</span>
                </div>`).join("");

            if (catatan) {
                modalOrderItems.innerHTML += `
                    <div class="order-note">📝 ${catatan}</div>`;
            }
        }

        if (modalOrderTotal) modalOrderTotal.textContent = formatRupiah(getCartTotal());
        if (successModal)    successModal.classList.add("active");

        // Kurangi stok sesuai pesanan
        cart.forEach(function (item) {
            const product = getProductById(item.id);
            if (product) {
                product.stok -= item.quantity;
                if (product.stok < 0) product.stok = 0;
            }
        });

        // Reset
        cart = [];
        checkoutForm.reset();
        checkoutSection.style.display = "none";
        renderCart();
        renderProducts(getFilteredProducts());
    });
}

if (closeModalBtn) {
    closeModalBtn.addEventListener("click", function () {
        if (successModal) successModal.classList.remove("active");
        document.getElementById("home").scrollIntoView({ behavior: "smooth" });
    });
}

if (successModal) {
    successModal.addEventListener("click", function (e) {
        if (e.target === successModal) successModal.classList.remove("active");
    });
}

// ============================================================
// RENDER PRODUK
// ============================================================
function renderProducts(data) {
    if (!productList) return;

    productList.innerHTML = "";

    if (data.length === 0) {
        productList.innerHTML = '<p class="empty-state">🔍 Menu tidak ditemukan.</p>';
    }

    data.forEach(function (product) {
        const status  = getStockStatus(product.stok);
        const inCart  = cart.find(i => i.id === product.id);
        const cartQty = inCart ? inCart.quantity : 0;
        const isHabis = product.stok === 0;
        const isFull  = cartQty >= product.stok;

        const card = document.createElement("article");
        card.className = "card";

        card.innerHTML = `
            <div class="card-img-wrap">
                <img src="${product.gambar}" alt="${product.nama}" loading="lazy"
                     onerror="this.parentElement.style.display='none'">
                <span class="card-kategori-badge">${product.kategori}</span>
            </div>
            <div class="card-body">
                <h3>${product.nama}</h3>
                <p class="price">${formatRupiah(product.harga)}</p>
                <div class="card-meta">
                    <span class="stock-info">Stok: ${product.stok}</span>
                    <span class="stock ${status.kelas}">${status.teks}</span>
                </div>
                <button class="add-to-cart" data-id="${product.id}"
                    ${isHabis || isFull ? "disabled" : ""}>
                    ${isHabis
                        ? "Stok Habis"
                        : isFull
                            ? "✓ Maks. di Keranjang"
                            : cartQty > 0
                                ? `🛒 Tambah Lagi (${cartQty})`
                                : "🛒 Tambah ke Keranjang"}
                </button>
            </div>`;

        productList.appendChild(card);
    });

    if (productCount) productCount.textContent = data.length;
    const totalStok = data.reduce((sum, p) => sum + p.stok, 0);
    if (stockCount) stockCount.textContent = totalStok;
}

// ============================================================
// FILTER — pills + search
// ============================================================
let activeCategory = "Semua";

// Sync filter pills dengan select tersembunyi
const pills = document.querySelectorAll(".pill");

pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
        pills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");

        activeCategory = pill.dataset.category;

        // Sync ke select
        if (categoryFilter) categoryFilter.value = activeCategory;

        renderProducts(getFilteredProducts());
    });
});

function getFilteredProducts() {
    const keyword  = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const category = activeCategory;

    return products.filter(function (p) {
        const cocokNama     = p.nama.toLowerCase().includes(keyword);
        const cocokKategori = category === "Semua" || p.kategori === category;
        return cocokNama && cocokKategori;
    });
}

if (searchInput) searchInput.addEventListener("input", function () {
    renderProducts(getFilteredProducts());
});

// ============================================================
// TOAST
// ============================================================
function showToast(message) {
    let toast = document.getElementById("toastNotification");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toastNotification";
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}

// ============================================================
// INIT
// ============================================================
renderProducts(products);
renderCart();
initReveal();

console.log("🧄 GARLIC Restaurant siap!");
