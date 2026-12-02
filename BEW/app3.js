/* ==========================================================================
   PEGASUS COMPANY - JAVASCRIPT CONTROLLER (FRONTEND ONLY)
   Kiến trúc: Vanilla ES6+ Modularity & Responsive State Management
   ========================================================================== */

/* ==========================================================================
   1. KHAI BÁO HÌNH ẢNH & DANH SÁCH SẢN PHẨM (MOCK DATABASE)
   ========================================================================== */
const IMG = (() => {
  const IMG_BASE = "./IMG/";
  const F = {
    "case": "case.png",
    "cooler": "cooler.png",
    "cpu": "cpu.png",
    "keyboard": "keyboard.png",
    "mainboard": "mainboard.png",
    "monitor": "monitor.png",
    "psu": "psu.png",
    "ram": "ram.png",
    "ssd": "ssd.png",
    "vga": "vga.png",
    "logo": "apple-icon.png"
  };
  return Object.fromEntries(Object.entries(F).map(([k, v]) => [k, IMG_BASE + v]));
})();

// Dữ liệu sản phẩm phần cứng PC
const P = [
  { id: 1, cat: "CPU", b: "Intel", n: "Intel Core i9-13900K 3.0GHz", p: 13990000, o: 15490000, i: "cpu", s: ["24 nhân (8P + 16E), 32 luồng", "Xung tối đa 5.8GHz", "Socket LGA1700", "Không kèm tản nhiệt"] },
  { id: 2, cat: "Mainboard", b: "ASUS", n: "ASUS ROG Strix Z790-F Gaming WiFi", p: 10490000, i: "mainboard", s: ["Chipset Z790, DDR5", "Wi-Fi 6E, Bluetooth 5.3", "PCIe 5.0 x16, 4 khe M.2", "Hỗ trợ Intel Gen 12/13/14"] },
  { id: 3, cat: "RAM", b: "Corsair", n: "Corsair Vengeance DDR5 32GB (2x16GB) 6000MHz CL30", p: 3290000, o: 3690000, i: "ram", s: ["Dung lượng 32GB (2x16GB)", "Bus 6000MHz, CL30", "LED RGB đồng bộ iCUE", "Hỗ trợ Intel XMP 3.0 & EXPO"] },
  { id: 4, cat: "VGA", b: "MSI", n: "MSI GeForce RTX 4080 Gaming X Trio 16GB", p: 28900000, o: 30900000, i: "vga", s: ["16GB GDDR6X 256-bit", "Tản nhiệt 3 quạt TORX FAN 5.0", "Cổng 3x DisplayPort 1.4a, 1x HDMI 2.1a", "Nguồn đề xuất 750W"] },
  { id: 5, cat: "SSD", b: "Kingston", n: "Kingston KC3000 2TB PCIe 4.0 NVMe M.2", p: 3990000, i: "ssd", s: ["Dung lượng khủng 2TB", "Tốc độ đọc/ghi tới 7000MB/s", "Chuẩn M.2 2280 PCIe 4.0 x4", "Bảo hành chính hãng 5 năm"] },
  { id: 6, cat: "Nguồn", b: "EVGA", n: "EVGA SuperNOVA 850 G6 850W 80 Plus Gold", p: 3490000, i: "psu", s: ["Công suất thực 850W", "Chứng nhận 80 Plus Gold cao cấp", "Full modular toàn bộ cáp rời", "Quạt 130mm chế độ ECO êm ái"] },
  { id: 7, cat: "Vỏ case", b: "AeroFlow", n: "AeroFlow Mid Tower kính cường lực 3 quạt RGB", p: 2190000, i: "case", s: ["Chuẩn Mid Tower, hỗ trợ bo mạch ATX", "Hông kính cường lực Snap-fit", "Mặt trước lưới mesh, kèm sẵn 3 quạt RGB", "Cổng Type-C & USB 3.0 mặt trên"] },
  { id: 8, cat: "Tản nhiệt", b: "AeroFlow", n: "AeroFlow tản nhiệt khí 6 ống đồng tiếp xúc", p: 890000, o: 1090000, i: "cooler", s: ["6 ống đồng mạ niken tiếp xúc trực tiếp", "Quạt 120mm PWM tốc độ cao", "Hỗ trợ LGA1700, AM4, AM5", "Cáp bọc dù chống gãy gập"] },
  { id: 9, cat: "Màn hình", b: "Display", n: "Màn hình 27 inch 2K viền siêu mỏng chân xoay", p: 4590000, i: "monitor", s: ["Kích thước 27 inch IPS độ nét cao", "Thiết kế 3 cạnh tràn viền", "Chân đế tùy chỉnh nâng hạ, xoay dọc 90°", "Cổng kết nối HDMI, DisplayPort"] },
  { id: 10, cat: "Phím & chuột", b: "Razer", n: "Combo phím cơ và chuột gaming Razer Speed", p: 2390000, o: 2790000, i: "keyboard", s: ["Bàn phím cơ full-size đèn nền RGB", "Chuột gaming công thái học", "Kết nối USB dây dù siêu bền", "Switch độc quyền cảm giác bấm đầm tay"] }
];

const ST = ["Chờ xử lý", "Đang vận chuyển", "Giao thành công"];

/* ==========================================================================
   2. API MÔ PHỎNG LƯU TRỮ ĐƠN HÀNG (LOCALSTORAGE)
   ========================================================================== */
const api = {
  load() { try { return JSON.parse(localStorage.getItem("v0orders") || "[]") } catch(e) { return [] } },
  save(o) { try { localStorage.setItem("v0orders", JSON.stringify(o)) } catch(e) {} },
  create(d) {
    const l = api.load(), o = { id: "DH" + Date.now().toString().slice(-6), ...d, status: 0, log: [Date.now()] };
    l.push(o); api.save(l); return o;
  },
  find(k) {
    k = k.trim().toLowerCase();
    return api.load().filter(x => x.id.toLowerCase() == k || x.phone == k).reverse();
  },
  mine(u) { return api.load().filter(x => x.uid ? x.uid == u.id : x.phone == u.phone).reverse(); },
  next(id) {
    const l = api.load(), o = l.find(x => x.id == id);
    if (o && o.status < 2) { o.status++; o.log[o.status] = Date.now(); api.save(l); }
  },
  cancel(id) {
    const l = api.load(), o = l.find(x => x.id == id);
    if (o && o.status == 0) { o.status = 3; o.cancelAt = Date.now(); api.save(l); }
  }
};

/* ==========================================================================
   3. TIỆN ÍCH CHUNG & TRẠNG THÁI ỨNG DỤNG
   ========================================================================== */
const $ = s => document.querySelector(s);
const vnd = n => (n || 0).toLocaleString("vi-VN") + "₫";

// Khởi tạo Logo
const logoEl = $("#lg");
if (logoEl) logoEl.src = IMG.logo;

let cart = {}, sort = "";
try { cart = JSON.parse(localStorage.getItem("v0cart") || "{}") } catch(e) {}

const save = () => { try { localStorage.setItem("v0cart", JSON.stringify(cart)) } catch(e) {} };
const cats = ["Tất cả", ...new Set(P.map(p => p.cat))];

/* Theme Controller (Chế độ Sáng / Tối) */
const themeBtn = $("#theme-btn");
function initTheme() {
  const savedTheme = localStorage.getItem("v0theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
}
if (themeBtn) {
  themeBtn.onclick = () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("v0theme", next);
    toast(next === "dark" ? "Đã bật Dark Mode" : "Đã bật Light Mode");
  };
}
initTheme();

/* ==========================================================================
   4. HIỂN THỊ DANH MỤC, SẮP XẾP VÀ LƯỚI SẢN PHẨM
   ========================================================================== */
/* Thanh danh mục + sắp xếp, dùng cho cả trang chủ và trang danh sách.
   box: nơi hiển thị · active: danh mục đang chọn · onSort: vẽ lại lưới khi đổi cách sắp xếp */
/* =====================================================
   HIỂN THỊ DANH MỤC SẢN PHẨM
   Trang chủ: Chỉ có nút Tất cả
   Trang danh mục: Hiển thị đầy đủ danh mục
   ===================================================== */

function chips(box = $("#cats"), active = "Tất cả", onSort = list) {
  if (!box) return;

  // TRƯỜNG HỢP 1: THANH DANH MỤC TRÊN TRANG CHỦ
  if (box.id === "cats") {

    box.innerHTML = `
      <button class="chip"
              aria-pressed="true"
              data-c="Tất cả">
        <span>Tất cả</span>
        <icon></icon>
      </button>
    `;

    // Nhấn Tất cả để mở trang danh sách sản phẩm
    box.querySelector(".chip").onclick = () => {
      showListing({ cat: "Tất cả" });
    };

    return;
  }

  // TRƯỜNG HỢP 2: TRANG DANH MỤC SẢN PHẨM
  const countForCat = c =>
    c === "Tất cả"
      ? P.length
      : P.filter(p => p.cat === c).length;

  box.innerHTML = cats.map(c => `
    <button class="chip"
            aria-pressed="${c == active}"
            data-c="${c}">
      <span>${c}</span>
      <span class="chip-count">${countForCat(c)}</span>
    </button>
  `).join("") + `
    <select aria-label="Sắp xếp sản phẩm">
      <option value="">Sắp xếp: Mặc định</option>
      <option value="a">Giá: Thấp đến cao</option>
      <option value="d">Giá: Cao đến thấp</option>
    </select>
  `;

  const soEl = box.querySelector("select");

  soEl.value = sort;

  soEl.onchange = e => {
    sort = e.target.value;
    onSort();
  };

  box.querySelectorAll(".chip").forEach(b => {
    b.onclick = () => showListing({
      cat: b.dataset.c
    });
  });
}

