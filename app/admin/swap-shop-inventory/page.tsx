"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type SwapItem = {
  id: string;
  item_code: string;
  brand: string | null;
  size: string | null;
  make: string | null;
  item_description: string;
  category: string | null;
  item_condition: string | null;
  estimated_value: number | null;
  agreed_value: number | null;
  status: string;
  photo_paths: string[];
  intake_reference: string | null;
  internal_notes: string | null;
  received_at: string;
  updated_at: string;
};
type SwapEvent = {
  id: string;
  event_type: string;
  previous_status: string | null;
  new_status: string | null;
  note: string | null;
  created_at: string;
};
type FormState = {
  brand: string;
  size: string;
  make: string;
  item_description: string;
  category: string;
  item_condition: string;
  estimated_value: string;
  agreed_value: string;
  status: string;
  intake_reference: string;
  internal_notes: string;
  received_at: string;
};
const statuses = ["received", "awaiting_assessment", "being_prepared", "available", "reserved", "swapped_claimed", "removed"];
const categories = ["Tops", "Bottoms", "Dresses", "Knitwear", "Outerwear", "Shoes", "Accessories", "Bags", "Other"];
const conditions = ["New", "Excellent", "Very Good", "Good", "Fair", "Poor"];
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = (): FormState => ({
  brand: "", size: "", make: "", item_description: "", category: "Other",
  item_condition: "Good", estimated_value: "", agreed_value: "", status: "received",
  intake_reference: "", internal_notes: "", received_at: today()
});
const title = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const money = (value: number | null) => value === null ? "—" : new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD" }).format(Number(value));
const errorText = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Please try again.";

