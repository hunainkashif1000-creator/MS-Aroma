const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

export async function sendOrderNotification(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  const to = process.env.ORDER_NOTIFICATION_EMAIL || "saqibtasneem395@gmail.com";
  if (!apiKey || !from) {
    console.warn("Order saved, but email notification is not configured. Set RESEND_API_KEY and ORDER_EMAIL_FROM.");
    return false;
  }

  const money = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });
  const lines = order.items.map((item) => `${item.name} × ${item.quantity} — ${money.format(item.price * item.quantity)}`);
  const htmlItems = order.items.map((item) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e5e3dc">${escapeHtml(item.name)} × ${item.quantity}</td><td style="padding:10px 0;border-bottom:1px solid #e5e3dc;text-align:right">${escapeHtml(money.format(item.price * item.quantity))}</td></tr>`).join("");
  const html = `<div style="font-family:Arial,sans-serif;color:#24251f;max-width:620px;margin:auto"><p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#777b5a">M.S. Aroma · New order</p><h1 style="font-family:Georgia,serif;font-weight:400">Order #${escapeHtml(order.orderId.slice(-6))}</h1><p>A new cash-on-delivery order has been placed.</p><h2 style="font-size:15px;margin-top:28px">Customer</h2><p>${escapeHtml(order.customer.name)}<br>${escapeHtml(order.customer.phone)}<br>${escapeHtml(order.customer.email || "No email provided")}<br>${escapeHtml(order.customer.address)}</p><h2 style="font-size:15px;margin-top:28px">Items</h2><table style="width:100%;border-collapse:collapse">${htmlItems}<tr><td style="padding-top:14px;font-weight:bold">Total · cash on delivery</td><td style="padding-top:14px;text-align:right;font-weight:bold">${escapeHtml(money.format(order.total))}</td></tr></table></div>`;
  const text = [`New M.S. Aroma order #${order.orderId.slice(-6)}`, "", `Customer: ${order.customer.name}`, `Phone: ${order.customer.phone}`, `Email: ${order.customer.email || "Not provided"}`, `Address: ${order.customer.address}`, "", "Items:", ...lines, "", `Total (cash on delivery): ${money.format(order.total)}`].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `new-order/${order.orderId}` },
    body: JSON.stringify({ from, to: [to], subject: `New M.S. Aroma order #${order.orderId.slice(-6)}`, html, text }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("Resend order notification failed:", response.status, detail.slice(0, 500));
    return false;
  }
  return true;
}
