// Lab 6 — checkout: validate shipping info, create order + order_item rows, go to confirmation.

function renderCheckoutSummary() {
  const cart = getCart();
  if (cart.length === 0) {
    window.location.href = "cart.html"; // nothing to check out
    return;
  }
  document.getElementById("checkout-items").innerHTML = cart
    .map(item => `<p><span>${escapeHTML(item.name)} × ${item.quantity}</span><span>${formatAED(item.price * item.quantity)}</span></p>`)
    .join("");
  document.getElementById("checkout-total").textContent = formatAED(cartSubtotal(cart));
}

// Step 1 — collect and validate shipping information
document.getElementById("checkout-form").addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const address = document.getElementById("address").value.trim();
  const phone = document.getElementById("phone").value.trim();
  if (!name || !address) {
    alert("Name and address are required.");
    return;
  }
  // Count digits only, so "+971 50 123 4567" (with spaces) is accepted.
  if (!/^\+?[0-9]{7,15}$/.test(phone.replace(/\s/g, ""))) {
    alert("Enter a valid phone number.");
    return;
  }
  const btn = document.getElementById("place-order-btn");
  btn.disabled = true;
  btn.textContent = "Placing order…";
  const ok = await placeOrder(name, address, phone);
  if (!ok) { btn.disabled = false; btn.textContent = "Place Order"; }
});

// Step 2 — create the Order and Order_Item rows
async function placeOrder(name, address, phone) {
  const { data: { user } } = await supabaseC.auth.getUser();
  if (!user) { window.location.href = "login.html?redirect=checkout.html"; return false; }

  const cart = getCart();
  if (cart.length === 0) { alert("Your cart is empty."); return false; }
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // (A real payment gateway such as Stripe would confirm the charge HERE, before the insert.)
  const { data: order, error } = await supabaseC
    .from("order")
    .insert([{
      customer_id: user.id,
      total: subtotal,
      status: "Paid",
      shipping_name: name,
      shipping_address: address,
      shipping_phone: phone
    }])
    .select()
    .single();
  if (error) { alert("Could not place order: " + error.message); return false; }

  const items = cart.map(item => ({
    order_id: order.order_id,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.price,
  }));
  const { error: itemsError } = await supabaseC.from("order_item").insert(items);
  if (itemsError) { alert("Order created but items failed: " + itemsError.message); return false; }

  // Clear the cart only after BOTH inserts succeeded.
  localStorage.removeItem("cart");
  window.location.href = `order-confirmation.html?id=${order.order_id}`;
  return true;
}

// Only logged-in customers may check out (Lab 5, Step 7).
requireLogin().then(user => { if (user) renderCheckoutSummary(); });
