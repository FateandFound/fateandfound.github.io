"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";

const categories=["Tops","Bottoms","Dresses","Knitwear","Outerwear","Shoes","Accessories"];
const conditions=["New","Excellent","Very Good","Good","Fair"];
export default function EasyModeProductUpload(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[pinVerified,setPinVerified]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 const [name,setName]=useState(""),[category,setCategory]=useState("Tops"),[brand,setBrand]=useState(""),[size,setSize]=useState(""),[condition,setCondition]=useState("Good"),[description,setDescription]=useState(""),[price,setPrice]=useState(""),[weight,setWeight]=useState("500"),[publish,setPublish]=useState(false),[files,setFiles]=useState<File[]>([]);
 useEffect(()=>{const client=supabase;if(!client){setMessage("Supabase is not configured.");setReady(true);return;}let active=true;setPinVerified(sessionStorage.getItem("ff_workspace_pin_verified")==="1");(async()=>{const {data}=await client.auth.getSession();if(data.session){const {data:ok}=await client.rpc("is_fate_found_admin");if(active)setAllowed(ok===true);}setReady(true);})();const {data:listener}=client.auth.onAuthStateChange((_e,session)=>{if(!session){setAllowed(false);return;}void client.rpc("is_fate_found_admin").then(({data})=>setAllowed(data===true));});return()=>{active=false;listener.subscription.unsubscribe();};},[]);
 async function signIn(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase)return;setBusy(true);setMessage("");try{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;const {data:ok,error:checkError}=await supabase.rpc("is_fate_found_admin");if(checkError||ok!==true)throw new Error("This account is not authorised to manage Fate & Found.");setPassword("");window.location.replace("/admin/easy-mode/");}catch(error){setMessage(error instanceof Error?error.message:"Could not sign in.");}finally{setBusy(false);}}
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase||!allowed)return;setBusy(true);setMessage("");try{
  if(!files.length)throw new Error("Please add at least one product photo.");
  const urls:string[]=[];
  for(const file of files){const ext=file.name.toLowerCase().split(".").pop()||"";if(!["jpg","jpeg","png","webp","avif"].includes(ext)||file.size>10*1024*1024)throw new Error("Use JPG, PNG, WebP or AVIF photos up to 10 MB each.");const path=crypto.randomUUID()+"-"+file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,"-");const type=ext==="jpg"||ext==="jpeg"?"image/jpeg":ext==="png"?"image/png":ext==="avif"?"image/avif":"image/webp";const {error}=await supabase.storage.from("product-images").upload(path,file,{contentType:type,upsert:false});if(error)throw error;urls.push(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl);}
  const {error}=await supabase.from("products").insert({name:name.trim(),category,brand:brand.trim()||null,size:size.trim()||null,condition,description:description.trim()||null,price:Number(price),weight_grams:Math.min(20000,Math.max(1,Math.round(Number(weight)||500))),images:urls,stock_quantity:1,stock_status:"available",is_published:publish});
  if(error)throw error;
  setMessage(publish?"Product uploaded and published on the website.":"Product uploaded as a draft. You can publish it later from Website Management.");
  setName("");setBrand("");setSize("");setCondition("Good");setDescription("");setPrice("");setWeight("500");setPublish(false);setFiles([]);
 }catch(error){setMessage("Could not upload product: "+(error instanceof Error?error.message:String(error)));}finally{setBusy(false);}}
 if(!ready)return <main className="admin-page"><p>Loading Easy Mode…</p></main>;
 if(!pinVerified)return <main className="admin-page"><section className="admin-login"><p className="eyebrow">FATE &amp; FOUND · EASY MODE</p><h1>Product <em>upload.</em></h1><p>Enter the shared PIN before opening Easy Mode.</p><a className="button dark-button" href="/admin/access/">Continue to workspace access</a></section></main>;
 if(!allowed)return <main className="admin-page" style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:20,background:"#faf7f5"}}><section className="admin-login" style={{width:"min(460px,100%)"}}><p className="eyebrow">FATE &amp; FOUND · EASY MODE</p><h1>Sign in to <em>Easy Mode.</em></h1><p>Use your own team email address and password.</p><form onSubmit={signIn} style={{display:"grid",gap:14}}><label>Email address<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button dark-button" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form>{message&&<p className="admin-message" role="alert">{message}</p>}</section></main>;
 const field={width:"100%",padding:"13px 14px",border:"1px solid #e5d8d4",background:"#fff",borderRadius:8,font:"inherit",color:"#302725"} as const;
 const label={display:"grid",gap:7,fontSize:12,color:"#725f5b"} as const;
 return <main className="admin-page" style={{minHeight:"100vh",padding:"28px 18px 70px",background:"#faf7f5"}}>
  <div style={{maxWidth:760,margin:"0 auto"}}>
   <header style={{marginBottom:24,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><p className="eyebrow" style={{margin:0}}>FATE &amp; FOUND · EASY MODE</p><a href="/admin/access/" onClick={()=>{sessionStorage.removeItem("ff_workspace_mode");sessionStorage.removeItem("ff_workspace_pin_verified");}} style={{fontSize:12,color:"#80636b",textDecoration:"none",border:"1px solid #e5d8d4",borderRadius:8,padding:"10px 13px"}}>Switch workspace</a></header>
   <section style={{background:"#fffdfc",border:"1px solid #eee2de",borderRadius:18,padding:"clamp(20px,5vw,38px)",boxShadow:"0 14px 45px #4b30300a"}}>
    <p className="eyebrow">EASY MODE · ONLINE STORE</p><h1 style={{font:"400 clamp(34px,6vw,48px) 'Playfair Display',serif",margin:"8px 0"}}>Add a <em>product.</em></h1><p style={{color:"#887976",fontSize:13,marginBottom:26}}>A simple product upload. Your item is added to the existing online shop inventory.</p>
    <form onSubmit={save} style={{display:"grid",gap:17}}>
     <label style={label}>Product name *<input style={field} value={name} onChange={e=>setName(e.target.value)} required maxLength={160} placeholder="e.g. Vintage denim jacket"/></label>
     <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
      <label style={label}>Category *<select style={field} value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
      <label style={label}>Brand<input style={field} value={brand} onChange={e=>setBrand(e.target.value)} placeholder="Brand name"/></label>
      <label style={label}>Size<input style={field} value={size} onChange={e=>setSize(e.target.value)} placeholder="e.g. M, 12, 38"/></label>
      <label style={label}>Condition<select style={field} value={condition} onChange={e=>setCondition(e.target.value)}>{conditions.map(x=><option key={x}>{x}</option>)}</select></label>
     </div>
     <label style={label}>Description<textarea style={{...field,minHeight:100,resize:"vertical"}} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the item, fit and any details."/></label>
     <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
      <label style={label}>Price (NZD) *<input style={field} type="number" min="0.01" step="0.01" required value={price} onChange={e=>setPrice(e.target.value)} placeholder="0.00"/></label>
      <label style={label}>Shipping weight (grams)<input style={field} type="number" min="1" max="20000" value={weight} onChange={e=>setWeight(e.target.value)}/></label>
     </div>
     <label style={{...label,border:"1px dashed #d9c5c5",borderRadius:12,padding:18,background:"#fffaf9"}}>Product photos *<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple required onChange={e=>setFiles(Array.from(e.target.files||[]))}/><small>JPG, PNG, WebP or AVIF · up to 10 MB each. First photo is the main image.</small>{files.length>0&&<strong>{files.length} photo(s) selected</strong>}</label>
     <label style={{display:"flex",gap:10,alignItems:"center",fontSize:13,color:"#725f5b"}}><input type="checkbox" checked={publish} onChange={e=>setPublish(e.target.checked)}/> Publish immediately on the website</label>
     <button className="button dark-button" disabled={busy} style={{padding:15,borderRadius:9}}>{busy?"Uploading product…":"Upload product"}</button>
    </form>
    {message&&<p className="admin-message" role="status" style={{marginTop:18}}>{message}</p>}
   </section>
  </div>
 </main>;
}
