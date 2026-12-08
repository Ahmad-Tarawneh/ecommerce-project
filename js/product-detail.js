// Product detail page (Lab 4) + Add to Cart (Lab 5). Uses the shared client from supabase-client.js.
const productId = new URLSearchParams(window.location.search).get("id");

async function loadProduct() {
  const { data: product } = await supabaseC
    .from("product")
    .select("*, category(category_name)")
    .eq("product_id", productId)
    .single();

  const box = document.getElementById("detail");
  if (!product) {
    box.innerHTML = "<p>Product not found.</p>";
    return;
  }
  box.innerHTML = `
    <p class="category">${escapeHTML(product.category ? product.category.category_name : "")}</p>
    <h2>${escapeHTML(product.name)}</h2>
    <p>${escapeHTML(product.description || "")}</p>
    <p class="price">${formatAED(product.price)}</p>
    <p>${product.stock > 0 ? product.stock + " in stock" : "Out of stock"}</p>
    <button id="detail-add" ${product.stock === 0 ? "disabled" : ""}>Add to Cart</button>`;

  document.getElementById("detail-add").addEventListener("click", e => {
    addToCart(product);
    e.target.textContent = "Added ✓";
  });
}
loadProduct();
