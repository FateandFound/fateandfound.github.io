"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type OrderItem = { id: string; product_name: string; quantity: number; line_total: number };
type CustomerOrder = {
  id: string; order_number: string; order_status: string; payment_status: string;
  total: number; currency: string; created_at: string;
  fulfilment_method?: "pickup" | "shipping"; order_items?: OrderItem[];
};
type SavedProduct = {
  id: string; name: string; category: string; price: number; sale_price?: number | null;
  size: string; brand: string; images: string[]; stock_status: string;
};
type AccountTab = "overview" | "orders" | "saved" | "details";
const tabs: { id: AccountTab; label: string; note: string }[] = [
  { id: "overview", label: "Overview", note: "Your account at a glance" },
  { id: "orders", label: "My orders", note: "Order updates and history" },
  { id: "saved", label: "Saved pieces", note: "The finds you have your eye on" },
  { id: "details", label: "My details", note: "Your personal information" },
];
function pretty(value: string) {
  return (value || "pending").split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
function money(value: number, currency = "NZD") {
  return new Intl.NumberFormat("en-NZ", { style: "currency", currency: currency || "NZD" }).format(Number(value || 0));
}
function readSavedIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("ff-saved") || "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export default function CustomerAccountPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [tab, setTab] = useState<AccountTab>("overview");
  const [sessionReady, setSessionReady] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedProducts, setSavedProducts] = useState<SavedProduct[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const activeTab = useMemo(() => tabs.find(item => item.id === tab) || tabs[0], [tab]);
  const activeOrders = orders.filter(order => !["completed", "cancelled"].includes(order.order_status));
  const totalSpent = orders.filter(order => order.payment_status === "paid").reduce((sum, order) => sum + Number(order.total || 0), 0);

  async function loadSavedProducts(ids = readSavedIds()) {
    setSavedIds(ids);
    if (!supabase || ids.length === 0) { setSavedProducts([]); return; }
    const { data } = await supabase.from("products")
      .select("id,name,category,price,sale_price,size,brand,images,stock_status")
      .in("id", ids).eq("is_published", true);
    const rows = (data || []) as SavedProduct[];
    setSavedProducts(rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
  }

  async function loadAccount() {
    if (!supabase) {
      setSessionReady(true);
      setError("Customer accounts are temporarily unavailable. Please try again later.");
      return;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) {
      setUserEmail(""); setOrders([]); setFullName(""); setPhone("");
      setSessionReady(true); return;
    }
    setUserEmail(user.email || "");
    setEmail(user.email || "");
    const params = new URLSearchParams(window.location.search);
    if (params.get("returnTo") === "checkout") { window.location.href = "/?checkout=1"; return; }
    const [{ data: profile }, { data: orderRows, error: orderError }] = await Promise.all([
      supabase.from("customer_profiles").select("full_name,phone").eq("user_id", user.id).maybeSingle(),
      supabase.from("orders")
        .select("id,order_number,order_status,payment_status,total,currency,created_at,fulfilment_method,order_items(id,product_name,quantity,line_total)")
        .eq("customer_user_id", user.id).order("created_at", { ascending: false })
    ]);
    setFullName(profile?.full_name || String(user.user_metadata?.full_name || ""));
    setPhone(profile?.phone || "");
    if (orderError) setError("Your account is open, but order history could not be loaded. Please refresh to try again.");
    else setOrders((orderRows || []) as CustomerOrder[]);
    await loadSavedProducts();
    setSessionReady(true);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedMode = params.get("mode");
    if (requestedMode === "signup" || requestedMode === "login") setMode(requestedMode);
    if (params.get("view") === "saved") setTab("saved");
    setSavedIds(readSavedIds());
    if (!supabase) { setSessionReady(true); setError("Customer accounts are temporarily unavailable. Please try again later."); return; }
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void loadAccount(); });
    void loadAccount();
    const refreshSaved = () => { void loadSavedProducts(); };
    window.addEventListener("storage", refreshSaved);
    window.addEventListener("ff:saved-updated", refreshSaved);
    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("storage", refreshSaved);
      window.removeEventListener("ff:saved-updated", refreshSaved);
    };
  }, []);

  function changeTab(next: AccountTab) {
    setTab(next); setMessage(""); setError("");
    const url = new URL(window.location.href);
    if (next === "saved") url.searchParams.set("view", "saved");
    else url.searchParams.delete("view");
    window.history.replaceState({}, "", url.pathname + url.search);
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(""); setMessage("");
    try {
      if (mode === "signup") {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        const redirectTo = window.location.origin + "/account/" +
          (new URLSearchParams(window.location.search).get("returnTo") === "checkout" ? "?returnTo=checkout" : "");
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: redirectTo }
        });
        if (authError) throw authError;
        if (data.session) { setMessage("Your account has been created."); await loadAccount(); }
        else setMessage("Check your email to confirm your account. Once confirmed, return here and log in.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        setMessage("You are now signed in.");
        await loadAccount();
        if (new URLSearchParams(window.location.search).get("returnTo") === "checkout") {
          window.location.href = "/?checkout=1"; return;
        }
      }
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not complete that request. Please try again.");
    } finally { setBusy(false); }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(""); setMessage("");
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) { setError("Please sign in again."); setBusy(false); return; }
    const { error: saveError } = await supabase.from("customer_profiles").upsert({
      user_id: user.id, full_name: fullName.trim(), phone: phone.trim() || null,
      updated_at: new Date().toISOString()
    });
    if (saveError) setError(saveError.message);
    else {
      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: fullName.trim() } });
      if (metadataError) setError(metadataError.message);
      else setMessage("Your details have been saved.");
    }
    setBusy(false);
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 8) { setError("Your new password must contain at least 8 characters."); return; }
    setBusy(true); setError(""); setMessage("");
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) setError(updateError.message);
    else { setNewPassword(""); setMessage("Your password has been updated."); }
    setBusy(false);
  }

  function removeSaved(id: string) {
    const next = savedIds.filter(value => value !== id);
    localStorage.setItem("ff-saved", JSON.stringify(next));
    setSavedIds(next);
    setSavedProducts(current => current.filter(product => product.id !== id));
    window.dispatchEvent(new Event("ff:saved-updated"));
  }

  async function signOut() {
    if (!supabase) return;
    setBusy(true);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else {
      setUserEmail(""); setOrders([]); setFullName(""); setPhone("");
      setMessage("You have been signed out."); setTab("overview");
    }
    setBusy(false);
  }

  if (!sessionReady) return <main className="ff-account-page"><div className="ff-account-loading"><span className="ff-account-mark">F&amp;F</span><p>Preparing your account…</p></div></main>;

  if (!userEmail) return (
    <main className="ff-account-page ff-account-auth-page">
      <div className="ff-account-topline"><a href="/" className="ff-account-wordmark">FATE <span>&amp;</span> FOUND</a><a href="/" className="ff-account-back">Back to the shop <span>↗</span></a></div>
      <section className="ff-account-auth-layout">
        <div className="ff-account-welcome">
          <p className="ff-account-eyebrow">A LITTLE SPACE THAT'S YOURS</p>
          <h1>Good things<br />find their way <em>back.</em></h1>
          <p>Sign in to keep your favourite finds close, follow your orders and make your next visit that little bit easier.</p>
          <div className="ff-account-benefits">
            <span><i>01</i><b>Keep your favourites</b><small>Save the one-off pieces you love.</small></span>
            <span><i>02</i><b>Follow your orders</b><small>See order and payment updates in one place.</small></span>
            <span><i>03</i><b>Your details, together</b><small>Update your contact details whenever you need.</small></span>
          </div>
          <div className="ff-account-cloud-note">PRE-LOVED · RE-LOVED · READY FOR ANOTHER CHAPTER</div>
        </div>
        <div className="ff-account-auth-card">
          <div className="ff-account-auth-heading">
            <p className="ff-account-eyebrow">{mode === "signup" ? "YOUR FATE & FOUND ACCOUNT" : "WELCOME BACK"}</p>
            <h2>{mode === "signup" ? <>Create your <em>account.</em></> : <>Sign in <em>to your space.</em></>}</h2>
            <p>{mode === "signup" ? "A few details and you're all set. Creating an account is optional." : "Your saved pieces and order updates are waiting here."}</p>
          </div>
          <div className="ff-account-auth-tabs">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Sign in</button>
            <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>Create account</button>
          </div>
          <form className="ff-account-form" onSubmit={submitAuth}>
            {mode === "signup" && <label>YOUR NAME<input required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Your full name" /></label>}
            <label>EMAIL ADDRESS<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            <label>PASSWORD<input required type="password" minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} /></label>
            {mode === "login" && <a className="ff-account-forgot" href="/forgot-password/">Forgot your password?</a>}
            <button className="ff-account-primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create my account" : "Sign in"} <span>↗</span></button>
          </form>
          <p className="ff-account-guest">Just browsing? <a href="/">Continue shopping as a guest</a>.</p>
          {message && <p className="ff-account-message" role="status">{message}</p>}
          {error && <p className="ff-account-error" role="alert">{error}</p>}
        </div>
      </section>
      <footer className="ff-account-auth-footer"><span>FATE &amp; FOUND · NEW ZEALAND</span><span>GOOD CLOTHES DESERVE ANOTHER LIFE.</span></footer>
    </main>
  );

  return (
    <main className="ff-account-page ff-account-dashboard">
      <div className="ff-account-dashboard-top">
        <a href="/" className="ff-account-wordmark">FATE <span>&amp;</span> FOUND</a>
        <div><span className="ff-account-signed-in">SIGNED IN AS <b>{userEmail}</b></span><button type="button" onClick={signOut} disabled={busy}>Sign out ↗</button></div>
      </div>
      <section className="ff-account-dashboard-intro">
        <div><p className="ff-account-eyebrow">YOUR PERSONAL CORNER</p><h1>{"Hello" + (fullName.trim() ? ", " + fullName.trim().split(" ")[0] : "") + ". "}<em>Welcome back.</em></h1><p>Everything you need for your Fate &amp; Found finds, all in one place.</p></div>
        <a href="/#shop" className="ff-account-shop-button">Find your next favourite <span>↗</span></a>
      </section>
      <div className="ff-account-dashboard-layout">
        <aside className="ff-account-sidebar">
          <p className="ff-account-eyebrow">YOUR ACCOUNT</p>
          <nav aria-label="Customer account">
            {tabs.map(item => <button key={item.id} type="button" className={tab === item.id ? "active" : ""} onClick={() => changeTab(item.id)}><span>{item.label}</span><i>↗</i></button>)}
          </nav>
          <div className="ff-account-sidebar-note"><span>F&amp;F</span><p>Lovely things find their way.</p></div>
        </aside>
        <section className="ff-account-content" aria-live="polite">
          <div className="ff-account-section-heading"><div><p className="ff-account-eyebrow">{activeTab.note.toUpperCase()}</p><h2>{activeTab.label}<em>.</em></h2></div>{tab === "orders" && <span>{orders.length} {orders.length === 1 ? "ORDER" : "ORDERS"}</span>}</div>

          {tab === "overview" && <>
            <div className="ff-account-stat-grid">
              <article><span>YOUR ORDERS</span><strong>{orders.length}</strong><small>All-time order history</small></article>
              <article><span>IN PROGRESS</span><strong>{activeOrders.length}</strong><small>Orders still on their way</small></article>
              <article><span>SAVED FINDS</span><strong>{savedIds.length}</strong><small>Pieces on your wishlist</small></article>
            </div>
            <div className="ff-account-overview-grid">
              <section className="ff-account-subpanel"><div className="ff-account-subheading"><h3>Recent orders</h3><button type="button" onClick={() => changeTab("orders")}>View all ↗</button></div>
                {orders.length ? <div className="ff-account-order-list">{orders.slice(0, 3).map(order => <article key={order.id}><div><b>{order.order_number}</b><small>{new Date(order.created_at).toLocaleDateString("en-NZ", { dateStyle: "medium" })}</small></div><span className={"ff-account-status status-" + order.order_status}>{pretty(order.order_status)}</span><strong>{money(order.total, order.currency)}</strong></article>)}</div> : <p className="ff-account-empty-copy">Your order history will appear here after you place an order while signed in.</p>}
              </section>
              <section className="ff-account-subpanel ff-account-profile-preview"><p className="ff-account-eyebrow">YOUR DETAILS</p><h3>{fullName || "Your profile"}</h3><p>{userEmail}</p><p>{phone || "Add a phone number if you would like us to have it on file."}</p><button type="button" onClick={() => changeTab("details")}>Update details ↗</button></section>
            </div>
            <p className="ff-account-spend-note">Paid orders total <strong>{money(totalSpent)}</strong>. Guest checkouts are not automatically linked to this account.</p>
          </>}

          {tab === "orders" && <>
            {orders.length ? <div className="ff-account-full-orders">{orders.map(order => <article className="ff-account-order-card" key={order.id}>
              <header><div><span>ORDER</span><h3>{order.order_number}</h3><small>{new Date(order.created_at).toLocaleDateString("en-NZ", { dateStyle: "long" })}</small></div><strong>{money(order.total, order.currency)}</strong></header>
              <div className="ff-account-order-meta"><span>ORDER STATUS <b>{pretty(order.order_status)}</b></span><span>PAYMENT <b>{pretty(order.payment_status)}</b></span><span>FULFILMENT <b>{order.fulfilment_method === "shipping" ? "Shipping" : "Click & collect"}</b></span></div>
              {order.order_items?.length ? <div className="ff-account-order-items">{order.order_items.map(item => <div key={item.id}><span>{item.product_name} <small>× {item.quantity}</small></span><b>{money(item.line_total, order.currency)}</b></div>)}</div> : null}
            </article>)}</div> : <div className="ff-account-empty"><span>F&amp;F</span><h3>Your next chapter starts here.</h3><p>No orders are linked to this account yet. When you check out while signed in, your order history will appear here.</p><a href="/#shop">Explore the shop ↗</a><small>Orders placed as a guest are not automatically added to account history.</small></div>}
          </>}

          {tab === "saved" && <>
            {savedProducts.length ? <div className="ff-account-saved-grid">{savedProducts.map(product => <article key={product.id}>
              <a className="ff-account-saved-image" href="/#shop">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <span>F&amp;F</span>}</a>
              <div className="ff-account-saved-info"><p>{product.brand || product.category}</p><h3>{product.name}</h3><span>Size {product.size || "One size"}</span><strong>{money(Number(product.sale_price ?? product.price))}</strong><div><a href="/#shop">View piece ↗</a><button type="button" onClick={() => removeSaved(product.id)}>Remove</button></div></div>
            </article>)}</div> : <div className="ff-account-empty"><span>♡</span><h3>Keep a little list of lovely things.</h3><p>You haven't saved any available pieces yet. Tap the heart on anything that catches your eye and it will be kept here.</p><a href="/#shop">Find something to save ↗</a></div>}
            {savedIds.length > savedProducts.length && <p className="ff-account-saved-note">Some saved pieces are no longer available or have been removed from the shop.</p>}
          </>}

          {tab === "details" && <>
            <section className="ff-account-form-panel"><div><p className="ff-account-eyebrow">YOUR CONTACT INFORMATION</p><h3>Personal details</h3><p>Keep your details up to date for a smoother checkout.</p></div>
              <form className="ff-account-form" onSubmit={saveProfile}>
                <label>FULL NAME<input required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} /></label>
                <label>EMAIL ADDRESS<input value={userEmail} readOnly /></label>
                <label>PHONE NUMBER <small>OPTIONAL</small><input type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="Your contact number" /></label>
                <button className="ff-account-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save my details"} <span>↗</span></button>
              </form>
            </section>
            <section className="ff-account-form-panel ff-account-password-panel"><div><p className="ff-account-eyebrow">ACCOUNT SECURITY</p><h3>Change password</h3><p>Choose a new password with at least 8 characters.</p></div>
              <form className="ff-account-form" onSubmit={updatePassword}><label>NEW PASSWORD<input required type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="At least 8 characters" /></label><button className="ff-account-secondary" type="submit" disabled={busy}>Update password ↗</button></form>
            </section>
          </>}

          {message && <p className="ff-account-message" role="status">{message}</p>}
          {error && <p className="ff-account-error" role="alert">{error}</p>}
        </section>
      </div>
      <footer className="ff-account-dashboard-footer"><a href="/">← Back to Fate &amp; Found</a><span>PRE-LOVED · RE-LOVED · RE-IMAGINED</span><a href="/contact-us/">Need a hand? Contact us ↗</a></footer>
    </main>
  );
}
