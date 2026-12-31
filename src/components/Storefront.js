"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const StoreContext = createContext(null);
const formatMoney = (value, currency) => new Intl.NumberFormat("en-PK", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export function StorefrontProvider({ children, initialBagName = "bag" }) {
  const [cart, setCart] = useState({});
  const [cartLoaded, setCartLoaded] = useState(false);
  const [products, setProducts] = useState([]);
  const [currency, setCurrency] = useState("PKR");
  const [bagName, setBagName] = useState(initialBagName);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("ms-aroma-bag") || "{}")); } catch { setCart({}); }
    setCartLoaded(true);
    fetch("/api/products").then((r) => r.json()).then((data) => { setProducts(data.products || []); setCurrency(data.currency || "PKR"); setBagName(data.bagName || "bag"); }).catch(() => {});
  }, []);
  useEffect(() => {
    const updateBagName = (event) => { if (typeof event.detail?.bagName === "string") setBagName(event.detail.bagName || "bag"); };
    window.addEventListener("site-settings-updated", updateBagName);
    return () => window.removeEventListener("site-settings-updated", updateBagName);
  }, []);
  useEffect(() => { if (cartLoaded) try { localStorage.setItem("ms-aroma-bag", JSON.stringify(cart)); } catch {} }, [cart, cartLoaded]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", closeOnEscape); document.body.style.overflow = ""; };
  }, [open]);

  const add = useCallback((product, quantity = 1) => {
    setProducts((current) => current.some((item) => String(item._id) === String(product._id)) ? current : [...current, product]);
    setCart((current) => ({ ...current, [product._id]: Math.min(product.stock || 20, (current[product._id] || 0) + quantity) }));
    setMessage(`${product.name} added to your ${bagName}.`);
  }, [bagName]);
  const change = useCallback((id, amount) => setCart((current) => {
    const product = products.find((item) => String(item._id) === String(id));
    const next = Math.min(product?.stock || 20, Math.max(0, (current[id] || 0) + amount));
    return { ...current, [id]: next };
  }), [products]);
  const remove = useCallback((id) => setCart((current) => ({ ...current, [id]: 0 })), []);
  const items = useMemo(() => products.filter((p) => cart[p._id] > 0).map((p) => ({ ...p, quantity: cart[p._id] })), [products, cart]);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);

  async function checkout(event) {
    event.preventDefault(); if (!items.length) return;
    setSending(true); setMessage("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, items: items.map((item) => ({ id: item._id, quantity: item.quantity })) }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error || "Your order could not be submitted."); return; }
      setCart({}); setForm({ name: "", phone: "", email: "", address: "" }); setMessage(`Order #${result.orderId.slice(-6)} received. Thank you.`);
      fetch("/api/products").then((r) => r.json()).then((refreshed) => setProducts(refreshed.products || [])).catch(() => {});
    } catch { setMessage("Your order could not be submitted. Please try again."); }
    finally { setSending(false); }
  }

  return <StoreContext.Provider value={{ add, change, remove, items, count, total, currency, bagName, cartLoaded, openCart: () => { setMessage(""); setOpen(true); }, closeCart: () => setOpen(false), showCart: open }}>
    {children}
    {open && <div className="drawer-backdrop fixed inset-0 z-[100] bg-[#171812]/45 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <aside role="dialog" aria-modal="true" aria-labelledby="bag-title" className="drawer-panel absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-white/70 bg-[#f8f7f2]/95 px-5 pb-5 pt-5 shadow-2xl backdrop-blur-2xl sm:px-7">
        <div className="flex items-start justify-between border-b border-[#e5e3dc] pb-5"><div><p className="eyebrow">A considered selection</p><h2 id="bag-title" className="editorial-serif mt-1 text-3xl">Your {bagName} <span className="ml-1 text-base text-[#929187]">({count})</span></h2></div><button onClick={() => setOpen(false)} aria-label={`Close shopping ${bagName}`} className="grid h-10 w-10 place-items-center rounded-full border border-[#dedcd4] text-xl transition hover:bg-white">×</button></div>
        <div className="horizontal-scroll flex-1 overflow-y-auto">
          {!items.length ? <div className="py-14 text-center"><p className="editorial-serif text-2xl">{`Your ${bagName} is waiting.`}</p><p className="mt-2 text-sm text-[#77786e]">Find a scent to make it yours.</p><Link href="/shop" onClick={() => setOpen(false)} className="editorial-button editorial-button-outline mt-6">Explore the collection</Link></div> : <div className="divide-y divide-[#e5e3dc]">{items.map((item) => <article key={item._id} className="flex gap-4 py-5"><Link href={`/product/${item._id}`} onClick={() => setOpen(false)} className="h-24 w-20 shrink-0 overflow-hidden bg-[#eeece5]"><img src={item.image || "/images/fragrance-launch-banner.jpeg"} alt={item.name} className="h-full w-full object-cover" /></Link><div className="min-w-0 flex-1"><div className="flex justify-between gap-3"><div><p className="eyebrow text-[9px]">{item.category || "Fragrance"}</p><Link href={`/product/${item._id}`} onClick={() => setOpen(false)} className="editorial-serif mt-1 block text-xl">{item.name}</Link></div><span className="text-sm">{formatMoney(item.price * item.quantity, currency)}</span></div><div className="mt-3 flex items-center justify-between"><div className="flex items-center border border-[#dedcd4] bg-white/55"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => change(item._id, -1)} className="px-3 py-1.5">−</button><span className="min-w-7 text-center text-xs">{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} disabled={item.quantity >= item.stock} onClick={() => change(item._id, 1)} className="px-3 py-1.5 disabled:opacity-40">+</button></div><button onClick={() => remove(item._id)} className="text-[10px] uppercase tracking-wider text-[#77786e] underline underline-offset-4">Remove</button></div></div></article>)}</div>}
        </div>
        {items.length > 0 && <div className="border-t border-[#dedcd4] pt-4"><p className="mb-1 flex justify-between text-sm"><span>Subtotal</span><span>{formatMoney(total, currency)}</span></p><p className="mb-4 text-[11px] text-[#77786e]">Complimentary delivery on orders over PKR 5,000 · Cash on delivery</p><form onSubmit={checkout} className="space-y-2.5">{[["name", "Full name", "text"], ["phone", "Phone number", "tel"], ["email", "Email (optional)", "email"]].map(([key, label, type]) => <input key={key} type={type} placeholder={label} required={key !== "email"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="admin-input !py-2.5" />)}<textarea placeholder="Delivery address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="admin-input min-h-16 !py-2.5" />{message && <p role="status" className="text-xs text-[#535741]">{message}</p>}<button disabled={sending} className="editorial-button w-full disabled:opacity-50">{sending ? "Placing your order…" : "Place order · Cash on delivery"}<span aria-hidden="true">↗</span></button></form></div>}
        {!items.length && message && <p role="status" className="border-t border-[#e5e3dc] pt-4 text-sm text-[#535741]">{message}</p>}
      </aside>
    </div>}
  </StoreContext.Provider>;
}

export function useStorefront() { const value = useContext(StoreContext); if (!value) throw new Error("useStorefront must be used within StorefrontProvider"); return value; }
export { formatMoney };
