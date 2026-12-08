// Lab 5 — Part A: shopping cart stored in localStorage (survives reloads and page changes).

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.product_id === product.product_id);
  if (existing) {
    existing.quantity += 1;
  } else {
    // Keep only what the cart needs (not the whole database row).
    cart.push({
      product_id: product.product_id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  saveCart(getCart().filter(item => item.product_id !== productId));
}

function updateQuantity(productId, quantity) {
  quantity = parseInt(quantity, 10);
  if (!quantity || quantity <= 0) return removeFromCart(productId);
  const cart = getCart().map(item =>
    item.product_id === productId ? { ...item, quantity } : item
  );
  saveCart(cart);
}

function cartSubtotal(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Small badge in the navbar: "Cart (3)"
function updateCartCount() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = count;
}

document.addEventListener("DOMContentLoaded", updateCartCount);
