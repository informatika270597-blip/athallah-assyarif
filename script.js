
// =====================================
// DATABASE PRODUK LOKA RASA
// =====================================

const produkData = {
    1: {
        nama: "Risol Mayo Special",
        harga: 35000,
        icon: "🥟",
        gambar: "9(4).png",
        desc: "Risol dengan isian smoked beef, telur, keju, dan saus mayo spesial yang lumer di mulut."
    },

    2: {
        nama: "Kebab Loka Rasa",
        harga: 45000,
        icon: "🌯",
        gambar: "10.png",
        desc: "Daging kebab pilihan dibalut tortilla lembut dengan sayuran segar dan saus gurih."
    },

    3: {
        nama: "Croquettes Crispy",
        harga: 30000,
        icon: "🍘",
        gambar: "croquettes.jpg",
        desc: "Kroket kentang lembut di dalam dengan balutan tepung roti renyah di luar."
    },

    4: {
        nama: "Gyoza Lezat",
        harga: 40000,
        icon: "🥟",
        gambar: "gyoza.jpg",
        desc: "Gyoza isi daging ayam dan rempah pilihan yang kaya rasa dan lezat."
    },

    5: {
        nama: "Bakso Loka Rasa",
        harga: 30000,
        icon: "🍲",
        gambar: "bakso.jpg",
        desc: "Bakso lezat dengan tekstur kenyal dan cita rasa gurih yang menggugah selera."
    },

    6: {
        nama: "Lumpia Loka Rasa",
        harga: 40000,
        icon: "🥢",
        gambar: "lumpia.jpg",
        desc: "Kulit lumpia renyah dengan isian gurih yang nikmat di setiap gigitan."
    }
};


// =====================================
// KERANJANG
// =====================================

let keranjang = JSON.parse(
    localStorage.getItem('cart_lokarasa')
) || [];


// =====================================
// FORMAT RUPIAH
// =====================================

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}


// =====================================
// SIMPAN KERANJANG
// =====================================

function simpanKeranjang() {
    localStorage.setItem(
        'cart_lokarasa',
        JSON.stringify(keranjang)
    );
}


// =====================================
// UPDATE JUMLAH KERANJANG
// =====================================

function updateCartCount() {
    const badges = document.querySelectorAll('#cart-count');

    badges.forEach(el => {
        el.textContent = keranjang.length;
    });
}


// =====================================
// TAMBAH PRODUK KE KERANJANG
// =====================================

function tambahKeKeranjang() {

    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id') || 1;

    const produk = produkData[id];

    if (!produk) {
        alert('Produk tidak ditemukan!');
        return;
    }

    keranjang.push({
        id: Number(id),
        ...produk
    });

    simpanKeranjang();

    updateCartCount();

    alert(`Berhasil menambahkan ${produk.nama} ke keranjang!`);

    window.location.href = 'checkout.html';
}


// =====================================
// TAMPILKAN KERANJANG
// =====================================

function renderCart() {

    const listContainer = document.getElementById('cart-items-list');
    const totalContainer = document.getElementById('cart-total');

    if (!listContainer || !totalContainer) return;

    if (keranjang.length === 0) {

        listContainer.innerHTML = `
            <div class="empty-cart">
                <span>♡</span>
                <h3>Keranjangmu Masih Kosong</h3>
                <p>Yuk, pilih camilan favoritmu!</p>
                <a href="shop.html" class="btn btn-primary">
                    Lihat Produk →
                </a>
            </div>
        `;

        totalContainer.textContent = formatRupiah(0);

        return;
    }

    let html = '';
    let total = 0;

    keranjang.forEach((item, index) => {

        total += item.harga;

        html += `
            <div class="cart-item">

                <div>
                    <strong>
                        ${item.icon} ${item.nama}
                    </strong>

                    <div style="color:#88796d; font-size:13px; margin-top:5px;">
                        ${formatRupiah(item.harga)}
                    </div>
                </div>

                <button
                    onclick="hapusItem(${index})"
                    style="
                        background:#8b3d2e;
                        color:white;
                        border:none;
                        padding:8px 12px;
                        border-radius:5px;
                        cursor:pointer;
                    ">
                    Hapus
                </button>

            </div>
        `;
    });

    listContainer.innerHTML = html;

    totalContainer.textContent = formatRupiah(total);
}


// =====================================
// HAPUS PRODUK
// =====================================

function hapusItem(index) {

    keranjang.splice(index, 1);

    simpanKeranjang();

    updateCartCount();

    renderCart();
}


// =====================================
// PROSES CHECKOUT
// =====================================

function prosesCheckout(event) {

    event.preventDefault();

    if (keranjang.length === 0) {
        alert('Keranjang belanja Anda masih kosong!');
        return;
    }

    const nama = document.getElementById('nama').value;
    const telepon = document.getElementById('telepon').value;
    const alamat = document.getElementById('alamat').value;

    let daftarPesanan = '';
    let total = 0;

    keranjang.forEach(item => {

        daftarPesanan +=
            `- ${item.nama}: ${formatRupiah(item.harga)}\n`;

        total += item.harga;
    });

    const konfirmasi = confirm(
        `KONFIRMASI PESANAN LOKA RASA\n\n` +
        `Nama: ${nama}\n` +
        `WhatsApp: ${telepon}\n` +
        `Alamat: ${alamat}\n\n` +
        `Daftar Pesanan:\n${daftarPesanan}\n` +
        `Total: ${formatRupiah(total)}\n\n` +
        `Apakah pesanan sudah benar?`
    );

    if (!konfirmasi) return;

    alert(
        `Terima kasih, ${nama}!\n\n` +
        `Pesanan Loka Rasa berhasil dibuat.\n` +
        `Total pembayaran: ${formatRupiah(total)}`
    );

    keranjang = [];

    localStorage.removeItem('cart_lokarasa');

    updateCartCount();

    window.location.href = 'index.html';
}


// =====================================
// DETAIL PRODUK
// =====================================

function renderDetailProduk() {

    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (!id || !produkData[id]) return;

    const produk = produkData[id];

    const title = document.getElementById('detail-title');
    const price = document.getElementById('detail-price');
    const icon = document.getElementById('detail-icon');
    const desc = document.getElementById('detail-desc');

    if (title) title.textContent = produk.nama;

    if (price) price.textContent = formatRupiah(produk.harga);

    if (desc) desc.textContent = produk.desc;

    if (icon) {
        icon.innerHTML = `
            <img
                src="${produk.gambar}"
                alt="${produk.nama}"
                onerror="this.style.display='none'; this.parentElement.textContent='${produk.icon}'"
            >
        `;
    }

    document.title = produk.nama + ' | Loka Rasa';
}


// =====================================
// INISIALISASI WEBSITE
// =====================================

document.addEventListener('DOMContentLoaded', () => {

    updateCartCount();

    renderCart();

    renderDetailProduk();

});
