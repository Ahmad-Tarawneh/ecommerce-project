// Products page: loads the catalogue from Supabase (Lab 4), search / category / sort (Lab 2),
// and "Add to Cart" buttons wired to the localStorage cart (Lab 5).

let allProducts = [];
const state = { search: "", category: "All", sort: "default" };

function stockInfo(stock) {
  if (stock === 0) return { label: "Out of Stock", cls: "out-of-stock" };
  if (stock <= 5) return { label: "Low Stock", cls: "low-stock" };
  return { label: "In Stock", cls: "in-stock" };
}

function productCard(prod) {
  const s = stockInfo(prod.stock);
  return `
    <div class="product">
      <p class="category">${escapeHTML(prod.category)}</p>
      <h3>${escapeHTML(prod.name)}</h3>
      <p class="price">${formatAED(prod.price)}</p>
      <p class="stock ${s.cls}">${s.label}</p>
      <button class="add-to-cart" data-id="${prod.product_id}" ${prod.stock === 0 ? "disabled" : ""}>Add to Cart</button>
      <a class="details-link" href="product-detail.html?id=${prod.product_id}">View details</a>
    </div>`;
}

function renderProducts(list, containerId = "product-list") {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = '<p class="no-results">No products match your search.</p>';
    return;
  }
  container.innerHTML = list.map(productCard).join("");
}

// One click handler for every "Add to Cart" button (safer than inline onclick with JSON).
document.addEventListener("click", e => {
  const btn = e.target.closest(".add-to-cart");
  if (!btn) return;
  const prod = allProducts.find(p => p.product_id === Number(btn.dataset.id));
  if (!prod) return;
  addToCart(prod);
  btn.textContent = "Added ✓";
  setTimeout(() => (btn.textContent = "Add to Cart"), 900);
});

function applyAll() {
  let result = allProducts.filter(p =>
    p.name.toLowerCase().includes(state.search) &&
    (state.category === "All" || p.category === state.category)
  );
  if (state.sort === "low-high") result.sort((a, b) => a.price - b.price);
  if (state.sort === "high-low") result.sort((a, b) => b.price - a.price);
  renderProducts(result);
}

async function loadProducts() {
  const { data, error } = await supabaseC
    .from("product")
    .select("*, category(category_name)")
    .order("name");

  if (error) {
    const box = document.getElementById("product-list") || document.getElementById("featured-products");
    if (box) box.innerHTML = `<p>Could not load products: ${escapeHTML(error.message)}</p>`;
    return [];
  }
  // Flatten category(category_name) into a simple string and make price a number.
  allProducts = data.map(p => ({
    ...p,
    price: Number(p.price),
    category: p.category ? p.category.category_name : ""
  }));
  return allProducts;
}

async function initProductsPage() {
  await loadProducts();

  // Build the category buttons from the categories that really exist in the database.
  const categories = ["All", ...new Set(allProducts.map(p => p.category).filter(Boolean))];
  document.getElementById("category-buttons").innerHTML = categories
    .map(c => `<button class="category-btn${c === "All" ? " active" : ""}" data-category="${escapeHTML(c)}">${escapeHTML(c)}</button>`)
    .join("");
  applyAll();

  document.getElementById("search-box").addEventListener("input", e => {
    state.search = e.target.value.trim().toLowerCase();
    applyAll();
  });

  document.querySelectorAll(".category-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".category-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.category = btn.dataset.category;
      applyAll();
    });
  });

  document.getElementById("sort-select").addEventListener("change", e => {
    state.sort = e.target.value;
    applyAll();
  });
}

async function initHomePage() {
  await loadProducts();
  const featured = allProducts.filter(p => p.stock > 0).slice(0, 6);
  renderProducts(featured, "featured-products");
}

if (document.getElementById("product-list")) initProductsPage();
if (document.getElementById("featured-products")) initHomePage();