const searchProducts = k => P.filter(p => (p.n + " " + p.b + " " + p.cat).toLowerCase().includes(k));
const sortProducts = a => sort ? [...a].sort((x, y) => sort == "a" ? x.p - y.p : y.p - x.p) : a;

function renderGrid(grid, items) {
  grid.innerHTML = items.length ? sortProducts(items).map(cardHTML).join("") : `
    <div class="empty-state">
      <h3>Không tìm thấy sản phẩm phù hợp</h3>
      <p>Thử tìm với từ khóa khác (ví dụ: RTX, i9, RAM) hoặc bấm chọn danh mục “Tất cả”.</p>
    </div>
  `;
  bindCards(grid);
}

/* =====================================================
   SẢN PHẨM NỔI BẬT TRÊN TRANG CHỦ
   Chỉ hiển thị 4 sản phẩm được lựa chọn
   ===================================================== */

const FEATURED_PRODUCT_IDS = [1, 2, 3, 4];

function list() {
  const grid = $("#g");

  if (grid) {
    const featuredProducts = P.filter(p =>
      FEATURED_PRODUCT_IDS.includes(p.id)
    );

    renderGrid(grid, featuredProducts);
  }
}

function cardHTML(p) {
  const discount = p.o ? Math.round((1 - p.p / p.o) * 100) : 0;
  const teaserSpecs = p.s ? p.s.slice(0, 2) : [];

  return `
    <article class="card">
      <button class="im" data-v="${p.id}" aria-label="Xem chi tiết ${p.n}">
        ${discount > 0 ? `<span class="sale-badge">-${discount}%</span>` : ""}
        <span class="cat-badge">${p.cat}</span>
        <img src="${IMG[p.i]}" alt="${p.n}" loading="lazy" onerror="this.src='https://api.iconify.design/lucide:cpu.svg?color=%233b82f6'">
      </button>
      <div class="bd">
        <div class="brand-meta">
          <span class="brand-name-tag">${p.b}</span>
          <span style="color:var(--accent-success);font-size:11px;font-weight:700">● Còn hàng</span>
        </div>
        <button class="view" data-v="${p.id}" title="${p.n}">${p.n}</button>
        
        <ul class="specs-teaser">
          ${teaserSpecs.map(s => `<li>${s}</li>`).join("")}
        </ul>

        <div class="price-block">
          <div class="price">${vnd(p.p)}</div>
          ${p.o ? `<div class="old">${vnd(p.o)}</div>` : ""}
        </div>
        <button class="add" data-a="${p.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <span>Thêm vào giỏ</span>
        </button>
      </div>
    </article>
  `;
}

function bindCards(root) {
  root.querySelectorAll("[data-v]").forEach(b => b.onclick = () => showProduct(+b.dataset.v));
  root.querySelectorAll("[data-a]").forEach(b => b.onclick = () => add(+b.dataset.a));
}

function toast(t, ms = 2000) {
  const e = $("#ts");
  if (!e) return;
  e.textContent = t;
  e.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove("on"), ms);
}

function add(id, n = 1) {
  cart[id] = (cart[id] || 0) + n;
  save();
  badge();
  const p = P.find(x => x.id == id);
  toast(`Đã thêm "${p ? p.n : 'Sản phẩm'}" vào giỏ hàng`);
}

function badge() {
  const cc = $("#cc");
  if (cc) cc.textContent = Object.values(cart).reduce((a, b) => a + b, 0);
  const mc = $("#mc");
  if (mc && !mc.hidden) renderMini(); // giỏ thay đổi khi bảng xem nhanh đang mở
}

/* ==========================================================================
   5. TRANG CHI TIẾT SẢN PHẨM
   ========================================================================== */
const HOME_TITLE = document.title;
const scrollMemo = {}; // vị trí cuộn của trang chủ và từng trang danh sách
let listHash = "";     // địa chỉ trang danh sách đang mở
let lastList = "";     // nơi khách vừa xem: "" là trang chủ

/* Chỉ hiện một khu vực nội dung: shop | listing | product | cartpage | auth | acct */
function setView(id) {
  const from = !$("#shop").hidden ? "" : !$("#listing").hidden ? listHash : null;
  if (from !== null) { scrollMemo[from] = window.scrollY; lastList = from; }
  ["shop", "listing", "product", "cartpage", "auth", "acct"].forEach(v => { $("#" + v).hidden = v !== id; });
  if (id !== "auth") backToCart = false;
  hideSuggest();
  if (id !== "product") document.title = HOME_TITLE;
}

