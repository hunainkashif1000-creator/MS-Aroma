"use client";
import { useEffect, useState } from "react";

const money = (value, currency) => new Intl.NumberFormat("en-PK", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function Shop({ initialSiteName = "M.S. Aroma" }) {
  const [products, setProducts] = useState([]); const [currency, setCurrency] = useState("PKR"); const [siteName, setSiteName] = useState(initialSiteName);
  const [cart, setCart] = useState({}); const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [message, setMessage] = useState(""); const [loading, setLoading] = useState(true); const [sending, setSending] = useState(false);
  useEffect(() => { fetch("/api/products").then((r) => r.json()).then((data) => { setProducts(data.products || []); setCurrency(data.currency || "PKR"); setSiteName(data.siteName || initialSiteName); }).catch(() => setMessage("The collection could not be loaded. Please try again.")).finally(() => setLoading(false)); }, [initialSiteName]);
  const cartItems = products.filter((p) => cart[p._id]).map((p) => ({ ...p, quantity: cart[p._id] }));
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  async function checkout(event) {
    event.preventDefault(); setSending(true); setMessage("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, items: cartItems.map((item) => ({ id: item._id, quantity: item.quantity })) }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error || "Your order could not be submitted."); return; }
      setCart({}); setForm({ name: "", email: "", phone: "", address: "" }); setMessage(`Thank you. Your order #${result.orderId.slice(-6)} has been received.`);
      const refreshed = await fetch("/api/products").then((r) => r.json()); setProducts(refreshed.products || []);
    } catch { setMessage("Your order could not be submitted. Please try again."); }
    finally { setSending(false); }
  }
  return <div className="mx-auto max-w-[1320px] px-5 pb-20 pt-12 md:px-10 md:pt-16">
    <div className="mb-10 border-b border-[#e5e3dc] pb-8 md:mb-14 md:flex md:items-end md:justify-between"><div><p className="eyebrow">{siteName} · The fragrance wardrobe</p><h1 className="editorial-serif mt-3 text-5xl md:text-6xl">The collection</h1><p className="mt-4 max-w-lg text-sm leading-6 text-[#77786e]">Considered scents for every version of you. Find the one that feels like yours.</p></div><p className="mt-6 text-[10px] uppercase tracking-[.16em] text-[#929187] md:mt-0">Complimentary delivery over PKR 5,000</p></div>
    {message && <p role="status" className="glass-panel mb-6 px-4 py-3 text-sm text-[#535741]">{message}</p>}
    {loading ? <div className="py-24 text-center text-sm text-[#77786e]">Opening the collection…</div> : <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_350px]">
      <section className="grid content-start gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3" aria-label="Fragrance products">
        {products.map((p, index) => <article key={p._id} className="glass-panel group overflow-hidden p-2"><div className="relative aspect-[4/4.8] overflow-hidden bg-[#eceae3]"><img src={p.image || "/images/fragrance-launch-banner.jpeg"} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]" />{index === 0 && <span className="absolute left-3 top-3 bg-[#f7f6f2]/90 px-3 py-2 text-[9px] uppercase tracking-[.15em] backdrop-blur-sm">A house favourite</span>}</div>{p.images?.length > 0 && <div className="mt-2 flex gap-2">{p.images.map((image) => <img key={image} src={image} alt={`${p.name} detail`} className="h-12 w-12 object-cover" />)}</div>}<div className="flex items-start justify-between gap-3 border-b border-[#e5e3dc] px-2 py-4"><div><p className="eyebrow text-[9px]">{p.category}</p><h2 className="editorial-serif mt-1 text-2xl">{p.name}</h2><p className="mt-2 line-clamp-2 text-xs leading-5 text-[#77786e]">{p.description}</p></div><p className="whitespace-nowrap pt-1 text-xs">{money(p.price, currency)}</p></div><button disabled={cart[p._id] >= p.stock} onClick={() => setCart({ ...cart, [p._id]: Math.min(p.stock, (cart[p._id] || 0) + 1) })} className="mx-2 mb-2 mt-3 flex w-[calc(100%-1rem)] items-center justify-between border border-[#d8d6ce] bg-white/30 px-4 py-3 text-[10px] uppercase tracking-[.15em] backdrop-blur-sm transition hover:border-[#535741] hover:bg-white/60 disabled:cursor-not-allowed disabled:opacity-50"><span>{cart[p._id] ? `In your bag · ${cart[p._id]}` : "Add to bag"}</span><span>＋</span></button></article>)}
        {!products.length && <div className="border border-dashed border-[#d8d6ce] px-8 py-16 text-center sm:col-span-2 xl:col-span-3"><p className="editorial-serif text-3xl">A new edit is on its way.</p><p className="mt-3 text-sm text-[#77786e]">Please check back soon for the collection.</p></div>}
      </section>
      <aside className="glass-panel h-fit p-5 md:p-6 lg:sticky lg:top-28"><p className="eyebrow">Your selection</p><h2 className="editorial-serif mt-2 text-3xl">The bag <span className="ml-1 text-base text-[#929187]">({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</span></h2>
        {!cartItems.length ? <div className="my-7 border-y border-[#e1dfd7] py-7 text-sm text-[#77786e]">Your bag is waiting for something lovely.</div> : <><div className="my-5 divide-y divide-[#dedcd4]">{cartItems.map((item) => <div key={item._id} className="flex justify-between gap-4 py-4 text-sm"><span>{item.name}<span className="ml-2 text-[#929187]">× {item.quantity}</span></span><div className="flex items-center gap-3"><span>{money(item.price * item.quantity, currency)}</span><button aria-label={`Remove ${item.name}`} onClick={() => setCart({ ...cart, [item._id]: 0 })} className="text-lg text-[#929187] hover:text-[#24251f]">×</button></div></div>)}</div><p className="flex justify-between border-t border-[#dedcd4] py-4 text-sm"><span>Subtotal</span><span>{money(total, currency)}</span></p>
          <form onSubmit={checkout} className="space-y-3"><p className="mb-3 text-[10px] uppercase tracking-[.14em] text-[#77786e]">Cash on delivery</p>{[["name", "Full name", "text"], ["phone", "Phone number", "tel"], ["email", "Email (optional)", "email"]].map(([key, label, type]) => <input key={key} type={type} placeholder={label} required={key !== "email"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="admin-input" />)}<textarea placeholder="Delivery address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="admin-input min-h-20" /><button disabled={sending} className="editorial-button w-full disabled:opacity-50">{sending ? "Placing order…" : "Place your order"}<span>↗</span></button></form></>}
      </aside>
    </div>}
  </div>;
}
