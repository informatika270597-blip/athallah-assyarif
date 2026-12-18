const PRODUCTS = [
    {
      id:"risol",
      name:"Risol Mayo Special",
      price:35000,
      category:"Gorengan",
      tag:"Best Seller",
      description:"Risol dengan isian gurih dan creamy yang memadukan daging pilihan serta saus mayo. Cocok untuk camilan sore atau teman berkumpul.",
      image:"image/risol.jpg.png"
    },
    {
      id:"kebab",
      name:"Kebab Loka Rasa",
      price:45000,
      category:"Frozen Food",
      tag:"Favorit",
      description:"Kebab praktis dengan isian lezat. Simpan sebagai stok camilan dan sajikan saat ingin menikmati makanan hangat.",
      image:"image/kebab.jpg.png"
    },
    {
      id:"croquettes",
      name:"Croquettes Crispy",
      price:30000,
      category:"Gorengan",
      tag:"Renyah",
      description:"Kroket dengan tekstur luar yang renyah dan bagian dalam yang lembut.",
      image:"image/croquettes.jpg.png"
    },
    {
      id:"gyoza",
      name:"Gyoza Lezat",
      price:40000,
      category:"Frozen Food",
      tag:"Pilihan",
      description:"Gyoza gurih yang mudah disajikan. Nikmati dengan saus favorit.",
      image:"image/gyoza.jpg.png"
    },
    {
      id:"bakso",
      name:"Bakso Loka Rasa",
      price:30000,
      category:"Frozen Food",
      tag:"Praktis",
      description:"Bakso untuk stok makanan di rumah.",
      image:"image/bakso.jpg.png"
    },
    {
      id:"lumpia",
      name:"Lumpia Loka Rasa",
      price:40000,
      category:"Gorengan",
      tag:"Homemade",
      description:"Lumpia dengan cita rasa rumahan.",
      image:"image/lumpia.jpg.png"
    },
    {
      id:"crab-stick",
      name:"Crab Stick Loka Rasa",
      price:45000,
      category:"Frozen Food",
      tag:"Produk Baru",
      description:"Crab Stick dari surimi ikan pilihan dengan tekstur kenyal dan lezat. Berat bersih 250 gram.",
      image:"image/crabstick.jpg.png"
    },

    {
       id:"bakso-ikan",
      name:"Bakso Ikan Loka Rasa",
      price:25000,
      category:"Frozen Food",
      tag:"Produk Baru",
      description:"Bakso ikan Loka Rasa terbuat dari daging ikan pilihan dengan tekstur kenyal, lezat, dan bergizi. Praktis untuk berbagai hidangan. Berat bersih 250 gram.",
       image:"image/fishball.jpg.png"
    }
  

  ];
  

const money = n => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(n);

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
const getCart = () => readStorage("lokaCart", []);
const getWishlist = () => readStorage("lokaWishlist", []);
const saveCart = cart => {
  localStorage.setItem("lokaCart", JSON.stringify(cart));
  updateCartCount();
};
const findProduct = id => PRODUCTS.find(p => p.id === id);

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  document.querySelectorAll(".cart-count").forEach(el => el.textContent = count);
}

function showToast(message) {
  let toast = document.getElementById("loka-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "loka-toast";
    toast.className = "loka-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.lokaToastTimer);
  window.lokaToastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function addToCart(id, qty = 1) {
  const product = findProduct(id);
  if (!product) return;
  qty = Math.max(1, Math.min(99, Number(qty) || 1));
  const cart = getCart();
  const item = cart.find(row => row.id === id);
  if (item) item.qty = Math.min(99, (Number(item.qty) || 0) + qty);
  else cart.push({ id, qty });
  saveCart(cart);
  showToast(`✓ ${product.name} berhasil masuk keranjang!`);
}

function toggleWishlist(id) {
  let wishlist = getWishlist();
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast("Produk dihapus dari favorit");
  } else {
    wishlist.push(id);
    showToast("♡ Produk disimpan ke favorit!");
  }
  localStorage.setItem("lokaWishlist", JSON.stringify(wishlist));
  renderProducts();
  renderWishlist();
  renderDetailRelatedButtons();
}

function productCard(p) {
  const active = getWishlist().includes(p.id);
  return `
    <article class="product-card reveal visible">
      <div class="product-image-wrap">
        <a href="detail.html?id=${encodeURIComponent(p.id)}">
          <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy"
               onerror="this.onerror=null;this.src='https://placehold.co/600x400/f2e8dc/392b25?text=Foto+Produk'">
        </a>
        <span class="product-tag">${p.tag}</span>
        <button type="button" class="favorite-btn ${active ? "active" : ""}"
          data-wish="${p.id}" aria-label="${active ? "Hapus" : "Simpan"} ${p.name} ${active ? "dari" : "ke"} favorit">
          ${active ? "♥" : "♡"}
        </button>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3><a href="detail.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3>
        <p>${p.description}</p>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          <button type="button" class="mini-btn" data-add="${p.id}">+ Keranjang</button>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  const allRoot = document.getElementById("all-products");
  const featuredRoot = document.getElementById("featured-products");
  const searchInput = document.getElementById("product-search");
  const categorySelect = document.getElementById("category-filter");
  const countRoot = document.getElementById("result-count");

  if (allRoot) {
    const params = new URLSearchParams(location.search);
    const initialCategory = params.get("kategori");
    if (categorySelect && initialCategory &&
        [...categorySelect.options].some(o => o.value === initialCategory)) {
      categorySelect.value = initialCategory;
    }

    const draw = () => {
      const term = (searchInput?.value || "").trim().toLowerCase();
      const category = categorySelect?.value || "Semua";
      const filtered = PRODUCTS.filter(p => {
        const matchesTerm = `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(term);
        const matchesCategory = category === "Semua" ||
          (category === "Favorit" ? getWishlist().includes(p.id) : p.category === category);
        return matchesTerm && matchesCategory;
      });
      allRoot.innerHTML = filtered.length
        ? filtered.map(productCard).join("")
        : `<div class="empty-state" style="grid-column:1/-1"><h2>Produk tidak ditemukan</h2><p>Coba kata kunci atau kategori lainnya.</p></div>`;
      if (countRoot) countRoot.textContent = `Menampilkan ${filtered.length} dari ${PRODUCTS.length} produk`;
    };
    searchInput?.addEventListener("input", draw);
    categorySelect?.addEventListener("change", draw);
    draw();
  }

  if (featuredRoot) {
    featuredRoot.innerHTML = PRODUCTS.slice(0, 3).map(productCard).join("");
  }
}