/* Tên danh mục -> đoạn địa chỉ không dấu, ví dụ "Phím & chuột" -> "phim-chuot" */
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Đọc địa chỉ trang danh sách: { cat } cho danh mục, { q } cho kết quả tìm kiếm */
function parseList(hash) {
  const c = hash.match(/^#danh-muc\/(.+)$/);
  if (c) {
    const name = cats.find(x => slug(x) === c[1]);
    return name ? { cat: name } : null;
  }
  const s = hash.match(/^#tim-kiem\/(.+)$/);
  if (!s) return null;
  try { return { q: decodeURIComponent(s[1]) }; } catch(e) { return null; }
}

function showListing(view) {
  const isSearch = view.q !== undefined;
  const hash = isSearch ? "#tim-kiem/" + encodeURIComponent(view.q) : "#danh-muc/" + slug(view.cat);
  const isAll = view.cat === "Tất cả";
  const items = isSearch ? searchProducts(view.q.toLowerCase()) : P.filter(p => isAll || p.cat === view.cat);
  const title = isSearch ? `Kết quả cho “${view.q}”` : isAll ? "Tất cả sản phẩm" : view.cat;

  setView("listing"); // gọi trước khi đổi listHash để nhớ đúng vị trí trang cũ
  listHash = hash;
  setURL(hash);
  $("#ov").classList.remove("on");
  $("#q").value = isSearch ? view.q : "";
  document.title = `${title} – Pegasus Company`;

  const el = $("#listing");
  el.innerHTML = `
    <nav class="pd-crumb" aria-label="Đường dẫn">
      <button id="ls-home">Trang chủ</button><span>/</span><b>${esc(isSearch ? "Tìm kiếm" : title)}</b>
    </nav>
<div class="list-head">
  <span class="sub-heading">${isSearch ? "TÌM KIẾM SẢN PHẨM" : "DANH MỤC LINH KIỆN"}</span>
  <h1 class="section-title">${esc(title)}</h1>
  <p>${items.length} sản phẩm</p>
</div>

<!-- Chọn cửa hàng giao hàng -->
<div class="list-store-wrap">
  <label class="store-field">
    <span>Cửa hàng giao hàng</span>
    <select id="st" autocomplete="off"></select>
  </label>
</div>

<div class="filter-toolbar" id="lcats"></div>
    <div class="products-grid" aria-live="polite"></div>
  `;

setupStoreSelector();

const draw = () => renderGrid(el.querySelector(".products-grid"), items);
chips($("#lcats"), isSearch ? "" : view.cat, draw);
draw();
  $("#ls-home").onclick = showShop;
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* Quay lại trang chủ hoặc trang danh sách vừa xem, đúng vị trí cũ */
function backToList() {
  const hash = lastList, y = scrollMemo[hash] || 0, view = parseList(hash);
  if (view) showListing(view);
  else showShop();
  window.scrollTo({ top: y, behavior: "instant" });
}

/* Về trang chủ và cuộn tới danh mục */
function goCatalog() {
  showShop();
  $("#cats").scrollIntoView();
}

function showProduct(id) {
  const p = P.find(x => x.id == id);
  if (!p) { showShop(); return; }

  setView("product");
  setURL("#san-pham/" + p.id);
  $("#ov").classList.remove("on");
  document.title = `${p.n} – Pegasus Company`;

  const discount = p.o ? Math.round((1 - p.p / p.o) * 100) : 0;
  const savedPrice = p.o ? p.o - p.p : 0;
  // Gợi ý: ưu tiên cùng danh mục, sau đó là các sản phẩm kế tiếp
  const rest = [...P.slice(P.indexOf(p) + 1), ...P.slice(0, P.indexOf(p))];
  const related = rest.sort((x, y) => (y.cat == p.cat) - (x.cat == p.cat)).slice(0, 4);
  // Dùng lại 4 cam kết đang có ở trang chủ
  const perks = [...document.querySelectorAll("#shop .trust-item")].map(e => e.outerHTML).join("");

  const el = $("#product");
  el.innerHTML = `
    <nav class="pd-crumb" aria-label="Đường dẫn">
      <button id="pd-home">Trang chủ</button><span>/</span>
      <button id="pd-cat">${p.cat}</button><span>/</span>
      <b>${p.n}</b>
    </nav>
    <button class="btn-secondary pd-back" id="pd-back">← Quay lại danh sách</button>

    <div class="pd-main">
      <div class="modal-img-col pd-gallery">
        ${discount > 0 ? `<span class="sale-badge">-${discount}%</span>` : ""}
        <img src="${IMG[p.i]}" alt="${p.n}" onerror="this.onerror=null;this.src='https://api.iconify.design/lucide:cpu.svg?color=%233b82f6'">
      </div>

      <div class="pd-info">
        <div class="brand-meta">
          <span class="brand-name-tag">${p.cat} · ${p.b}</span>
          <span style="color:var(--accent-success);font-weight:700">● Còn hàng</span>
        </div>
        <h1 class="pd-title">${p.n}</h1>

        <div class="pd-price">
          <div class="price">${vnd(p.p)}</div>
          ${p.o ? `<span class="old">${vnd(p.o)}</span>` : ""}
          ${discount > 0 ? `<span class="sale-badge">Tiết kiệm ${vnd(savedPrice)} (-${discount}%)</span>` : ""}
        </div>

        <div class="pd-qty">
          <span>Số lượng</span>
          <button class="qty-btn" id="pd-minus" aria-label="Giảm số lượng">−</button>
          <output id="pd-n" aria-live="polite">1</output>
          <button class="qty-btn" id="pd-plus" aria-label="Tăng số lượng">+</button>
        </div>

        <div class="pd-actions">
          <button class="btn-secondary" id="pd-add">Thêm vào giỏ hàng</button>
          <button class="btn-primary" id="pd-buy">Mua ngay</button>
        </div>

        <div class="pd-specs">
          <h2>Thông số kỹ thuật</h2>
          <ul class="modal-specs-list">
            ${p.s.map(s => `
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span>${s}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </div>
    </div>

    <div class="pd-section pd-perks">${perks}</div>

    <div class="pd-section">
      <h2 class="section-title">Sản phẩm khác</h2>
      <div class="products-grid">${related.map(cardHTML).join("")}</div>
    </div>
  `;

  let qty = 1;
  const setQty = n => { qty = Math.max(1, n); $("#pd-n").textContent = qty; };
  $("#pd-minus").onclick = () => setQty(qty - 1);
  $("#pd-plus").onclick = () => setQty(qty + 1);
  $("#pd-add").onclick = () => add(p.id, qty);
  $("#pd-buy").onclick = () => { add(p.id, qty); openCart(); };
  $("#pd-home").onclick = showShop;
  $("#pd-cat").onclick = () => showListing({ cat: p.cat });
  $("#pd-back").onclick = backToList;
  bindCards(el.querySelector(".products-grid"));

  window.scrollTo({ top: 0, behavior: "instant" });
}

$("#ov").onclick = e => { if (e.target.id == "ov") e.target.classList.remove("on"); };

/* ==========================================================================
   6. TRA CỨU & HIỂN THỊ TRẠNG THÁI ĐƠN HÀNG
   ========================================================================== */
const fd = t => new Date(t).toLocaleString("vi-VN");

function ordHTML(x) {
  const st = ST.map((s, i) => `
    <li class="${x.status != 3 && i <= x.status ? "on" : ""}">
      <span>${s}</span>
      <small>${x.log[i] ? fd(x.log[i]) : "Đang chờ"}</small>
    </li>
  `).join("");

  return `
    <div class="ord">
      <div class="oh">
        <b>Mã đơn: <span style="color:var(--brand-primary)">${x.id}</span></b>
        <span class="tag s${x.status}">${x.status == 3 ? "Đã hủy" : ST[x.status]}</span>
      </div>
      <ol class="steps">${x.status == 3 ? `<li class="bad on"><span>Đã hủy đơn hàng</span><small>${fd(x.cancelAt)}</small></li>` : st}</ol>
      <div style="font-size:13px;color:var(--text-muted);border-top:1px solid var(--border-subtle);padding-top:8px">
        Đặt lúc: ${fd(x.log[0])} · Khách hàng: <b>${x.name}</b> (${x.phone})<br>
        Địa chỉ giao: ${x.addr}${storeOf(x.store) ? `<br>Cửa hàng giao: <b>${storeOf(x.store).name}</b>` : ""}${x.pay && payOf(x.pay) ? `<br>Thanh toán: <b>${payOf(x.pay).name}</b>` : ""}
      </div>
      <ul style="padding-left:18px;font-size:13px;color:var(--text-main);margin:4px 0">${x.items.map(i => `<li>${i.n} <b>×${i.q}</b></li>`).join("")}</ul>
      ${x.promo ? `<div class="oh" style="font-size:13px;color:var(--accent-success)"><span>Voucher áp dụng (${x.promo.code})</span><span>-${vnd(x.promo.disc)}</span></div>` : ""}
      <div class="oh" style="font-size:16px;font-weight:800;border-top:1px solid var(--border-subtle);padding-top:8px">
        <span>Tổng thanh toán</span>
        <span style="color:var(--brand-primary)">${vnd(x.total)}</span>
      </div>
    </div>
  `;
}

function track(q = "") {
  const o = $("#ov"), r = q ? api.find(q) : [];

  o.innerHTML = `
    <div class="modal tk" role="dialog" aria-modal="true">
      <div class="modal-top">
        <h2 style="font-size:20px;font-weight:800">Tra cứu trạng thái đơn hàng</h2>
        <button class="close-btn" id="xx">×</button>
      </div>
      <p style="font-size:13.5px;color:var(--text-muted);margin-top:6px">Nhập mã đơn hàng (ví dụ: DH123456) hoặc số điện thoại người nhận để kiểm tra lộ trình.</p>
      <form id="tf">
        <input id="tq" value="${q}" placeholder="Mã đơn (DH123456) hoặc Số điện thoại...">
        <button type="submit">Kiểm tra ngay</button>
      </form>
      ${q ? (r.length ? r.map(ordHTML).join("") : `<div class="empty-state" style="padding:30px 10px"><p>Không tìm thấy đơn hàng nào với “${q}”. Vui lòng kiểm tra lại thông tin.</p></div>`) : ""}
    </div>
  `;

  o.classList.add("on");
  $("#xx").onclick = () => o.classList.remove("on");
  $("#tf").onsubmit = e => { e.preventDefault(); track($("#tq").value.trim()); };
}

$("#tb").onclick = () => AU.cur() ? showAcct("hist") : track();

/* ==========================================================================
   7. XỬ LÝ TÀI KHOẢN (AUTH & USER ACCOUNT)
   ========================================================================== */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const AU = {
  users() {
    try {
      const l = JSON.parse(localStorage.getItem("v0users") || "[]");
      let ch = false;
      l.forEach(u => { if (!u.id) { u.id = "U" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); ch = true; } });
      if (ch) AU.saveU(l);
      return l;
    } catch(e) { return [] }
  },
  saveU(u) { try { localStorage.setItem("v0users", JSON.stringify(u)) } catch(e) {} },
  cur() { try { const e = localStorage.getItem("v0session"); return AU.users().find(u => u.id == e || u.email == e) || null; } catch(e) { return null; } },
  setCur(e) { try { e ? localStorage.setItem("v0session", e) : localStorage.removeItem("v0session"); } catch(x) {} },
  hash(s) { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); }
};

function hdr() {
  const u = AU.cur();
  const ub = $("#ub");
  if (!ub) return;
  const label = ub.querySelector(".btn-label") || ub;
  label.textContent = u ? u.name.split(" ").pop() : "Đăng nhập";
}

$("#ub").onclick = () => {
  if (AU.cur()) {
    showAcct("info");
  } else {
    showAuth("login");
  }
};

function showShop() {
  clearPageURL();
  setView("shop");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let backToCart = false; // true khi khách đăng nhập giữa lúc đặt hàng

function afterAuth() {
  const resume = backToCart && Object.values(cart).some(q => q > 0);
  hdr();
  if (resume) openCart(true);
  else showShop();
  toast("Đăng nhập thành công!");
}

function needLogin() {
  const o = $("#ov");
  o.innerHTML = `
    <div class="modal tk" style="max-width:440px" role="dialog" aria-modal="true">
      <h2 style="font-size:20px;font-weight:800;margin-bottom:8px">Đăng nhập để đặt hàng</h2>
      <p style="font-size:14px;color:var(--text-muted)">Vui lòng đăng nhập để lưu trữ bảo hành và theo dõi hành trình đơn hàng. Giỏ hàng của bạn sẽ được giữ nguyên.</p>
      <div style="display:flex;gap:10px;margin-top:20px">
        <button class="btn-primary" id="n1" style="flex:1;justify-content:center">Đăng nhập</button>
        <button class="btn-secondary" id="n2" style="flex:1;justify-content:center">Đăng ký mới</button>
      </div>
    </div>
  `;
  o.classList.add("on");

  const go = m => { o.classList.remove("on"); showAuth(m); backToCart = true; };
  $("#n1").onclick = () => go("login");
  $("#n2").onclick = () => go("reg");
}

function showAuth(mode) {
  clearPageURL();
  $("#ov").classList.remove("on");
  setView("auth");
  const a = $("#auth");
  window.scrollTo({ top: 0, behavior: "smooth" });

  const reg = mode == "reg";
  const f = (id, l, ty, ac) => `<label class="fl">${l}<input id="${id}" type="${ty}" autocomplete="${ac}"></label>`;

  a.innerHTML = `
    <div class="acard">
      <h1>${reg ? "Đăng ký thành viên" : "Đăng nhập tài khoản"}</h1>
      <p style="font-size:14px;color:var(--text-muted)">${reg ? "Tạo tài khoản để theo dõi đơn hàng và nhận ưu đãi tích điểm." : "Chào mừng bạn quay lại hệ thống Pegasus Company."}</p>
      <form id="af" novalidate>
        ${reg ? f("rn","Họ và tên","text","name") + f("re","Email liên hệ","email","email") + f("rp","Số điện thoại","tel","tel") + f("r1","Mật khẩu","password","new-password") + f("r2","Xác nhận lại mật khẩu","password","new-password") : f("le","Email hoặc số điện thoại","text","username") + f("l1","Mật khẩu","password","current-password")}
        <div class="err" id="er" role="alert"></div>
        <button class="btn-primary" style="width:100%;justify-content:center;margin-top:6px">${reg ? "Hoàn tất đăng ký" : "Đăng nhập ngay"}</button>
      </form>
      <p style="font-size:14px;color:var(--text-muted);text-align:center">${reg ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <button id="sw" style="color:var(--brand-primary);font-weight:700">${reg ? "Đăng nhập tại đây" : "Đăng ký tài khoản"}</button></p>
      <button class="btn-secondary" id="bk" style="width:100%;justify-content:center">Quay lại cửa hàng</button>
    </div>
  `;

  $("#sw").onclick = () => showAuth(reg ? "login" : "reg");
  $("#bk").onclick = showShop;

  $("#af").onsubmit = ev => {
    ev.preventDefault();
    const e = m => { $("#er").textContent = m; }, v = i => $("#" + i).value.trim();

    if (reg) {
      const n = v("rn"), em = v("re").toLowerCase(), ph = normPhone(v("rp")), p1 = $("#r1").value, p2 = $("#r2").value;
      if (!n || !em || !ph || !p1 || !p2) return e("Vui lòng điền đầy đủ các thông tin.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return e("Địa chỉ Email chưa đúng định dạng.");
      if (!/^(0|\+84)\d{9}$/.test(ph)) return e("Số điện thoại cần đủ 10 số (bắt đầu bằng 0 hoặc +84).");
      if (p1.length < 6) return e("Mật khẩu tối thiểu 6 ký tự.");
      if (p1 !== p2) return e("Mật khẩu xác nhận không trùng khớp.");

      const us = AU.users();
      if (us.some(u => u.email == em)) return e("Email này đã được sử dụng.");
      if (us.some(u => u.phone == ph)) return e("Số điện thoại này đã được đăng ký.");

      const nu = { id: "U" + Date.now().toString(36), name: n, email: em, phone: ph, addr: "", pw: AU.hash(p1) };
      us.push(nu);
      AU.saveU(us);
      AU.setCur(nu.id);
      afterAuth();
    } else {
      const id = v("le").toLowerCase().replace(/\s/g, "").replace(/^\+84/, "0"), pw = $("#l1").value;
      if (!id || !pw) return e("Vui lòng nhập tài khoản và mật khẩu.");

      const u = AU.users().find(x => (x.email == id || x.phone == id) && x.pw == AU.hash(pw));
      if (!u) return e("Thông tin đăng nhập không chính xác. Vui lòng kiểm tra lại.");

      AU.setCur(u.id);
      afterAuth();
    }
  };
}

/* ==========================================================================
   7A. TRANG THÔNG TIN TÀI KHOẢN CÁ NHÂN
   ========================================================================== */
const normPhone = s => String(s).replace(/\s/g, "").replace(/^\+84/, "0");
const fld = (id, l, ty, ac, val = "") => `<label class="fl">${l}<input id="${id}" type="${ty}" autocomplete="${ac}" value="${esc(val)}"></label>`;

/* Mỗi mục của trang tài khoản có địa chỉ riêng: tải lại trang và nút Back vẫn đúng */
const ACCT_TABS = [
  { id: "info", hash: "#tai-khoan", label: "Thông tin cá nhân", desc: "Cập nhật thông tin liên hệ và địa chỉ nhận hàng của bạn." },
  { id: "pw", hash: "#tai-khoan/mat-khau", label: "Đổi mật khẩu", desc: "Mật khẩu mới cần tối thiểu 6 ký tự." },
  { id: "hist", hash: "#tai-khoan/don-hang", label: "Lịch sử mua hàng", desc: "Theo dõi trạng thái các đơn hàng bạn đã đặt." }
];

function setURL(hash) {
  if (location.hash === hash) return;
  try { history.pushState(null, "", location.pathname + location.search + hash); } catch(e) {}
}

function clearPageURL() {
  if (/^#(tai-khoan|san-pham|gio-hang|danh-muc|tim-kiem)/.test(location.hash)) setURL("");
}

function showAcct(tab = "info") {
  const u = AU.cur();
  if (!u) { showAuth("login"); return; }
  const cur = ACCT_TABS.find(t => t.id == tab) || ACCT_TABS[0];
  tab = cur.id;
  setURL(cur.hash);
  $("#ov").classList.remove("on");
  setView("acct");
  const a = $("#acct");
  window.scrollTo({ top: 0, behavior: "smooth" });

  let body = "";
  if (tab == "info") {
    body = `
      <form id="pf" novalidate>
        <div class="acct-grid">
          ${fld("an", "Họ và tên", "text", "name", u.name)}
          ${fld("ap", "Số điện thoại", "tel", "tel", u.phone)}
          <div class="full">${fld("ae", "Email", "email", "email", u.email)}</div>
          <div class="full">${fld("aa", "Địa chỉ giao hàng mặc định", "text", "street-address", u.addr || "")}</div>
        </div>
        <div class="err" id="er" role="alert"></div>
        <div class="acct-actions">
          <button type="reset" class="btn-secondary">Hoàn tác</button>
          <button class="btn-primary">Lưu thông tin</button>
        </div>
      </form>`;
  } else if (tab == "pw") {
    body = `
      <form id="pwf" class="acct-narrow" novalidate>
        ${fld("pw0", "Mật khẩu hiện tại", "password", "current-password")}
        ${fld("pw1", "Mật khẩu mới", "password", "new-password")}
        ${fld("pw2", "Xác nhận mật khẩu mới", "password", "new-password")}
        <div class="err" id="er" role="alert"></div>
        <div class="acct-actions">
          <button class="btn-primary">Cập nhật mật khẩu</button>
        </div>
      </form>`;
  } else {
    const L = api.mine(u);
    body = L.length ? `
      <p style="font-size:14px;color:var(--text-muted)">Bạn có <b>${L.length}</b> đơn hàng đã thực hiện.</p>
      <div>${L.map(x => ordHTML(x)).join("")}</div>
    ` : `<div class="empty-state" style="padding:30px 10px"><p>Bạn chưa có đơn hàng nào tại Pegasus Company.</p></div>`;
  }

  const initial = (u.name.trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();

  a.innerHTML = `
    <div class="acct-head">
      <span class="sub-heading">TÀI KHOẢN CỦA TÔI</span>
      <h1 class="section-title">Trung tâm tài khoản</h1>
    </div>
    <div class="acct-layout">
      <aside class="acct-side">
        <div class="acct-user">
          <div class="acct-avatar" aria-hidden="true">${esc(initial)}</div>
          <div class="acct-who">
            <b>${esc(u.name)}</b>
            <small>${esc(u.email)}</small>
          </div>
        </div>
        <nav class="acct-nav" aria-label="Mục tài khoản">
          ${ACCT_TABS.map(t => `<button class="chip" aria-pressed="${t.id == tab}" data-t="${t.id}">${t.label}</button>`).join("")}
        </nav>
        <div class="acct-side-foot">
          <button class="btn-secondary" id="ab">Quay lại mua sắm</button>
          <button class="btn-secondary" id="al" style="color:var(--accent-sale)">Đăng xuất</button>
        </div>
      </aside>
      <div class="acard acct-main">
        <div>
          <h2>${cur.label}</h2>
          <p>${cur.desc}</p>
        </div>
        ${body}
      </div>
    </div>`;

  a.querySelectorAll("[data-t]").forEach(b => b.onclick = () => showAcct(b.dataset.t));
  $("#ab").onclick = showShop;
  $("#al").onclick = () => { AU.setCur(null); resetCheckout(); hdr(); showShop(); toast("Đã đăng xuất tài khoản"); };

  const e = m => { $("#er").textContent = m; }, v = i => $("#" + i).value.trim();

  if (tab == "info") {
    $("#pf").onreset = () => e("");
    $("#pf").onsubmit = ev => {
      ev.preventDefault();
      const n = v("an"), em = v("ae").toLowerCase(), ph = normPhone(v("ap")), ad = v("aa");
      if (!n || !em || !ph) return e("Họ tên, email và số điện thoại không được để trống.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return e("Địa chỉ Email chưa đúng định dạng.");
      if (!/^(0|\+84)\d{9}$/.test(ph)) return e("Số điện thoại cần đủ 10 số (bắt đầu bằng 0 hoặc +84).");
      const us = AU.users(), me = us.find(x => x.id == u.id);
      if (us.some(x => x.id != u.id && x.email == em)) return e("Email này đã được tài khoản khác sử dụng.");
      if (us.some(x => x.id != u.id && x.phone == ph)) return e("Số điện thoại này đã được tài khoản khác đăng ký.");
      Object.assign(me, { name: n, email: em, phone: ph, addr: ad });
      AU.saveU(us);
      resetCheckout();
      hdr();
      showAcct("info");
      toast("Đã lưu cập nhật thông tin cá nhân");
    };
  } else if (tab == "pw") {
    $("#pwf").onsubmit = ev => {
      ev.preventDefault();
      const c = $("#pw0").value, n1 = $("#pw1").value, n2 = $("#pw2").value;
      if (!c || !n1 || !n2) return e("Vui lòng nhập đủ các trường.");
      const us = AU.users(), me = us.find(x => x.id == u.id);
      if (AU.hash(c) !== me.pw) return e("Mật khẩu hiện tại chưa chính xác.");
      if (n1.length < 6) return e("Mật khẩu mới cần tối thiểu 6 ký tự.");
      if (n1 !== n2) return e("Xác nhận mật khẩu mới chưa khớp.");
      me.pw = AU.hash(n1);
      AU.saveU(us);
      showAcct("pw");
      toast("Đã thay đổi mật khẩu thành công");
    };
  }
}

/* Xóa thông tin người nhận đang nhớ trong giỏ, để lần mở sau lấy dữ liệu tài khoản mới nhất */
function resetCheckout() {
  draft = {};
  $("#cartpage").innerHTML = "";
}

/* Đồng bộ giao diện theo địa chỉ trang (tải lại, nút Back/Forward) */
function route() {
  const prod = location.hash.match(/^#san-pham\/(\d+)$/);
  if (prod) { showProduct(+prod[1]); return; }
  if (location.hash === "#gio-hang") { openCart(); return; }
  const t = ACCT_TABS.find(x => x.hash === location.hash);
  if (t) { showAcct(t.id); return; }
  const view = parseList(location.hash);
  if (view) {
    const y = scrollMemo[location.hash] || 0; // đọc trước vì showListing sẽ ghi nhớ trang đang rời
    showListing(view);
    window.scrollTo({ top: y, behavior: "instant" });
    return;
  }
  if ($("#shop").hidden) {
    const y = scrollMemo[""] || 0;
    showShop();
    window.scrollTo({ top: y, behavior: "instant" });
  }
}
window.addEventListener("hashchange", route);
history.scrollRestoration = "manual";
document.querySelectorAll('a[href="#cats"]').forEach(l => l.addEventListener("click", e => {
  if ($("#shop").hidden) { e.preventDefault(); goCatalog(); }
}));

/* ==========================================================================
   7B. MÃ KHUYẾN MÃI (PROMO VOUCHERS)
   ========================================================================== */
const PROMOS = [
  { code: "WELCOME10", title: "Chào mừng khách mới", pct: 10, max: 500000, min: 5000000, cat: null, exp: "2026-12-31" },
  { code: "BUILDPC5", title: "Build PC tiết kiệm", pct: 5, max: 2000000, min: 30000000, cat: null, exp: "2026-12-31" },
  { code: "RAM15", title: "Ưu đãi RAM DDR5", pct: 15, max: 300000, min: 2000000, cat: "RAM", exp: "2026-11-30" },
  { code: "VGA3", title: "Nâng cấp Card đồ họa", pct: 3, max: 1500000, min: 20000000, cat: "VGA", exp: "2026-11-30" },
  { code: "SSD10", title: "Ưu đãi ổ cứng SSD", pct: 10, max: 400000, min: 3000000, cat: "SSD", exp: "2026-11-15" }
];

let promo = "", draft = {};
try { promo = localStorage.getItem("v0promo") || ""; } catch(e) {}
const setPromo = c => { promo = c; try { c ? localStorage.setItem("v0promo", c) : localStorage.removeItem("v0promo"); } catch(e) {} };
const promoOK = p => new Date(p.exp + "T23:59:59") >= new Date();
const fdate = s => s.split("-").reverse().join("/");
const promoCond = p => p.cat ? `Giá trị sản phẩm ${p.cat} từ ${vnd(p.min)}` : `Tổng đơn hàng từ ${vnd(p.min)}`;

function promoCalc(pr) {
  const base = Object.keys(cart).filter(k => cart[k] > 0).map(k => ({ p: P.find(x => x.id == k), q: cart[k] }))
    .filter(l => !pr.cat || l.p.cat == pr.cat).reduce((s, l) => s + l.p.p * l.q, 0);
  if (pr.cat && !base) return { ok: false, why: `Giỏ hàng chưa có linh kiện thuộc mục ${pr.cat}.`, disc: 0 };
  if (base < pr.min) return { ok: false, why: `Cần thêm ${vnd(pr.min - base)} để đủ điều kiện (${promoCond(pr)}).`, disc: 0 };
  return { ok: true, disc: Math.min(Math.round(base * pr.pct / 100), pr.max) };
}

function applyPromo(raw) {
  const c = String(raw || "").trim().toUpperCase();
  if (!c) { toast("Vui lòng nhập mã ưu đãi"); return; }
  const pr = PROMOS.find(x => x.code == c);
  if (!pr) { toast("Mã ưu đãi không tồn tại"); return; }
  if (!promoOK(pr)) { toast("Mã ưu đãi này đã hết hạn sử dụng"); return; }
  const has = Object.values(cart).some(q => q > 0), r = promoCalc(pr);
  setPromo(c);
  $("#ov").classList.remove("on");
  if ($("#cartpage").hidden) openCart();
  else renderCart();
  if (!has) toast(`Đã lưu mã ${c}. Hãy chọn thêm linh kiện để được giảm giá.`);
  else if (r.ok) toast(`Đã áp dụng mã ${c}: Giảm ${vnd(r.disc)}`);
  else toast(`Đã chọn mã ${c}: ${r.why}`, 3500);
}

function promoList() {
  const o = $("#ov"), L = PROMOS.filter(promoOK), has = Object.values(cart).some(q => q > 0);
  o.innerHTML = `
    <div class="modal tk" role="dialog" aria-modal="true">
      <div class="modal-top">
        <h2 style="font-size:20px;font-weight:800">Kho Voucher Ưu Đãi</h2>
        <button class="close-btn" id="xx">×</button>
      </div>
      <p style="font-size:13.5px;color:var(--text-muted);margin:8px 0 16px">Chọn mã phù hợp nhất với cấu hình PC bạn đang lựa chọn.</p>
      ${L.map(pr => {
        const r = promoCalc(pr);
        return `
        <div style="background:var(--bg-surface-elevated);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:14px;margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-weight:800;color:var(--brand-primary);background:rgba(59,130,246,0.15);padding:3px 10px;border-radius:6px;border:1px dashed var(--brand-primary)">${pr.code}</span>
            <span style="font-weight:800;color:var(--accent-success)">Giảm ${pr.pct}% (tối đa ${vnd(pr.max)})</span>
          </div>
          <div style="font-weight:700;font-size:14px;color:var(--text-main);margin-bottom:4px">${pr.title}</div>
          <div style="font-size:12.5px;color:var(--text-muted)">Điều kiện: ${promoCond(pr)} · Hạn dùng: ${fdate(pr.exp)}</div>
          ${has ? (r.ok ? `<div style="font-size:12.5px;color:var(--accent-success);margin-top:6px;font-weight:600">✓ Giỏ hàng đủ điều kiện: Tiết kiệm ${vnd(r.disc)}</div>` : `<div style="font-size:12.5px;color:var(--accent-sale);margin-top:6px">${r.why}</div>`) : ""}
          <button class="btn-primary" style="width:100%;justify-content:center;margin-top:10px;padding:8px" data-pc="${pr.code}">Áp dụng ngay</button>
        </div>`;
      }).join("")}
    </div>`;
  o.classList.add("on");
  $("#xx").onclick = () => o.classList.remove("on");
  o.querySelectorAll("[data-pc]").forEach(b => b.onclick = () => applyPromo(b.dataset.pc));
}

$("#pb").onclick = promoList;

/* ==========================================================================
   7C. PHƯƠNG THỨC THANH TOÁN
   ========================================================================== */
const PAY = [
  { id: "cod", ico: "💵", name: "Thanh toán khi nhận hàng (COD)", desc: "Trả tiền mặt cho shipper khi nhận được hàng", note: "Bạn kiểm tra hàng rồi mới thanh toán cho nhân viên giao hàng." },
  { id: "bank", ico: "🏦", name: "Chuyển khoản ngân hàng", desc: "Chuyển khoản trước, xác nhận nhanh trong giờ hành chính", note: "Quét mã QR bên dưới bằng app ngân hàng để chuyển khoản. Nội dung chuyển khoản: Số điện thoại + Mã đơn." },
  { id: "card", ico: "💳", name: "Thẻ Visa / Mastercard", desc: "Thanh toán an toàn qua cổng thẻ quốc tế", note: "Vui lòng thêm thẻ của bạn trước khi tiếp tục" },
  { id: "vnpay", ico: "📲", name: "VNPAY-QR", desc: "Quét mã QR bằng app ngân hàng bất kỳ", note: "Mã QR VNPAY sẽ được gửi sau khi xác nhận đơn hàng." },
  { id: "momo", ico: "👛", name: "Ví MoMo", desc: "Thanh toán nhanh bằng ví điện tử MoMo", note: "Yêu cầu thanh toán MoMo sẽ được gửi tới số điện thoại của bạn." }
];
let payMethod = "cod";
try { const sp = localStorage.getItem("v0pay"); if (PAY.some(m => m.id == sp)) payMethod = sp; } catch(e) {}
const payOf = id => PAY.find(m => m.id == id);

/* Danh sách cửa hàng giao hàng: thêm cửa hàng mới bằng cách thêm một dòng */
const STORES = [
  { id: "q1", name: "Pegasus Company Quận 1" },
  { id: "td", name: "Pegasus Company Thủ Đức" }
];
const storeOf = id => STORES.find(s => s.id == id);
let storeId = "";
try { const ss = localStorage.getItem("v0store"); if (storeOf(ss)) storeId = ss; } catch(e) {}

function setupStoreSelector() {
  const storeEl = $("#st");
  if (!storeEl) return;

  storeEl.innerHTML = `<option value="">-- Chọn cửa hàng --</option>` +
    STORES.map(s => `<option value="${s.id}">${s.name}</option>`).join("");

  storeEl.value = storeId;

  storeEl.onchange = () => {
    storeId = storeEl.value;
    try {
      localStorage.setItem("v0store", storeId);
    } catch(e) {}

    if (storeId) toast(`Đã chọn ${storeOf(storeId).name}`);
  };
}

/* Từ trang giỏ hàng về trang chủ, đưa tới ô chọn cửa hàng */
function goStore() {
  // Mở trang danh mục tất cả sản phẩm
  showListing({ cat: "Tất cả" });

  // Cuộn đến ô chọn cửa hàng
  const storeEl = $("#st");

  if (storeEl) {
    storeEl.scrollIntoView({ block: "center", behavior: "smooth" });
    storeEl.focus({ preventScroll: true });
  }
}

/* Khung chọn cửa hàng ngay tại trang giỏ hàng (không phải chuyển trang) */
function pickStore() {
  const o = $("#ov");
  o.innerHTML = `
    <div class="modal tk" style="max-width:460px" role="dialog" aria-modal="true" aria-labelledby="stt">
      <div class="modal-top">
        <h2 id="stt" style="font-size:20px;font-weight:800">Chọn cửa hàng giao hàng</h2>
        <button class="close-btn" id="xx" aria-label="Đóng">×</button>
      </div>
      <div class="store-list" role="radiogroup" aria-label="Cửa hàng giao hàng">
        ${STORES.map(st => `
          <button type="button" class="store-opt${st.id == storeId ? " on" : ""}" role="radio" aria-checked="${st.id == storeId}" data-s="${st.id}">
            <span class="store-dot" aria-hidden="true"></span>
            <b>${st.name}</b>
          </button>`).join("")}
      </div>
    </div>`;
  o.classList.add("on");
  $("#xx").onclick = () => o.classList.remove("on");
  o.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    storeId = b.dataset.s;
    try { localStorage.setItem("v0store", storeId); } catch(e) {}
    const sel = $("#st"); if (sel) sel.value = storeId; // đồng bộ ô chọn ở trang chủ / danh mục
    o.classList.remove("on");
    if (!$("#cartpage").hidden) renderCart(); // vẽ lại giỏ hàng, thông tin đã nhập được giữ nguyên
    toast(`Đã chọn ${storeOf(storeId).name}`);
  });
  const cur = o.querySelector(".store-opt.on") || o.querySelector(".store-opt");
  if (cur) cur.focus();
}

/* Mã QR chuyển khoản (TẠM THỜI): đặt ảnh QR vào ./IMG/qr-bank.png, hoặc đổi đường dẫn tại đây */
const BANK_QR = "./IMG/qr-bank.png";
const QR_FALLBACK = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220"><rect width="220" height="220" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/><text x="110" y="104" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#475569">Chèn mã QR</text><text x="110" y="126" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#94a3b8">./IMG/qr-bank.png</text></svg>');

/* Thẻ: nháp trong bộ nhớ trang (mất khi tải lại, không ghi xuống đĩa, không giữ CVV)
   + thẻ đã lưu MÔ PHỎNG (chỉ loại thẻ, 4 số cuối, tên, hạn). Khi có cổng thanh toán, thay `token` bằng token thật. */
const cardDraft = { number: "", name: "", expiry: "" };
let cardChoice = "new";
const cardBrand = n => /^4/.test(n) ? "Visa" : /^(5[1-5]|2[2-7])/.test(n) ? "Mastercard" : "Thẻ";
const SC = {
  all() { try { return JSON.parse(localStorage.getItem("v0cards") || "{}"); } catch(e) { return {}; } },
  list(uid) { return this.all()[uid] || []; },
  add(uid, c) {
    const a = this.all(); const l = (a[uid] || []).filter(x => !(x.last4 == c.last4 && x.brand == c.brand));
    a[uid] = [c, ...l].slice(0, 3);
    try { localStorage.setItem("v0cards", JSON.stringify(a)); } catch(e) {}
  },
  del(uid, id) {
    const a = this.all(); a[uid] = (a[uid] || []).filter(x => x.id != id);
    try { localStorage.setItem("v0cards", JSON.stringify(a)); } catch(e) {}
  }
};

function payNoteHTML(id) {
  const m = payOf(id);

  if (id == "bank") {
    return `${m.note}
      <img class="pay-qr" src="${BANK_QR}"
        alt="Mã QR chuyển khoản ngân hàng"
        onerror="this.onerror=null;this.src=QR_FALLBACK">`;
  }

  if (id == "card") {
    const u = AU.cur();
    const saved = u ? SC.list(u.id) : [];
    if (cardChoice != "new" && !saved.some(c => c.id == cardChoice)) cardChoice = saved.length ? saved[0].id : "new";
    if (cardChoice == "new" && saved.length && !cardDraft.number && !cardDraft.__touched) cardChoice = saved[0].id;
    const savedHTML = saved.length ? `
      <div class="saved-cards" role="radiogroup" aria-label="Thẻ đã lưu">
        ${saved.map(c => `
          <label class="saved-card${cardChoice == c.id ? " on" : ""}">
            <input type="radio" name="cardsel" value="${c.id}"${cardChoice == c.id ? " checked" : ""}>
            <span><b>${c.brand} •••• ${c.last4}</b><small>${esc(c.name)} · Hết hạn ${c.exp}</small></span>
            <button type="button" class="saved-del" data-cd="${c.id}" aria-label="Xóa thẻ">Xóa</button>
          </label>`).join("")}
        <label class="saved-card${cardChoice == "new" ? " on" : ""}">
          <input type="radio" name="cardsel" value="new"${cardChoice == "new" ? " checked" : ""}>
          <span><b>Dùng thẻ khác</b></span>
        </label>
      </div>` : "";
    if (cardChoice != "new") return `<div class="card-form"><p class="card-form-title">Thẻ Visa / Mastercard</p>${savedHTML}
      <p class="card-form-hint">Thẻ đã lưu chỉ hiển thị 4 số cuối. Số thẻ đầy đủ không được lưu trên website.</p></div>`;
    return `
      <div class="card-form">
        ${savedHTML}
        <p class="card-form-title">Thông tin thẻ Visa / Mastercard</p>

        <div class="card-field">
          <label for="cardNumber">Số thẻ</label>
          <input
            id="cardNumber"
            type="text"
            inputmode="numeric"
            maxlength="16"
            placeholder="Nhập 16 chữ số trên thẻ"
            value="${esc(cardDraft.number)}"
            autocomplete="off">
        </div>

        <div class="card-field">
          <label for="cardName">Tên chủ thẻ</label>
          <input
            id="cardName"
            type="text"
            maxlength="60"
            placeholder="VD: NGUYEN VAN A"
            value="${esc(cardDraft.name)}"
            autocomplete="off">
        </div>

        <div class="card-row">
          <div class="card-field">
            <label for="cardExpiry">Ngày hết hạn</label>
            <input
              id="cardExpiry"
              type="text"
              inputmode="numeric"
              maxlength="5"
              placeholder="MM/YY"
              value="${esc(cardDraft.expiry)}"
              autocomplete="off">
          </div>

          <div class="card-field">
            <label for="cardCVV">CVV</label>
            <input
              id="cardCVV"
              type="password"
              inputmode="numeric"
              maxlength="3"
              placeholder="3 số"
              autocomplete="off">
          </div>
        </div>

        ${AU.cur() ? `<label class="card-save"><input type="checkbox" id="cardSave"> Lưu thẻ cho lần mua sau (chỉ lưu 4 số cuối)</label>` : ""}
        <p class="card-form-hint">
          Vui lòng nhập đầy đủ thông tin được in trên thẻ. CVV không bao giờ được lưu.
        </p>
      </div>
    `;
  }

  return m.note;
}
// Xử lý form thẻ Visa / Mastercard
function rerenderCardNote() {
  const pn = $("#pn"); if (!pn) return;
  pn.innerHTML = payNoteHTML("card"); bindCardForm();
}
function bindCardForm() {
  document.querySelectorAll('input[name="cardsel"]').forEach(r => r.onchange = () => { cardChoice = r.value; rerenderCardNote(); });
  document.querySelectorAll("[data-cd]").forEach(b => b.onclick = e => {
    e.preventDefault(); const u = AU.cur(); if (!u) return;
    SC.del(u.id, b.dataset.cd); if (cardChoice == b.dataset.cd) cardChoice = "new"; cardDraft.__touched = true;
    rerenderCardNote(); toast("Đã xóa thẻ đã lưu");
  });
  const number = $("#cardNumber");
  const expiry = $("#cardExpiry");
  const cvv = $("#cardCVV");
  const nameEl = $("#cardName");

  if (!number || !expiry || !cvv) return;
  const keep = () => { cardDraft.number = number.value; cardDraft.name = nameEl.value; cardDraft.expiry = expiry.value; cardDraft.__touched = true; };

  // Chỉ cho nhập số thẻ
  number.addEventListener("input", () => {
    number.value = number.value.replace(/\D/g, "").slice(0, 16);
  });

  // Tự động thêm dấu / cho ngày hết hạn MM/YY
  expiry.addEventListener("input", () => {
    let value = expiry.value.replace(/\D/g, "").slice(0, 4);

    if (value.length > 2) {
      value = value.slice(0, 2) + "/" + value.slice(2);
    }

    expiry.value = value;
  });

  // CVV chỉ cho nhập số
  cvv.addEventListener("input", () => {
    cvv.value = cvv.value.replace(/\D/g, "").slice(0, 3);
  });

  // Ghi nháp sau khi các ô đã được định dạng
  [number, nameEl, expiry].forEach(el => el.addEventListener("input", keep));
}

// Kiểm tra định dạng thông tin thẻ
function validateCardForm() {
  if (cardChoice != "new" && !$("#cardNumber")) return true;
  const number = $("#cardNumber")?.value.trim() || "";
  const name = $("#cardName")?.value.trim() || "";
  const expiry = $("#cardExpiry")?.value.trim() || "";
  const cvv = $("#cardCVV")?.value.trim() || "";

  if (!/^\d{16}$/.test(number)) {
    toast("Số thẻ phải gồm chính xác 16 chữ số.");
    $("#cardNumber")?.focus();
    return false;
  }

  if (!name) {
    toast("Vui lòng nhập tên chủ thẻ.");
    $("#cardName")?.focus();
    return false;
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    toast("Ngày hết hạn phải đúng định dạng MM/YY.");
    $("#cardExpiry")?.focus();
    return false;
  }

  if (!/^\d{3}$/.test(cvv)) {
    toast("CVV phải gồm chính xác 3 chữ số.");
    $("#cardCVV")?.focus();
    return false;
  }

  return true;
}

/* Popup hỏi có muốn lưu địa chỉ vừa nhập làm địa chỉ mặc định không */
const normAddr = s => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();

function askSaveAddr(addr, oldAddr, done) {
  const o = $("#ov");
  o.innerHTML = `
    <div class="modal tk" style="max-width:460px" role="dialog" aria-modal="true" aria-labelledby="sat">
      <h2 id="sat" style="font-size:20px;font-weight:800;margin-bottom:8px">Lưu địa chỉ giao hàng?</h2>
      <p style="font-size:14px;color:var(--text-muted);line-height:1.5">Bạn có muốn đặt địa chỉ này làm <b>địa chỉ chi tiết mặc định</b> trong Trung tâm tài khoản không?</p>
      <div class="addr-compare">
        <div class="addr-box new"><small>Địa chỉ mới</small><span>${esc(addr)}</span></div>
        ${oldAddr ? `<div class="addr-box"><small>Địa chỉ mặc định hiện tại</small><span>${esc(oldAddr)}</span></div>` : ""}
      </div>
      <div style="display:flex;gap:10px;margin-top:20px">
        <button class="btn-primary" id="sa1" style="flex:1;justify-content:center">Có, cập nhật</button>
        <button class="btn-secondary" id="sa0" style="flex:1;justify-content:center">Không, giữ nguyên</button>
      </div>
    </div>`;
  o.classList.add("on");
  const fin = v => { o.classList.remove("on"); done(v); };
  $("#sa1").onclick = () => fin(true);
  $("#sa0").onclick = () => fin(false);
  $("#sa1").focus();
}

/* ==========================================================================
   8. TRANG GIỎ HÀNG & THANH TOÁN
   ========================================================================== */
function renderCart(msg, code) {
  const dv = id => { const e = $("#" + id); return e ? e.value : null; };
  if (dv("nm") !== null) draft = { nm: dv("nm"), ph: dv("ph"), ad: dv("ad2") };

  const ids = Object.keys(cart).filter(k => cart[k] > 0);
  const sub = ids.reduce((s, k) => s + P.find(p => p.id == k).p * cart[k], 0);
  let pr = PROMOS.find(x => x.code == promo);
  if (pr && !promoOK(pr)) { pr = null; setPromo(""); }
  const pres = pr ? promoCalc(pr) : null;
  const disc = pres && pres.ok ? pres.disc : 0;
  const t = sub - disc;

  const page = $("#cartpage");
  const count = ids.reduce((a, b) => a + cart[b], 0);

  page.innerHTML = `
    <nav class="pd-crumb" aria-label="Đường dẫn">
      <button id="ct-home">Trang chủ</button><span>/</span><b>Giỏ hàng</b>
    </nav>
    <div class="cart-head">
      <h1 class="section-title">Giỏ Hàng (${count})</h1>
      <button class="btn-secondary" id="dx">← Tiếp tục mua sắm</button>
    </div>
  ` + (msg ? `
    <div class="cart-panel cart-message">
      <div style="width:60px;height:60px;background:var(--accent-success-bg);color:var(--accent-success);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
      <h3 style="font-size:18px;margin-bottom:8px;font-weight:800">Đặt hàng thành công!</h3>
      <p style="color:var(--text-muted);font-size:14px;line-height:1.5">${msg}</p>
      ${code ? `<button class="btn-primary" id="gt" style="margin-top:20px;justify-content:center;width:100%">Xem lộ trình đơn hàng</button>` : ""}
    </div>
  ` : ids.length ? `
    <div class="cart-layout">
      <div class="cart-main">
        <div class="cart-panel">
          <h2>Sản phẩm đã chọn</h2>
          <div class="items-list">
            ${ids.map(k => {
              const p = P.find(x => x.id == k);
              return `
                <div class="cart-item">
                  <img src="${IMG[p.i]}" alt="${p.n}" onerror="this.src='https://api.iconify.design/lucide:cpu.svg?color=%233b82f6'">
                  <div class="item-details">
                    <h4>${p.n}</h4>
                    <div class="item-price">${vnd(p.p)}</div>
                    <div class="quantity-controls">
                      <button class="qty-btn" data-m="${k}" aria-label="Giảm số lượng">−</button>
                      <span style="font-weight:700;font-size:13.5px;min-width:20px;text-align:center">${cart[k]}</span>
                      <button class="qty-btn" data-p="${k}" aria-label="Tăng số lượng">+</button>
                    </div>
                  </div>
                  <button class="remove-btn" data-r="${k}" title="Xóa món này">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Thông tin người nhận -->
        <div class="cart-panel" id="cart-info">
          <h2>Thông tin người nhận</h2>
          <div class="checkout-form">
            <input id="nm" placeholder="Họ và tên người nhận *" value="${esc(draft.nm || ((AU.cur() || {}).name || ""))}">
            <input id="ph" type="tel" placeholder="Số điện thoại nhận hàng *" value="${esc(draft.ph || ((AU.cur() || {}).phone || ""))}">
            <input id="ad2" placeholder="Địa chỉ giao hàng chi tiết *" value="${esc(draft.ad || ((AU.cur() || {}).addr || ""))}">
          </div>
        </div>

        <div class="cart-panel">
          <!-- Phương thức thanh toán -->
          <div class="pay-section">
            <div class="pay-title">Phương thức thanh toán</div>
            <div class="pay-list" role="radiogroup" aria-label="Phương thức thanh toán">
              ${PAY.map(m => `
                <label class="pay-opt${m.id == payMethod ? " on" : ""}">
                  <input type="radio" name="pay" value="${m.id}"${m.id == payMethod ? " checked" : ""}>
                  <span class="pay-ico">${m.ico}</span>
                  <span class="pay-info"><b>${m.name}</b><small>${m.desc}</small></span>
                </label>`).join("")}
            </div>
            <div class="pay-note${payMethod == "card" ? " warn" : ""}" id="pn">${payNoteHTML(payMethod)}</div>
          </div>
        </div>
      </div>

      <aside class="cart-panel cart-side">
        <h2>Tóm tắt đơn hàng</h2>
        <!-- Voucher Box -->
        <div class="promo-box">
          ${pr ? `
            <div class="applied-promo-badge">
              <span><b>${pr.code}</b> (-${pr.pct}%, tối đa ${vnd(pr.max)})</span>
              <button style="color:var(--accent-sale);font-weight:700;font-size:12.5px" id="pr">Gỡ bỏ</button>
            </div>
            ${pres.ok ? "" : `<div style="color:var(--accent-sale);font-size:12px;margin-top:6px">${pres.why}</div>`}
          ` : `
            <div class="promo-input-row">
              <input id="pc" placeholder="Nhập mã voucher" autocomplete="off">
              <button id="pa">Áp dụng</button>
            </div>
          `}
          <button id="pl" style="margin-top:8px;font-size:12.5px;color:var(--brand-primary);font-weight:600">Xem danh sách mã voucher có sẵn</button>
        </div>

        <!-- Tóm tắt chi phí -->
        <div class="summary-row">
          <span>Tạm tính</span>
          <span>${vnd(sub)}</span>
        </div>
        ${disc ? `
          <div class="summary-row discount">
            <span>Voucher giảm giá (${pr.code})</span>
            <span>-${vnd(disc)}</span>
          </div>
        ` : ""}
        <div class="total-row">
          <span>Tổng thanh toán</span>
          <span class="total-amount">${vnd(t)}</span>
        </div>

        <div class="cart-store">
          <span>Cửa hàng giao: <b>${storeOf(storeId) ? storeOf(storeId).name : "Chưa chọn"}</b></span>
          <button type="button" id="ct-store">${storeOf(storeId) ? "Thay đổi" : "Chọn cửa hàng"}</button>
        </div>

        <button class="btn-checkout" id="ck">Xác Nhận Đặt Hàng Ngay</button>
      </aside>
    </div>
  ` : `
    <div class="cart-panel cart-message">
      <div style="color:var(--text-dim);margin-bottom:12px;display:flex;justify-content:center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
      </div>
      <h4 style="font-size:16px;font-weight:700;margin-bottom:4px">Giỏ hàng đang trống</h4>
      <p style="font-size:13.5px;color:var(--text-muted)">Hãy lựa chọn linh kiện để xây dựng bộ PC mơ ước của bạn.</p>
    </div>
  `);
  bindCardForm();
  $("#ct-home").onclick = showShop;
  $("#dx").onclick = () => goCatalog();

  page.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
    cart[b.dataset.m]--;
    if (cart[b.dataset.m] <= 0) delete cart[b.dataset.m];
    save(); badge(); renderCart();
  });
  page.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
    cart[b.dataset.p]++;
    save(); badge(); renderCart();
  });
  page.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
    delete cart[b.dataset.r];
    save(); badge(); renderCart();
  });

  const pa = $("#pa");
  if (pa) {
    pa.onclick = () => applyPromo($("#pc").value);
    $("#pc").onkeydown = e => { if (e.key == "Enter") { e.preventDefault(); applyPromo($("#pc").value); } };
  }
  const prm = $("#pr");
  if (prm) prm.onclick = () => { setPromo(""); renderCart(); };
  const pl = $("#pl");
  if (pl) pl.onclick = promoList;

  const gt = $("#gt");
  if (gt) gt.onclick = () => track(code);

  document.querySelectorAll('input[name="pay"]').forEach(r => r.onchange = () => {
    payMethod = r.value;
    try { localStorage.setItem("v0pay", payMethod); } catch(e) {}
    document.querySelectorAll(".pay-opt").forEach(l => l.classList.toggle("on", l.querySelector("input").checked));
    const pn = $("#pn"); if (pn) { pn.innerHTML = payNoteHTML(payMethod); pn.classList.toggle("warn", payMethod == "card"); }
    bindCardForm();
  });

  const cs = $("#ct-store");
  if (cs) cs.onclick = pickStore;

  const ck = $("#ck");
  if (ck) {
    ck.onclick = () => {
      const u = AU.cur();
      if (!u) { needLogin(); return; }

if (payMethod == "card" && !validateCardForm()) {
  return;
}
      const nmEl = $("#nm"), phEl = $("#ph"), adEl = $("#ad2");
      if (!nmEl || !phEl || !adEl || !nmEl.value.trim() || !phEl.value.trim() || !adEl.value.trim()) {
        toast("Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.");
        return;
      }

      const shopSel = storeOf(storeId);
      if (!shopSel) {
        pickStore();
        return;
      }

      const info = { name: nmEl.value.trim(), phone: phEl.value.trim(), addr: adEl.value.trim() };

      const place = () => {
        const od = api.create({
          uid: u.id,
          name: info.name,
          phone: info.phone,
          addr: info.addr,
          store: shopSel.id,
          pay: payMethod,
          total: t,
          sub: sub,
          promo: disc ? { code: pr.code, disc: disc } : null,
          items: ids.map(k => { const p = P.find(x => x.id == k); return { n: p.n, q: cart[k], p: p.p }; })
        });

        let cardTxt = "";
        if (payMethod == "card") {
          const sv = SC.list(u.id).find(c => c.id == cardChoice);
          if (sv) cardTxt = ` (${sv.brand} •••• ${sv.last4})`;
          else {
            const num = ($("#cardNumber") || {}).value || cardDraft.number;
            if (num) {
              cardTxt = ` (${cardBrand(num)} •••• ${num.slice(-4)})`;
              if ($("#cardSave") && $("#cardSave").checked) {
                const c = { id: "c" + Date.now(), brand: cardBrand(num), last4: num.slice(-4), name: cardDraft.name || ($("#cardName") || {}).value || "", exp: cardDraft.expiry || ($("#cardExpiry") || {}).value || "", token: "tok_mock_" + Date.now() };
                SC.add(u.id, c); cardChoice = c.id;
              }
            }
          }
        }
        cart = {};
        save();
        badge();
        setPromo(""); draft = {};
        renderCart(`Mã đơn: ${od.id}. Cửa hàng giao: ${shopSel.name}. Thanh toán: ${payOf(od.pay).name}${cardTxt}. Nhân viên sẽ liên hệ xác nhận trong vòng 15 phút.`, od.id);
      };

      // Địa chỉ khác với địa chỉ mặc định trong tài khoản -> hỏi có muốn lưu không
      if (normAddr(info.addr) !== normAddr(u.addr)) {
        askSaveAddr(info.addr, u.addr || "", yes => {
          if (yes) {
            const us = AU.users(), me = us.find(x => x.id == u.id);
            if (me) { me.addr = info.addr; AU.saveU(us); toast("Đã cập nhật địa chỉ mặc định trong tài khoản"); }
          }
          place();
        });
      } else {
        place();
      }
    };
  }
}

