"use client";
import {useCallback,useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
type Enquiry={id:string;enquiry_type:string;customer_name:string;customer_email:string;message:string;status:"new"|"in_progress"|"resolved";created_at:string};
const label=(s:string)=>s==="in_progress"?"In progress":s.charAt(0).toUpperCase()+s.slice(1);
const dateLabel=(s:string)=>new Intl.DateTimeFormat("en-NZ",{timeZone:"Pacific/Auckland",dateStyle:"medium",timeStyle:"short"}).format(new Date(s));
export default function EnquiriesAdmin(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[items,setItems]=useState<Enquiry[]>([]),[filter,setFilter]=useState("active"),[category,setCategory]=useState<"customer"|"partnership">("customer"),[message,setMessage]=useState(""),[busy,setBusy]=useState("");
 const load=useCallback(async()=>{if(!supabase)return;const {data,error}=await supabase.from("customer_enquiries").select("id,enquiry_type,customer_name,customer_email,message,status,created_at").order("created_at",{ascending:false});if(error)setMessage(error.message);else setItems((data||[]) as Enquiry[]);},[]);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get("type")==="partnership")setCategory("partnership");},[]);
 useEffect(()=>{(async()=>{if(!supabase){setReady(true);return;}const {data}=await supabase.auth.getSession();if(data.session){const {data:ok,error}=await supabase.rpc("is_fate_found_admin");if(error)setMessage(error.message);if(ok===true){setAllowed(true);await load();}}setReady(true);})();},[load]);
 async function updateStatus(item:Enquiry,status:Enquiry["status"]){if(!supabase)return;setBusy(item.id);setMessage("");const {error}=await supabase.from("customer_enquiries").update({status,updated_at:new Date().toISOString()}).eq("id",item.id);if(error)setMessage(error.message);else{setMessage("Enquiry status updated.");await load();}setBusy("");}
 const isPartnership=(item:Enquiry)=>/partnership|collaboration/i.test(item.enquiry_type||"");
 const categoryItems=items.filter(item=>category==="partnership"?isPartnership(item):!isPartnership(item));
 const shown=filter==="active"?categoryItems.filter(x=>x.status!=="resolved"):filter==="all"?categoryItems:categoryItems.filter(x=>x.status==="resolved");
 const pageTitle=category==="partnership"?"Business Collaborations":"Customer enquiries";
 if(!ready)return <main className="admin-page"><p>Loading enquiries…</p></main>;
 if(!allowed)return <main className="admin-page"><section className="admin-login"><h1>Customer enquiries</h1><p>{message||"Sign in through the main admin dashboard first."}</p><a className="button dark-button" href="/admin/">Go to admin dashboard</a></section></main>;
 return <main className="admin-page admin-orders-page"><div className="admin-top"><a href="/admin/">← Dashboard</a><span>FATE &amp; FOUND · {category==="partnership"?"BUSINESS COLLABORATIONS":"CUSTOMER ENQUIRIES"}</span><button className="text-button" onClick={()=>void load()}>Refresh ↻</button></div>
 <div className="admin-page-intro"><p className="eyebrow">{category==="partnership"?"PARTNERSHIPS & COLLABORATIONS":"CUSTOMER CARE"}</p><h1>{category==="partnership"?<>Business <em>Collaborations.</em></>:<>Customer <em>enquiries.</em></>}</h1><p>{category==="partnership"?"Partnership proposals submitted through the Fate & Found website, kept separate from everyday customer messages.":"Everyday customer messages submitted through the website. Resolved enquiries stay here and can be viewed at any time."}</p></div>
 {message&&<p className="admin-message" role="status">{message}</p>}
 <div className="admin-order-summary"><span>{categoryItems.length} total {category==="partnership"?"collaboration":"customer"} enquiries</span><span>{categoryItems.filter(x=>x.status==="new").length} new</span><span>{categoryItems.filter(x=>x.status==="in_progress").length} in progress</span><span>{categoryItems.filter(x=>x.status==="resolved").length} resolved</span></div>
 <div className="admin-analytics-controls"><label>VIEW ENQUIRIES<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="active">Active enquiries</option><option value="resolved">Resolved enquiries</option><option value="all">All enquiries</option></select></label><span>All records remain in this workspace · New Zealand time</span></div>
 {shown.length===0?<section className="admin-empty-state"><span>F&amp;F</span><h2>{categoryItems.length===0?(category==="partnership"?"No collaboration enquiries yet.":"No customer enquiries yet."):filter==="active"?"No active enquiries.":"No enquiries in this view."}</h2><p>Change the view above to include resolved enquiries or all records.</p></section>:
 <div className="admin-enquiry-list">{shown.map(item=><article className="admin-enquiry-card" key={item.id}>
 <header><div><span className="admin-order-number">{item.enquiry_type}</span><small>Received {dateLabel(item.created_at)}</small></div><span className="admin-enquiry-status">{label(item.status)}</span></header>
 <div className="admin-enquiry-customer"><strong>{item.customer_name}</strong><a href={"mailto:"+item.customer_email}>{item.customer_email}</a></div>
 <div className="admin-enquiry-message">{item.message}</div>
 <div className="admin-enquiry-controls"><label>ENQUIRY STATUS<select value={item.status} disabled={busy===item.id} onChange={e=>void updateStatus(item,e.target.value as Enquiry["status"])}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label><a className="text-button" href={"mailto:"+item.customer_email+"?subject="+encodeURIComponent("Re: Fate & Found enquiry — "+item.enquiry_type)}>Reply by email ↗</a></div>
 </article>)}</div>}
 <p className="admin-dashboard-foot">CUSTOMER CARE · PRIVATE ENQUIRY RECORDS</p></main>;
}