function renderWishlist() {
  const root = document.getElementById("wishlist-products");
  if (!root) return;
  const products = PRODUCTS.filter(p => getWishlist().includes(p.id));
  root.innerHTML = products.length
    ? products.map(productCard).join("")
    : `<div class="empty-state" style="grid-column:1/-1">
         <div class="empty-icon">♡</div><h2>Belum ada produk favorit</h2>
         <p>Tekan ikon hati pada produk untuk menyimpannya di sini.</p>
         <a class="btn btn-primary" href="produk.html">Jelajahi Produk →</a>
       </div>`;
}

function renderDetailRelatedButtons() {
  const root = document.getElementById("related-products");
  if (!root) return;
  const currentId = new URLSearchParams(location.search).get("id") || "risol";
  root.innerHTML = PRODUCTS.filter(p => p.id !== currentId).slice(0, 3).map(productCard).join("");
}

function renderDetail() {
  const root = document.getElementById("product-detail");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id") || "risol";
  const p = findProduct(id);
  if (!p) {
    root.innerHTML = `<div class="empty-state"><h2>Produk tidak ditemukan</h2><a class="btn btn-primary" href="produk.html">Kembali ke produk</a></div>`;
    return;
  }
  document.title = `${p.name} | Loka Rasa`;
  root.innerHTML = `
    <img class="detail-image" src="${p.image}" alt="${p.name}"
      onerror="this.onerror=null;this.src='https://placehold.co/700x600/f2e8dc/392b25?text=Foto+Produk'">
    <div class="detail-copy">
      <span class="eyebrow">${p.category.toUpperCase()} · ${p.tag.toUpperCase()}</span>
      <h1>${p.name}</h1><div class="detail-price">${money(p.price)}</div>
      <p>${p.description}</p>
      <p>Produk Loka Rasa dibuat untuk menghadirkan camilan praktis dengan rasa rumahan. Simpan dan sajikan sesuai petunjuk pengolahan.</p>
      <div class="quantity-row"><label for="detail-qty">Jumlah</label>
        <input id="detail-qty" type="number" min="1" max="99" value="1"></div>
      <button class="btn btn-primary" id="detail-add" type="button">Tambah ke Keranjang →</button>
      <div class="detail-meta">Kategori: ${p.category}<br>Brand: Loka Rasa</div>
    </div>`;
  document.getElementById("detail-add").addEventListener("click", () => {
    const qty = Math.max(1, Math.min(99, Number(document.getElementById("detail-qty").value) || 1));
    addToCart(p.id, qty);
  });
  renderDetailRelatedButtons();
}