/* ==========================================================================
   9. KHỞI CHẠY ỨNG DỤNG (INITIALIZATION)
   ========================================================================== */
/* Mở trang giỏ hàng; toCheckout = true thì cuộn thẳng tới phần thanh toán */
function openCart(toCheckout = false) {
  hideMini();
  $("#ov").classList.remove("on");
  setView("cartpage");
  setURL("#gio-hang");
  document.title = "Giỏ hàng – Pegasus Company";
  renderCart();
  const box = $("#cart-info");
  if (!toCheckout || !box) { window.scrollTo({ top: 0, behavior: "instant" }); return; }
  box.scrollIntoView({ behavior: "instant" });
  const empty = ["nm", "ph", "ad2"].map(i => $("#" + i)).find(e => !e.value.trim());
  if (empty) empty.focus({ preventScroll: true });
}

/* Bảng xem nhanh giỏ hàng */
function renderMini() {
  const ids = Object.keys(cart).filter(k => cart[k] > 0 && P.some(p => p.id == k));
  const count = ids.reduce((s, k) => s + cart[k], 0);
  const sub = ids.reduce((s, k) => s + P.find(p => p.id == k).p * cart[k], 0);
  const mc = $("#mc");

  mc.innerHTML = ids.length ? `
    <div class="mini-title">Sản phẩm đã thêm (${count})</div>
    <ul class="mini-list">
      ${ids.map(k => {
        const p = P.find(x => x.id == k);
        return `
          <li>
            <img src="${IMG[p.i]}" alt="" onerror="this.onerror=null;this.src='https://api.iconify.design/lucide:cpu.svg?color=%233b82f6'">
            <div>
              <b>${p.n}</b>
              <small>Số lượng: ${cart[k]}</small>
            </div>
            <span class="item-price">${vnd(p.p * cart[k])}</span>
          </li>`;
      }).join("")}
    </ul>
    <div class="summary-row"><span>Tạm tính</span><b>${vnd(sub)}</b></div>
    <div class="mini-actions">
      <button class="btn-secondary" id="mc-view">Xem chi tiết giỏ hàng</button>
      <button class="btn-primary" id="mc-pay">Thanh toán</button>
    </div>
  ` : `<p class="mini-empty">Giỏ hàng đang trống</p>`;

  if (ids.length) {
    $("#mc-view").onclick = () => openCart();
    $("#mc-pay").onclick = () => openCart(true);
  }
}

