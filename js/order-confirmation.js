// Lab 6 — Step 4: confirmation page listing the items and total.
// RLS means this only returns data if the logged-in customer owns the order.
const orderId = new URLSearchParams(window.location.search).get("id");

async function loadConfirmation() {
  await requireLogin();
  document.getElementById("order-number").textContent = "#" + orderId;

  const { data: order } = await supabaseC
    .from("order")
    .select("*")
    .eq("order_id", orderId)
    .single();

  const { data: items, error } = await supabaseC
    .from("order_item")
    .select("*, product(name)")
    .eq("order_id", orderId);

  if (!order || error) {
    document.getElementById("items").innerHTML = "<p>Order not found (or it belongs to another customer).</p>";
    return;
  }
  document.getElementById("order-status").textContent = order.status;
  document.getElementById("order-date").textContent = new Date(order.order_date).toLocaleString();
  document.getElementById("items").innerHTML = items
    .map(i => `<p><span>${escapeHTML(i.product.name)} × ${i.quantity}</span><span>${formatAED(i.price * i.quantity)}</span></p>`)
    .join("");
  document.getElementById("order-total").textContent = formatAED(order.total);
}
loadConfirmation();