function renderCart() {
  const root = document.getElementById("cart-content");
  if (!root) return;
  const cart = getCart().filter(i => findProduct(i.id));
  if (!cart.length) {
    root.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">♡</div><h2>Keranjangmu masih kosong</h2>
      <p>Yuk, temukan camilan favoritmu di katalog Loka Rasa.</p>
      <a class="btn btn-primary" href="produk.html">Lihat Produk →</a></div>`;
    return;
  }
  const subtotal = cart.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
  root.innerHTML = `
    <section class="cart-items"><h2>Daftar produk (${cart.length})</h2>
      ${cart.map(i => {
        const p = findProduct(i.id);
        return `<article class="cart-item">
          <img src="${p.image}" alt="${p.name}">
          <div><h3>${p.name}</h3><p>${money(p.price)} / produk</p>
            <label class="muted">Jumlah <input type="number" min="1" max="99" value="${i.qty}"
              data-qty="${p.id}" aria-label="Jumlah ${p.name}"></label><br>
            <button class="remove-btn" type="button" data-remove="${p.id}">Hapus produk</button>
          </div><span class="item-price">${money(p.price * i.qty)}</span>
        </article>`;
      }).join("")}
    </section>
    <aside class="summary-card"><h2>Ringkasan belanja</h2>
      <div class="summary-line"><span>Subtotal</span><b>${money(subtotal)}</b></div>
      <div class="summary-line"><span>Pengiriman</span><span>Dihitung saat konfirmasi</span></div>
      <div class="summary-line total"><span>Total sementara</span><span>${money(subtotal)}</span></div>
      <a class="btn btn-primary" href="checkout.html">Lanjut Checkout →</a>
      <p class="form-note">Biaya pengiriman belum termasuk.</p>
    </aside>`;
  root.querySelectorAll("[data-qty]").forEach(el => el.addEventListener("change", () => {
    const c = getCart(), item = c.find(x => x.id === el.dataset.qty);
    if (item) item.qty = Math.max(1, Math.min(99, Number(el.value) || 1));
    saveCart(c); renderCart();
  }));
  root.querySelectorAll("[data-remove]").forEach(el => el.addEventListener("click", () => {
    saveCart(getCart().filter(x => x.id !== el.dataset.remove));
    renderCart();
    showToast("Produk dihapus dari keranjang");
  }));
}

function renderCheckout() {
  const summary = document.getElementById("checkout-summary");
  const form = document.getElementById("checkout-form");
  if (!summary || !form) return;
  const cart = getCart().filter(i => findProduct(i.id));
  if (!cart.length) {
    summary.innerHTML = `<h2>Ringkasan pesanan</h2><p class="muted">Keranjang masih kosong.</p><a class="btn btn-outline" href="produk.html">Pilih produk</a>`;
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }
  const total = cart.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
  summary.innerHTML = `<h2>Ringkasan pesanan</h2>
    ${cart.map(i => { const p = findProduct(i.id); return `<div class="summary-line"><span>${p.name} × ${i.qty}</span><b>${money(p.price * i.qty)}</b></div>`; }).join("")}
    <div class="summary-line total"><span>Total</span><span>${money(total)}</span></div>`;
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.reportValidity() || !getCart().length) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const order = {
      ...data, items: getCart(), total,
      id: "LR" + Date.now().toString().slice(-8),
      date: new Date().toLocaleString("id-ID")
    };
    localStorage.setItem("lokaLastOrder", JSON.stringify(order));
    saveCart([]);
    location.href = "konfirmasi.html";
  });
}

function renderConfirmation() {
  const root = document.getElementById("confirmation-content");
  if (!root) return;
  const order = readStorage("lokaLastOrder", null);
  if (!order) {
    root.innerHTML = `<div class="success-mark">✓</div><h1>Belum ada pesanan.</h1>
      <p>Silakan pilih produk terlebih dahulu.</p><a class="btn btn-primary" href="produk.html">Lihat Produk</a>`;
    return;
  }
  root.innerHTML = `<div class="success-mark">✓</div><span class="eyebrow">PESANAN DITERIMA</span>
    <h1>Terima kasih, ${order.name}!</h1>
    <p>Pesananmu berhasil dibuat dalam simulasi website Loka Rasa.</p>
    <div class="order-details">
      <div><span>Nomor pesanan</span><b>${order.id}</b></div>
      <div><span>Tanggal</span><b>${order.date}</b></div>
      <div><span>Nomor WhatsApp</span><b>${order.phone}</b></div>
      <div><span>Alamat</span><b>${order.address}</b></div>
      <div><span>Pembayaran</span><b>${order.payment}</b></div>
      ${(order.items || []).map(i => {
        const p = findProduct(i.id);
        return p ? `<div><span>${p.name} × ${i.qty}</span><b>${money(p.price * i.qty)}</b></div>` : "";
      }).join("")}
      <div style="border-top:1px solid #eadfd2;margin-top:8px;padding-top:12px">
        <span><b>Total pesanan</b></span><b>${money(order.total)}</b>
      </div>
    </div>
    <p class="form-note">Ini adalah bukti konfirmasi untuk proyek pembelajaran, bukan transaksi sungguhan.</p>
    <a class="btn btn-primary" href="index.html">Kembali ke Beranda →</a>`;
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderProducts();
  renderWishlist();
  renderDetail();
  renderCart();
  renderCheckout();
  renderConfirmation();

  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("click", e => {
    const addButton = e.target.closest("[data-add]");
    if (addButton) addToCart(addButton.dataset.add);

    const wishButton = e.target.closest("[data-wish]");
    if (wishButton) toggleWishlist(wishButton.dataset.wish);
  });
});
