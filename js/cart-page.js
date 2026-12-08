// Lab 5 — Step 3: render the cart, line totals, subtotal and the empty-cart message.

function renderCart() {
  const cart = getCart();
  const container = document.getElementById("cart-items");
  const summary = document.getElementById("cart-summary");

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">Your cart is empty. <a href="products.html">Browse products</a></p>';
    document.getElementById("subtotal").textContent = "0.00";
    summary.style.display = "none";
    return;
  }

  summary.style.display = "";
  let subtotal = 0;
  container.innerHTML = cart.map(item => {
    const lineTotal = item.price * item.quantity;
    subtotal += lineTotal;
    return `
      <div class="cart-row">
        <span class="cart-name">${escapeHTML(item.name)}</span>
        <span class="cart-price">${formatAED(item.price)}</span>
        <input type="number" min="1" max="99" value="${item.quantity}"
               onchange="updateQuantity(${item.product_id}, this.value); renderCart();">
        <span class="cart-line-total">${formatAED(lineTotal)}</span>
        <button onclick="removeFromCart(${item.product_id}); renderCart();">Remove</button>
      </div>`;
  }).join("");
  document.getElementById("subtotal").textContent =
    subtotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

renderCart();
