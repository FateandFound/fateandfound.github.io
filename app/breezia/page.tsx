"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase, supabaseConfigError } from "@/lib/supabase";
import DailyAffirmation from "@/components/DailyAffirmation";
import KhatterBubble from "@/app/admin/KhatterBubble";
import "./breezia.css";

type Product = {
  id: string; name: string; description: string | null; price: number;
  category: string; brand: string | null; size: string | null; colour: string | null; material: string | null; pattern: string | null; condition: string;
  images: string[]; weight_grams: number; stock_status: "available" | "reserved" | "sold"; is_published: boolean;
};
const categories = ["Tops", "Bottoms", "Dresses", "Knitwear", "Outerwear", "Shoes", "Accessories"];
const conditions = ["New", "Excellent", "Very Good", "Good", "Fair"];
const estimatedWeights:Record<string,number> = {Tops:300,Bottoms:450,Dresses:400,Knitwear:450,Outerwear:700,Shoes:900,Accessories:250};
function estimateWeight(category:string){return estimatedWeights[category]||500;}
const emptyForm = { name:"", description:"", price:"", category:"Tops", brand:"", size:"", colour:"", material:"", pattern:"", weight_grams:"", condition:"Good", stock_status:"available" as Product["stock_status"], is_published:false };

function getImageMimeType(file:File):string|null {
  // Use the extension because Safari can report an empty MIME type for WebP.
  const extension = file.name.toLowerCase().split(".").pop();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "avif") return "image/avif";
  if (["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)) return file.type;
  return null;
}

export default function BreeziaPage() {
  const [sessionReady,setSessionReady] = useState(false);
  const [signedIn,setSignedIn] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [recoverySent,setRecoverySent] = useState(false);
  const [products,setProducts] = useState<Product[]>([]);
  const [showSoldOnly,setShowSoldOnly] = useState(false);
  const [categoryFilter,setCategoryFilter] = useState("all");
  const [visibleProductCount,setVisibleProductCount] = useState(8);
  const [colourFilter,setColourFilter] = useState("all");
  const [materialFilter,setMaterialFilter] = useState("all");
  const [patternFilter,setPatternFilter] = useState("all");
  const [showFilters,setShowFilters] = useState(false);
  const [viewMode,setViewMode] = useState<"compact"|"small"|"medium"|"large"|"gallery"|"list">("large");
  useEffect(()=>{const saved=window.localStorage.getItem("breezia-product-view");if(saved&&["compact","small","medium","large","gallery","list"].includes(saved))setViewMode(saved as typeof viewMode);},[]);
  function changeView(mode:typeof viewMode){setViewMode(mode);window.localStorage.setItem("breezia-product-view",mode);}
  const [form,setForm] = useState(emptyForm);
  const [editingId,setEditingId] = useState<string|null>(null);
  const [files,setFiles] = useState<File[]>([]);
  const [filePreviews,setFilePreviews] = useState<string[]>([]);
  const [gallery,setGallery] = useState<{images:string[];index:number}|null>(null);

  useEffect(() => {
    const urls = files.map(file => URL.createObjectURL(file));
    setFilePreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [files]);
  const [existingImages,setExistingImages] = useState<string[]>([]);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");

  useEffect(() => {
    if (!supabase) { setMessage(supabaseConfigError || "Supabase is not configured. Check the website connection settings."); setSessionReady(true); return; }
    supabase.auth.getSession().then(async ({data}) => {
      if (data.session) await verifyAdminAccess();
      else setSignedIn(false);
      setSessionReady(true);
    }).catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : "Could not restore your admin session. Refresh and try again.");
      setSessionReady(true);
    });
    const {data: listener} = supabase.auth.onAuthStateChange((_event,session) => {
      // Defer Supabase RPC work until after the auth callback releases its internal lock.
      window.setTimeout(() => {
        if (session) void verifyAdminAccess();
        else { setSignedIn(false); setProducts([]); }
      }, 0);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function verifyAdminAccess() {
    if (!supabase) return false;
    try {
      const {data, error} = await supabase.rpc("is_fate_found_admin");
      if (error) throw error;
      const allowed = data === true;
      setSignedIn(allowed);
      if (allowed) {
        setMessage("");
        await loadProducts();
      } else {
        setProducts([]);
        setMessage("This account is signed in but is not authorised to manage Fate & Found.");
      }
      return allowed;
    } catch (error) {
      setSignedIn(false);
      setProducts([]);
      const detail = error instanceof Error ? error.message : "Unknown permission-check error";
      setMessage(`Admin permission check failed: ${detail}`);
      return false;
    }
  }

  async function loadProducts() {
    if (!supabase) return;
    const {data,error} = await supabase.from("products").select("*").order("created_at",{ascending:false});
    if (error) setMessage(error.message); else setProducts((data || []) as Product[]);
  }

  async function signIn(event:FormEvent) {
    event.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage("");
    const {error} = await supabase.auth.signInWithPassword({email,password});
    if (error) {
      setMessage(error.message);
    } else {
      setPassword("");
      await verifyAdminAccess();
    }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const {error} = await supabase.auth.signOut();
    if (error) {
      setMessage("Could not sign out: " + error.message);
      setBusy(false);
      return;
    }
    setSignedIn(false);
    setProducts([]);
    resetForm();
    setShowSoldOnly(false);
    setPassword("");
    setBusy(false);
  }

  async function sendRecovery() {
    if (!supabase) return;
    const recoveryEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail)) {
      setMessage("Enter your full admin email address first.");
      return;
    }
    setBusy(true);
    setMessage("");
    const redirectTo = `${window.location.origin}/reset-password/`;
    try {
      const {error} = await supabase.auth.resetPasswordForEmail(recoveryEmail,{redirectTo});
      if (error) setMessage(error.message);
      else {
        setRecoverySent(true);
        setMessage("Password reset email requested. Check your inbox and spam folder.");
      }
    } catch {
      setMessage("Could not request a reset email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function resetForm() {
    setEditingId(null); setForm(emptyForm); setFiles([]); setExistingImages([]);
  }

  function editProduct(p:Product) {
    setEditingId(p.id);
    setForm({name:p.name,description:p.description || "",price:String(p.price),category:p.category,brand:p.brand || "",size:p.size || "",colour:p.colour || "",material:p.material || "",pattern:p.pattern || "",weight_grams:String(p.weight_grams || 500),condition:p.condition === "Like New" ? "Excellent" : p.condition,stock_status:p.stock_status,is_published:p.is_published});
    setExistingImages(p.images || []); setFiles([]);
    window.scrollTo({top:0,behavior:"smooth"});
  }

  async function saveProduct(event:FormEvent) {
    event.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage("");
    try {
      if(!form.name.trim()) throw new Error("Enter a product name before saving.");
      if(!form.price.trim()||!Number.isFinite(Number(form.price))||Number(form.price)<=0) throw new Error("Enter a selling price greater than $0.");
      const wasPublished=editingId?products.find(product=>product.id===editingId)?.is_published===true:false;
      if(form.is_published&&!wasPublished){
        const missing=[!form.brand.trim()?"brand":"",!form.size.trim()?"size":"",!form.description.trim()?"description":"",existingImages.length+files.length===0?"at least one photo":""].filter(Boolean);
        if(missing.length) throw new Error("Before publishing, complete: "+missing.join(", ")+".");
      }
      const imageUrls = [...existingImages];
      for (const file of files) {
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,"-");
        const path = crypto.randomUUID() + "-" + safeName;
        const contentType = getImageMimeType(file);
        if (!contentType) throw new Error("Unsupported image format. Use JPG, PNG, WebP or AVIF.");
        const {error:uploadError} = await supabase.storage.from("product-images").upload(path,file,{contentType,upsert:false});
        if (uploadError) throw new Error("Photo upload failed (" + file.name + "): " + uploadError.message);
        imageUrls.push(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl);
      }
      const payload = {name:form.name.trim(),description:form.description.trim(),price:Number(form.price),category:form.category,brand:form.brand.trim() || null,size:form.size.trim() || null,colour:form.colour.trim() || null,material:form.material.trim() || null,pattern:form.pattern.trim() || null,weight_grams:Math.max(1,Math.round(Number(form.weight_grams)||estimateWeight(form.category))),condition:form.condition,images:imageUrls,stock_status:form.stock_status,is_published:form.is_published};
      const result = editingId ? await supabase.from("products").update(payload).eq("id",editingId) : await supabase.from("products").insert(payload);
      if (result.error) throw result.error;
      setMessage(editingId ? "Product updated." : "Product added.");
      resetForm(); await loadProducts();
    } catch (error) {
      const detail = error instanceof Error ? error.message : (typeof error === "object" && error !== null && "message" in error ? String((error as {message:unknown}).message) : String(error));
      setMessage("Could not save this product: " + detail);
    } finally { setBusy(false); }
  }

  async function deleteProduct(id:string) {
    if (!supabase || !window.confirm("Delete this product?")) return;
    const {error} = await supabase.from("products").delete().eq("id",id);
    setMessage(error ? error.message : "Product deleted.");
    if (!error) await loadProducts();
  }

  const inventoryProducts = (showSoldOnly ? products.filter(p=>p.stock_status==="sold") : products)
    .filter(p => categoryFilter === "all" || (p.category || "").trim().toLowerCase() === categoryFilter.toLowerCase())
    .filter(p => colourFilter === "all" || (p.colour || "") === colourFilter)
    .filter(p => materialFilter === "all" || (p.material || "") === materialFilter)
    .filter(p => patternFilter === "all" || (p.pattern || "") === patternFilter);

  if (!sessionReady) return <main className="breezia-page"><p>Loading admin…</p></main>;
  if (!supabase) return <main className="breezia-page"><section className="admin-login"><h1>Admin setup</h1><p>{supabaseConfigError || message}</p></section></main>;

  return <><main className="breezia-page">
    {!signedIn ? <section className="admin-login">
      <p className="eyebrow">FATE &amp; FOUND · PRODUCT STUDIO</p><h1>Breezia <em>product space.</em></h1><p>Sign in to upload products and view the online inventory.</p>
      {!recoverySent ? <><form onSubmit={signIn}><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></label><button type="submit" className="button dark-button" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form><button type="button" className="text-button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); void sendRecovery(); }} disabled={busy}>{busy ? "Please wait…" : "Forgot password? Send reset email"}</button></> : <p className="admin-hint">A reset email has been requested for {email}. Use the newest email you receive.</p>}
      {message && <p className="admin-message">{message}</p>}
    </section> : <div className="admin-content"><DailyAffirmation variant="blue" />
      <section className="admin-editor">
        <div className="admin-heading admin-top-heading"><div><p className="eyebrow">YOUR STORE, YOUR COLLECTION</p><h1>{editingId ? "Edit a piece" : "Add a new piece"}</h1></div><button type="button" className="button outline-button breezia-logout" onClick={()=>void signOut()} disabled={busy}>{busy ? "Please wait…" : "Log out"}</button></div>
        {message && <p className="admin-message" role="status">{message}</p>}
        <form className="admin-form" onSubmit={saveProduct}>
          <label>Product name<input required maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
          <div className="admin-form-row"><label>Price (NZD)<input type="number" min="0.01" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label></div>
          <div className="admin-form-row"><label>Size<input value={form.size} onChange={e=>setForm({...form,size:e.target.value})} placeholder="e.g. 10 / M"/></label><label>Brand<input value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}/></label><label>Colour<input value={form.colour} onChange={e=>setForm({...form,colour:e.target.value})} placeholder="e.g. Black, navy, cream"/></label><label>Material<input value={form.material} onChange={e=>setForm({...form,material:e.target.value})} placeholder="e.g. Cotton, linen, wool"/></label><label>Pattern<input value={form.pattern} onChange={e=>setForm({...form,pattern:e.target.value})} placeholder="e.g. Floral, striped, plain"/></label></div><label>Shipping weight (grams, optional)<input type="number" min="1" max="20000" step="1" value={form.weight_grams} onChange={e=>setForm({...form,weight_grams:e.target.value})}/><small>Leave blank to use a category-based estimate. A 150g packaging allowance is added to each parcel.</small></label>
          <div className="admin-form-row"><label>Condition<select value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>{conditions.map(x=><option key={x}>{x}</option>)}</select></label><label>Stock status<select value={form.stock_status} onChange={e=>setForm({...form,stock_status:e.target.value as Product["stock_status"]})}><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select></label></div>
          <label>Description<textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
          <label>Product photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e=>{const selected=Array.from(e.target.files || []);if(selected.some(f=>!getImageMimeType(f)||f.size>10*1024*1024)){setMessage("Use JPG, PNG, WebP or AVIF images, up to 10 MB each.");e.target.value="";return;}setFiles(selected);}}/><small>JPG, PNG, WebP or AVIF · up to 10 MB each. Select multiple photos.</small></label>
          {existingImages.length>0 && <div className="admin-thumbs">{existingImages.map((url,i)=><div key={url}><img src={url} alt={"Product photo "+(i+1)}/><button type="button" onClick={()=>setExistingImages(v=>v.filter(x=>x!==url))}>Remove</button></div>)}</div>}
          {(existingImages.length>0 || filePreviews.length>0) && <div className="breezia-photo-preview"><div className="breezia-photo-heading"><strong>Product photo preview</strong><span>{existingImages.length+filePreviews.length} photos</span></div><div className="breezia-photo-grid">{existingImages.map((url,i)=><button type="button" key={url} className="breezia-preview-tile" onClick={()=>setGallery({images:existingImages,index:i})}><img src={url} alt={"Saved product photo "+(i+1)}/><span>Saved photo {i+1}</span></button>)}{filePreviews.map((url,i)=><button type="button" key={url} className="breezia-preview-tile" onClick={()=>setGallery({images:filePreviews,index:i})}><img src={url} alt={"New product photo "+(i+1)}/><span>New photo {i+1}</span></button>)}</div></div>}
          <label className="admin-check"><input type="checkbox" checked={form.is_published} onChange={e=>setForm({...form,is_published:e.target.checked})}/> Publish this product on the public shop</label>
          <div className="admin-buttons"><button className="button dark-button" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add product"}</button><button type="button" className="button outline-button" onClick={resetForm}>Clear form</button></div>
        </form>
      </section>
      <section className="admin-inventory"><div className="admin-heading"><div><p className="eyebrow">INVENTORY</p><h2>{showSoldOnly ? "Sold products" : "Your products"} ({(showSoldOnly ? products.filter(p=>p.stock_status==="sold") : products).length})</h2></div><div className="admin-buttons"><button type="button" className="button outline-button" onClick={()=>setShowSoldOnly(value=>!value)}>{showSoldOnly ? "All products" : `Sold products (${products.filter(p=>p.stock_status==="sold").length})`}</button><button className="text-button" onClick={loadProducts}>Refresh ↻</button></div></div><div className="breezia-category-filters" role="group" aria-label="Filter inventory by clothing category">{[{value:"all",label:"ALL PIECES"},{value:"Tops",label:"TOPS"},{value:"Bottoms",label:"BOTTOMS"},{value:"Dresses",label:"DRESSES"},{value:"Knitwear",label:"KNITWEAR"},{value:"Outerwear",label:"OUTERWEAR"},{value:"Shoes",label:"SHOES"},{value:"Accessories",label:"ACCESSORIES"}].map(option=><button type="button" key={option.value} className={categoryFilter===option.value?"active":""} aria-pressed={categoryFilter===option.value} onClick={()=>{setCategoryFilter(option.value);setVisibleProductCount(8);}}>{option.label}</button>)}</div><div className="admin-buttons"><button type="button" className="button outline-button" aria-expanded={showFilters} onClick={()=>setShowFilters(v=>!v)}>{showFilters?"Hide filters":"More filters"}</button></div>{showFilters&&<div className="admin-form-row"><div className="admin-form-row"><label>Filter by colour<select value={colourFilter} onChange={e=>setColourFilter(e.target.value)}><option value="all">All colours</option>{Array.from(new Set(products.map(p=>p.colour||"").filter(Boolean))).sort().map(c=><option key={c}>{c}</option>)}</select></label><label>Filter by material<select value={materialFilter} onChange={e=>setMaterialFilter(e.target.value)}><option value="all">All materials</option>{Array.from(new Set(products.map(p=>p.material||"").filter(Boolean))).sort().map(v=><option key={v}>{v}</option>)}</select></label><label>Filter by pattern<select value={patternFilter} onChange={e=>setPatternFilter(e.target.value)}><option value="all">All patterns</option>{Array.from(new Set(products.map(p=>p.pattern||"").filter(Boolean))).sort().map(v=><option key={v}>{v}</option>)}</select></label></div></div>}<div className="breezia-view-controls" role="group" aria-label="Product display style">{([{id:"compact",icon:"☷",label:"Compact"},{id:"small",icon:"▦",label:"Small grid"},{id:"medium",icon:"▤",label:"Medium grid"},{id:"large",icon:"▥",label:"Large cards"},{id:"gallery",icon:"▧",label:"Gallery"},{id:"list",icon:"☰",label:"List"}] as const).map(option=><button type="button" key={option.id} title={option.label} aria-label={option.label} aria-pressed={viewMode===option.id} className={viewMode===option.id?"active":""} onClick={()=>changeView(option.id)}><span>{option.icon}</span><small>{option.label}</small></button>)}</div>
        {products.length===0 ? <p className="admin-hint">No products yet. Add your first piece above.</p> : inventoryProducts.length===0 ? <p className="admin-hint">No products match these filters.</p> : <><div className={"admin-product-list breezia-view-"+viewMode}>{inventoryProducts.slice(0,visibleProductCount).map(p=><article className="admin-product" key={p.id}><button type="button" className="admin-product-image" onClick={()=>p.images?.length&&setGallery({images:p.images,index:0})} aria-label={"View photos for "+p.name}>{p.images?.[0]?<img src={p.images[0]} alt=""/>:<span>No photo</span>}</button><div className="admin-product-info"><strong>{p.name}</strong><span>${Number(p.price).toFixed(2)} · {p.size || "No size"} · {p.colour || "Colour not set"} · {p.material || "Material not set"} · {p.pattern || "Pattern not set"} · {p.weight_grams || 500}g · {p.stock_status}</span><small>{p.is_published ? "Published" : "Draft"} · {p.images?.length||0} photos</small>{!!p.images?.length&&<div className="breezia-card-thumbs">{p.images.slice(0,5).map((url,i)=><button type="button" key={url} onClick={()=>setGallery({images:p.images,index:i})}><img src={url} alt={"Product photo "+(i+1)}/></button>)}{p.images.length>5&&<button type="button" className="breezia-more-photos" onClick={()=>setGallery({images:p.images,index:5})}>+{p.images.length-5}</button>}</div>}</div><button onClick={()=>editProduct(p)}>Edit</button><button onClick={()=>void deleteProduct(p.id)}>Delete</button></article>)}</div><div className="breezia-pagination">{visibleProductCount<inventoryProducts.length&&<button type="button" className="button outline-button" onClick={()=>setVisibleProductCount(count=>Math.min(count+8,inventoryProducts.length))}>View more</button>}{visibleProductCount>8&&<button type="button" className="button outline-button" onClick={()=>{setVisibleProductCount(8);document.querySelector(".admin-inventory")?.scrollIntoView({behavior:"smooth",block:"start"});}}>View less</button>}</div></>}
      </section>
    </div>}
    {gallery && <div className="breezia-gallery-backdrop" role="dialog" aria-modal="true" aria-label="Product photo gallery" onClick={()=>setGallery(null)}><div className="breezia-gallery" onClick={e=>e.stopPropagation()}><div className="breezia-gallery-top"><strong>Product photos · {gallery.index+1} of {gallery.images.length}</strong><button type="button" onClick={()=>setGallery(null)}>Close ×</button></div><img className="breezia-gallery-main" src={gallery.images[gallery.index]} alt={"Product photo "+(gallery.index+1)}/><div className="breezia-gallery-thumbs">{gallery.images.map((url,i)=><button type="button" className={i===gallery.index?"active":""} key={url} onClick={()=>setGallery({images:gallery.images,index:i})}><img src={url} alt={"Photo "+(i+1)}/></button>)}</div></div></div>}
  </main>{signedIn&&<KhatterBubble />}</>;
}