let miniTimer;
function showMini() {
  clearTimeout(miniTimer);
  if (!$("#cartpage").hidden) return; // đang ở trang giỏ hàng thì không cần xem nhanh
  if ($("#mc").hidden) { renderMini(); $("#mc").hidden = false; }
}
function hideMini() {
  clearTimeout(miniTimer);
  $("#mc").hidden = true;
}

const cartWrap = $("#cw");
// Chỉ chuột mới có thao tác rê; trên màn hình cảm ứng, chạm vào nút sẽ mở giỏ đầy đủ
cartWrap.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") showMini(); });
cartWrap.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") miniTimer = setTimeout(hideMini, 200); });
// Người dùng bàn phím: Tab tới nút giỏ hàng cũng hiện bảng, Esc để đóng
cartWrap.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) showMini(); });
cartWrap.addEventListener("focusout", e => { if (!cartWrap.contains(e.relatedTarget) && !cartWrap.matches(":hover")) hideMini(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") hideMini(); });

$("#cb").onclick = () => openCart();

/* ---------- Ô tìm kiếm: gợi ý khi gõ, Enter mở trang kết quả ---------- */
const qEl = $("#q"), sgEl = $("#sg");
let sgIdx = -1; // gợi ý đang chọn bằng phím mũi tên

function hideSuggest() {
  const box = $("#sg"), input = $("#q");
  box.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
}

function renderSuggest() {
  const k = qEl.value.trim().toLowerCase();
  if (!k) { hideSuggest(); return; }
  const found = searchProducts(k);
  sgIdx = -1;

  sgEl.innerHTML = found.length ? `
    <div id="sg-list" role="listbox" aria-label="Gợi ý sản phẩm">
      ${found.slice(0, 6).map((p, i) => `
        <button type="button" class="sg-item" id="sg-${i}" role="option" aria-selected="false" tabindex="-1" data-id="${p.id}">
          <img src="${IMG[p.i]}" alt="" onerror="this.onerror=null;this.src='https://api.iconify.design/lucide:cpu.svg?color=%233b82f6'">
          <span class="sg-text"><b>${p.n}</b><small>${p.cat} · ${p.b}</small></span>
          <span class="item-price">${vnd(p.p)}</span>
        </button>`).join("")}
    </div>
    <button type="button" class="sg-all" tabindex="-1">Nhấn Enter để xem tất cả ${found.length} kết quả</button>
  ` : `<p class="mini-empty">Không tìm thấy sản phẩm phù hợp</p>`;

  sgEl.hidden = false;
  qEl.setAttribute("aria-expanded", "true");
  qEl.removeAttribute("aria-activedescendant");
  sgEl.querySelectorAll(".sg-item").forEach(b => b.onclick = () => pickSuggest(+b.dataset.id));
  const all = sgEl.querySelector(".sg-all");
  if (all) all.onclick = applySearch;
}

function pickSuggest(id) {
  qEl.blur();
  showProduct(id);
}

/* Nhấn Enter: mở trang kết quả tìm kiếm */
function applySearch() {
  const q = qEl.value.trim();
  if (!q) return;
  qEl.blur();
  showListing({ q });
}

qEl.oninput = renderSuggest;
qEl.onfocus = renderSuggest;
qEl.onkeydown = e => {
  if (e.isComposing) return; // đang gõ dấu tiếng Việt
  const items = sgEl.hidden ? [] : [...sgEl.querySelectorAll(".sg-item")];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (sgEl.hidden) { renderSuggest(); return; }
    if (!items.length) return;
    const n = items.length + 1, step = e.key === "ArrowDown" ? 1 : -1;
    sgIdx = (sgIdx + 1 + step + n) % n - 1;
    items.forEach((b, i) => b.setAttribute("aria-selected", i === sgIdx));
    if (sgIdx < 0) qEl.removeAttribute("aria-activedescendant");
    else { qEl.setAttribute("aria-activedescendant", "sg-" + sgIdx); items[sgIdx].scrollIntoView({ block: "nearest" }); }
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (items[sgIdx]) pickSuggest(+items[sgIdx].dataset.id);
    else applySearch();
  } else if (e.key === "Escape" && !sgEl.hidden) {
    e.preventDefault();
    hideSuggest();
  }
};
sgEl.addEventListener("mousedown", e => e.preventDefault()); // bấm vào gợi ý không làm mất focus ô tìm kiếm
qEl.addEventListener("blur", hideSuggest);


// Render các thành phần giao diện ban đầu
chips();
list();
badge();
hdr();
route();