export default function SwapShopInventoryPage() {
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [items, setItems] = useState<SwapItem[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [form, setForm] = useState<FormState>(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingPaths, setExistingPaths] = useState<string[]>([]);
  const [removedPaths, setRemovedPaths] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [historyItem, setHistoryItem] = useState<SwapItem | null>(null);
  const [history, setHistory] = useState<SwapEvent[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("swap_shop_inventory").select("*").order("received_at", { ascending: false });
    if (error) throw error;
    const rows = (data || []) as SwapItem[];
    setItems(rows);
    const paths = [...new Set(rows.flatMap((item) => item.photo_paths || []))];
    const signed = await Promise.all(paths.map(async (path) => {
      const { data: result } = await supabase!.storage.from("swap-shop-inventory").createSignedUrl(path, 60 * 60);
      return [path, result?.signedUrl || ""] as const;
    }));
    setPhotoUrls(Object.fromEntries(signed.filter((entry) => entry[1])));
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!supabase) throw new Error("The admin connection is unavailable.");
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (sessionData.session) {
          const { data, error } = await supabase.rpc("is_fate_found_admin");
          if (error) throw error;
          if (data === true) {
            if (active) setAllowed(true);
            await load();
          }
        }
      } catch (error) {
        if (active) setMessage(errorText(error));
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => { active = false; };
  }, [load]);

  const visible = useMemo(() => items.filter((item) => {
    const matchesStatus = filter === "all" || item.status === filter;
    const haystack = [item.item_code, item.brand, item.size, item.make, item.category, item.item_description, item.intake_reference]
      .filter(Boolean).join(" ").toLowerCase();
    return matchesStatus && haystack.includes(search.trim().toLowerCase());
  }), [items, filter, search]);
  const counts = useMemo(() => ({
    total: items.length,
    available: items.filter((item) => item.status === "available").length,
    reserved: items.filter((item) => item.status === "reserved").length,
    processing: items.filter((item) => ["received", "awaiting_assessment", "being_prepared"].includes(item.status)).length
  }), [items]);

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setExistingPaths([]);
    setRemovedPaths([]);
    setFiles([]);
  }
  function editItem(item: SwapItem) {
    setEditingId(item.id);
    setForm({
      brand: item.brand || "", size: item.size || "", make: item.make || "",
      item_description: item.item_description, category: item.category || "Other",
      item_condition: item.item_condition || "Good",
      estimated_value: item.estimated_value === null ? "" : String(item.estimated_value),
      agreed_value: item.agreed_value === null ? "" : String(item.agreed_value),
      status: item.status, intake_reference: item.intake_reference || "",
      internal_notes: item.internal_notes || "", received_at: item.received_at.slice(0, 10)
    });
    setExistingPaths(item.photo_paths || []);
    setRemovedPaths([]);
    setFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const uploadedPaths: string[] = [];
    try {
      const photoPaths = [...existingPaths];
      for (const file of files) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "avif" ? "image/avif" : "";
        if (!mime || (file.type && file.type !== mime)) throw new Error("Photos must be JPG, PNG, WebP or AVIF.");
        if (file.size > 10 * 1024 * 1024) throw new Error("Each photo must be 10 MB or smaller.");
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("swap-shop-inventory").upload(path, file, { contentType: mime, upsert: false });
        if (error) throw error;
        uploadedPaths.push(path);
        photoPaths.push(path);
      }
      const payload = {
        brand: form.brand.trim() || null,
        size: form.size.trim() || null,
        make: form.make.trim() || null,
        item_description: form.item_description.trim(),
        category: form.category,
        item_condition: form.item_condition,
        estimated_value: form.estimated_value === "" ? null : Number(form.estimated_value),
        agreed_value: form.agreed_value === "" ? null : Number(form.agreed_value),
        status: form.status,
        photo_paths: photoPaths,
        intake_reference: form.intake_reference.trim() || null,
        internal_notes: form.internal_notes.trim() || null,
        received_at: new Date(`${form.received_at}T12:00:00`).toISOString(),
        updated_at: new Date().toISOString()
      };
      const result = editingId
        ? await supabase.from("swap_shop_inventory").update(payload).eq("id", editingId).select("id").single()
        : await supabase.from("swap_shop_inventory").insert(payload).select("id").single();
      if (result.error) throw result.error;
      if (removedPaths.length) {
        const { error: removeError } = await supabase.storage.from("swap-shop-inventory").remove(removedPaths);
        if (removeError) setMessage("Item saved, but one or more removed photos could not be deleted: " + removeError.message);
      }
      resetForm();
      await load();
      setMessage(editingId ? "Swap Shop item updated." : "Swap Shop item added.");
    } catch (error) {
      if (uploadedPaths.length) await supabase.storage.from("swap-shop-inventory").remove(uploadedPaths);
      setMessage(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function markRemoved(item: SwapItem) {
    if (!supabase || !window.confirm(`Mark ${item.item_code} as removed from Swap Shop stock?`)) return;
    setBusy(true);
    const { error } = await supabase.from("swap_shop_inventory").update({ status: "removed", updated_at: new Date().toISOString() }).eq("id", item.id);
    if (error) setMessage(error.message);
    else { setMessage(`${item.item_code} marked as removed.`); await load(); }
    setBusy(false);
  }

  async function showHistory(item: SwapItem) {
    if (!supabase) return;
    setHistoryItem(item);
    setHistoryBusy(true);
    setHistory([]);
    const { data, error } = await supabase.from("swap_shop_inventory_events").select("id,event_type,previous_status,new_status,note,created_at").eq("inventory_item_id", item.id).order("created_at", { ascending: false });
    if (error) setMessage("Could not load item history: " + error.message);
    else setHistory((data || []) as SwapEvent[]);
    setHistoryBusy(false);
  }

  if (!ready) return <main className="admin-page"><p>Loading Swap Shop inventory…</p></main>;
  if (!allowed) return <main className="admin-page"><section className="admin-login"><h1>Swap Shop inventory</h1><p>{message || "Sign in through the main admin dashboard first."}</p><a className="button dark-button" href="/admin/">Go to admin dashboard</a></section></main>;

  return (
    <main className="admin-page admin-orders-page">
      <div className="admin-top"><a href="/admin/">← Dashboard</a><span>FATE &amp; FOUND · SWAP SHOP INVENTORY</span><button type="button" className="text-button" onClick={() => void load().catch((error) => setMessage(errorText(error)))}>Refresh ↻</button></div>
      <div className="admin-page-intro"><p className="eyebrow">INDEPENDENT STOCK SYSTEM</p><h1>Swap Shop <em>inventory.</em></h1><p>This register is completely separate from the public website catalogue. Items recorded here are never published to the online store.</p></div>
      {message && <p className="admin-message" role="status">{message}</p>}
      <div className="admin-order-summary"><span>{counts.total} total items</span><span>{counts.available} available</span><span>{counts.reserved} reserved</span><span>{counts.processing} being processed</span></div>

      <section className="admin-editor">
        <h2>{editingId ? "Edit Swap Shop item" : "Add a Swap Shop item"}</h2>
        <form className="admin-form" onSubmit={saveItem}>
          <div className="admin-form-row">
            <label>Brand<input maxLength={120} value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} /></label>
            <label>Size<input maxLength={40} value={form.size} onChange={(event) => setForm({ ...form, size: event.target.value })} /></label>
          </div>
          <div className="admin-form-row">
            <label>Make / style<input maxLength={120} value={form.make} onChange={(event) => setForm({ ...form, make: event.target.value })} /></label>
            <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          </div>
          <label>Item description<textarea required minLength={1} maxLength={2000} rows={3} value={form.item_description} onChange={(event) => setForm({ ...form, item_description: event.target.value })} /></label>
          <div className="admin-form-row">
            <label>Condition<select value={form.item_condition} onChange={(event) => setForm({ ...form, item_condition: event.target.value })}>{conditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label>
            <label>Date received<input type="date" required value={form.received_at} onChange={(event) => setForm({ ...form, received_at: event.target.value })} /></label>
          </div>
          <div className="admin-form-row">
            <label>Estimated value (NZD)<input type="number" min="0" step="0.01" value={form.estimated_value} onChange={(event) => setForm({ ...form, estimated_value: event.target.value })} /></label>
            <label>Agreed swap / credit value (NZD)<input type="number" min="0" step="0.01" value={form.agreed_value} onChange={(event) => setForm({ ...form, agreed_value: event.target.value })} /></label>
          </div>
          <div className="admin-form-row">
            <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((status) => <option key={status} value={status}>{title(status)}</option>)}</select></label>
            <label>Intake reference<input maxLength={120} value={form.intake_reference} onChange={(event) => setForm({ ...form, intake_reference: event.target.value })} /></label>
          </div>
          <label>Photos (JPG, PNG, WebP or AVIF; max 10 MB each)<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} /></label>
          {(existingPaths.length > 0 || files.length > 0) && <div className="admin-form-row">
            {existingPaths.map((path) => <div key={path} className="admin-order-details"><a href={photoUrls[path] || "#"} target="_blank" rel="noreferrer">View saved photo</a><button type="button" className="text-button" onClick={() => { setExistingPaths((current) => current.filter((entry) => entry !== path)); setRemovedPaths((current) => [...current, path]); }}>Remove photo</button></div>)}
            {files.map((file) => <span key={file.name + file.lastModified}>{file.name}</span>)}
          </div>}
          <label>Internal notes<textarea rows={3} maxLength={2000} value={form.internal_notes} onChange={(event) => setForm({ ...form, internal_notes: event.target.value })} /></label>
          <div><button className="button dark-button" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add item"}</button> {editingId && <button type="button" className="button outline-button" onClick={resetForm}>Cancel</button>}</div>
        </form>
      </section>

      <div className="admin-page-intro"><h2>Swap Shop stock</h2><div className="admin-form-row"><label>Search inventory<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Brand, size, make, description or ID" /></label><label>Filter by status<select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{title(status)}</option>)}</select></label></div><p>{visible.length} items shown · {items.length} total</p></div>
      {visible.length === 0 ? <section className="admin-empty-state"><span>F&amp;F</span><h2>No Swap Shop items found.</h2><p>Items added to this inventory will appear here.</p></section> : <div className="admin-order-list">
        {visible.map((item) => <article className="admin-order-card" key={item.id}>
          <header><div><span className="admin-order-number">{item.item_code}</span><small>{[item.brand, item.size, item.make, item.category, item.item_condition].filter(Boolean).join(" · ")}</small></div><strong>{title(item.status)}</strong></header>
          {item.photo_paths.length > 0 && <div className="admin-order-details">{item.photo_paths.map((path, index) => photoUrls[path] ? <a key={path} href={photoUrls[path]} target="_blank" rel="noreferrer">Photo {index + 1}</a> : <span key={path}>Photo {index + 1}</span>)}</div>}
          <p className="admin-order-note">{item.item_description}</p>
          <div className="admin-order-details"><div><span>RECEIVED</span><strong>{new Date(item.received_at).toLocaleDateString("en-NZ")}</strong></div><div><span>ESTIMATED VALUE</span><strong>{money(item.estimated_value)}</strong></div><div><span>AGREED VALUE</span><strong>{money(item.agreed_value)}</strong></div></div>
          {item.intake_reference && <p className="admin-order-note">Intake reference: {item.intake_reference}</p>}
          {item.internal_notes && <p className="admin-order-note">Internal notes: {item.internal_notes}</p>}
          <button type="button" className="text-button" onClick={() => editItem(item)}>Edit item</button>{" "}
          <button type="button" className="text-button" onClick={() => void showHistory(item)}>View history</button>{" "}
          {item.status !== "removed" && <button type="button" className="text-button" disabled={busy} onClick={() => void markRemoved(item)}>Mark removed</button>}
        </article>)}
      </div>}

      {historyItem && <div role="dialog" aria-modal="true" aria-labelledby="swap-history-title" className="admin-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setHistoryItem(null); }}>
        <section className="admin-modal"><button type="button" className="text-button" onClick={() => setHistoryItem(null)}>Close ×</button><h2 id="swap-history-title">Item history · {historyItem.item_code}</h2>{historyBusy ? <p>Loading history…</p> : history.length === 0 ? <p>No history recorded yet.</p> : <ol>{history.map((event) => <li key={event.id}><strong>{title(event.event_type)}</strong><p>{event.previous_status && event.new_status ? `${title(event.previous_status)} → ${title(event.new_status)}` : event.note || "Item record updated."}</p><small>{new Date(event.created_at).toLocaleString("en-NZ")}</small></li>)}</ol>}</section>
      </div>}
    </main>
  );
}
