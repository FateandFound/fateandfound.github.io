"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {supabase} from "@/lib/supabase";
type Message={id:number;role:"assistant"|"user";text:string;links?:{label:string;href:string}[]};
const pages=[
 {label:"Dashboard overview",href:"/admin/",terms:["dashboard","overview","quick access","home"]},
 {label:"Website Management",href:"/admin/website-management/",terms:["website","online shop","website management"]},
 {label:"Online product inventory",href:"/admin/products/",terms:["product","inventory","stock","sku","barcode","listing","online stock"]},
 {label:"Orders",href:"/admin/orders/",terms:["order","orders","checkout","purchase"]},
 {label:"Customers",href:"/admin/customers/",terms:["customer","customers","buyer"]},
 {label:"Returns",href:"/admin/returns/",terms:["return","refund","exchange"]},
 {label:"Swap Shop inventory",href:"/admin/swap-shop-inventory/",terms:["swap shop","swap inventory","swaps stock"]},
 {label:"In-store Management",href:"/admin/in-store-management/",terms:["in store","physical store","store operations"]},
 {label:"Finance & Tax",href:"/admin/finance-tax/",terms:["finance","tax","expense","receipt","income","payout","reconciliation"]},
 {label:"Shipping & Fulfilment",href:"/admin/shipping-fulfilment/",terms:["shipping","postage","dispatch","fulfilment","delivery"]},
 {label:"Marketing",href:"/admin/marketing-hub/",terms:["marketing","newsletter","campaign","email"]},
 {label:"Reports & Analytics",href:"/admin/reports-hub/",terms:["report","analytics","sales","performance"]},
 {label:"Team & Administration",href:"/admin/team-hub/",terms:["team","staff","permissions","admin","account","login"]},
 {label:"Khatter team messages",href:"/admin/team/",terms:["khatter","message","messages","chat","call"]},
 {label:"Documents & Workspace",href:"/admin/documents/",terms:["document","workspace","file","policy"]},
 {label:"Enquiries & Support",href:"/admin/support-hub/",terms:["enquiry","enquiries","support","help customer"]}
];
function answerFor(question:string,path:string){
 const q=question.toLowerCase();
 const matches=pages.filter(p=>p.terms.some(t=>q.includes(t)));
 const links=matches.slice(0,3).map(p=>({label:p.label,href:p.href}));
 if(/where|find|open|go to|take me|navigate/.test(q)&&links.length)return {text:"These dashboard areas match your request. Open the relevant section below.",links};
 if(/swap shop/.test(q))return {text:"Swap Shop stock is managed separately from the online product inventory. Use the Swap Shop inventory page for physical swap stock; use Online product inventory for website products. Melissa will not merge or move stock between them.",links:[{label:"Swap Shop inventory",href:"/admin/swap-shop-inventory/"},{label:"Online product inventory",href:"/admin/products/"}]};
 if(/product|inventory|stock|sku|barcode/.test(q))return {text:"The online product inventory is where website listings and stock details are managed. Keep Swap Shop stock separate. Check product details, images, price and quantity before publishing. Review drafts before they go live.",links:[{label:"Online product inventory",href:"/admin/products/"},{label:"Swap Shop inventory",href:"/admin/swap-shop-inventory/"}]};
 if(/order|checkout|payment|stripe|refund/.test(q))return {text:"For customer purchases, start in Orders. Refund and payment reconciliation records may also appear in Finance & Tax. Do not change live Stripe settings unless you intend to change real payment processing.",links:[{label:"Orders",href:"/admin/orders/"},{label:"Finance & Tax",href:"/admin/finance-tax/"}]};
 if(/shipping|postage|dispatch|delivery/.test(q))return {text:"Shipping & Fulfilment is the dashboard area for dispatch and delivery workflows. Check the order address, shipping method and parcel details before marking an order as fulfilled.",links:[{label:"Shipping & Fulfilment",href:"/admin/shipping-fulfilment/"},{label:"Orders",href:"/admin/orders/"}]};
 if(/finance|tax|expense|receipt|income|payout/.test(q))return {text:"Use Finance & Tax for business income, expenses, receipts and reconciliation. Keep source receipts and transaction references with each record, and verify totals against the relevant bank or payment statement.",links:[{label:"Finance & Tax",href:"/admin/finance-tax/"},{label:"Reports & Analytics",href:"/admin/reports-hub/"}]};
 if(/customer|enquir|support|newsletter|marketing/.test(q))return {text:"Customer enquiries and support are managed separately from marketing communications. Use Enquiries & Support for service conversations and Marketing for newsletters and campaigns.",links:[{label:"Enquiries & Support",href:"/admin/support-hub/"},{label:"Marketing",href:"/admin/marketing-hub/"},{label:"Customers",href:"/admin/customers/"}]};
 if(/team|staff|permission|login|account|khatter|message/.test(q))return {text:"Team & Administration contains team access and account tools. Khatter is the internal team messaging area. Only grant access that a team member needs for their role.",links:[{label:"Team & Administration",href:"/admin/team-hub/"},{label:"Open Khatter",href:"/admin/team/"}]};
 if(/report|analytics|sales|performance/.test(q))return {text:"Reports & Analytics is the starting point for sales, stock and business performance reporting. Compare the report date range with the same period in your source records.",links:[{label:"Reports & Analytics",href:"/admin/reports-hub/"},{label:"Finance & Tax",href:"/admin/finance-tax/"}]};
 const current=pages.find(p=>path.startsWith(p.href)&&p.href!=="/admin/");
 return {text:current?("You're currently in "+current.label+". I can guide you around the dashboard, explain workflows and point you to the right section. I cannot change records or perform actions on your behalf yet."):"I can help you find dashboard sections and explain the main Fate & Found workflows. Ask me where to manage products, orders, customers, Swap Shop stock, finance, shipping, reports or team access. I can guide you, but I cannot edit records or perform actions yet.",links:[{label:"Dashboard overview",href:"/admin/"},{label:"Online product inventory",href:"/admin/products/"},{label:"Swap Shop inventory",href:"/admin/swap-shop-inventory/"}]};
}
export default function MelissaAssistant({fullPage=false}:{fullPage?:boolean}){
 const pathname=usePathname()||"/admin/";
 const [authorized,setAuthorized]=useState(fullPage),[open,setOpen]=useState(fullPage),[draft,setDraft]=useState("");
 const [assistantEnabled,setAssistantEnabled]=useState(true),[liveInsights,setLiveInsights]=useState(true),[taskAssistance,setTaskAssistance]=useState(true),[productAssistance,setProductAssistance]=useState(true),[customerSupportAssistance,setCustomerSupportAssistance]=useState(true);
 const [messages,setMessages]=useState<Message[]>([{id:1,role:"assistant",text:"Hi, I'm Melissa. I can help you navigate the Fate & Found dashboard, explain where things are and guide you through common workflows. What do you need help with?"}]);
 const endRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{const client=supabase;if(fullPage||!client)return;let live=true;const verify=async(hasSession:boolean)=>{if(!hasSession){if(live)setAuthorized(false);return;}const {data,error}=await client.rpc("is_fate_found_admin");if(live)setAuthorized(!error&&data===true);};void client.auth.getSession().then(({data})=>verify(!!data.session));const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>void verify(!!session));return()=>{live=false;subscription.unsubscribe();};},[fullPage]);
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener("ff:open-khatter",close);return()=>window.removeEventListener("ff:open-khatter",close);},[]);
 useEffect(()=>{const client=supabase;if(!client)return;let live=true;void client.from("melissa_settings").select("assistant_enabled,live_data_insights,task_assistance,product_assistance,customer_support_assistance,welcome_message").eq("id",true).maybeSingle().then(({data})=>{if(!live||!data)return;setAssistantEnabled(data.assistant_enabled);setLiveInsights(data.live_data_insights);setTaskAssistance(data.task_assistance);setProductAssistance(data.product_assistance);setCustomerSupportAssistance(data.customer_support_assistance);if(data.welcome_message)setMessages([{id:1,role:"assistant",text:data.welcome_message}]);});return()=>{live=false;};},[]);
 useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"});},[messages,open]);
 async function send(text=draft){const value=text.trim();if(!value)return;setDraft("");const userId=Date.now();setMessages(old=>[...old,{id:userId,role:"user",text:value}]);let response=answerFor(value,pathname);const client=supabase;const q=value.toLowerCase();if(!productAssistance&&/(product|inventory|stock|sku|barcode)/.test(q))response={text:"Product assistance is currently disabled in Melissa management. You can enable it there or open the online inventory directly.",links:[{label:"Melissa management",href:"/admin/melissa-management/"},{label:"Online product inventory",href:"/admin/products/"}]};if(!customerSupportAssistance&&/(customer|enquir|support|newsletter)/.test(q))response={text:"Customer support assistance is currently disabled in Melissa management. You can enable it there or open the support workspace directly.",links:[{label:"Customer enquiries",href:"/admin/enquiries/"}]};
  if(client&&liveInsights&&/(how many|how much|count|overview|summary|status|what needs attention|outstanding)/.test(q)){
   const [products,published,orders,activeOrders,enquiries,tasks,swaps]=await Promise.all([
    client.from("products").select("id",{count:"exact",head:true}).is("archived_at",null),
    client.from("products").select("id",{count:"exact",head:true}).eq("is_published",true).is("archived_at",null),
    client.from("orders").select("id",{count:"exact",head:true}),
    client.from("orders").select("id",{count:"exact",head:true}).in("order_status",["awaiting_payment","processing","ready_for_collection"]),
    client.from("customer_enquiries").select("id",{count:"exact",head:true}).in("status",["new","in_progress"]),
    client.from("daily_operations_tasks").select("id",{count:"exact",head:true}).neq("status","completed"),
    client.from("swap_shop_inventory").select("id",{count:"exact",head:true})
   ]);
   response={text:"Here is the current read-only snapshot from your dashboard:\n• Online products: "+(products.count??"unavailable")+" ("+(published.count??"unavailable")+" published)\n• Orders: "+(orders.count??"unavailable")+" ("+(activeOrders.count??"unavailable")+" active)\n• Customer enquiries needing attention: "+(enquiries.count??"unavailable")+"\n• Outstanding daily tasks: "+(tasks.count??"unavailable")+"\n• Swap Shop items: "+(swaps.count??"unavailable")+" (kept separate from online products).",links:[{label:"Reports & Analytics",href:"/admin/reports-hub/"},{label:"Online product inventory",href:"/admin/products/"},{label:"Swap Shop inventory",href:"/admin/swap-shop-inventory/"}]};
   const {data:{user}}=await client.auth.getUser();await client.from("melissa_activity_log").insert({event_type:"insight_viewed",summary:"Viewed a live dashboard overview.",area:"business overview",created_by:user?.id||null});
  }else if(client&&taskAssistance&&/(task|to do|todo|checklist|remind)/.test(q)){
   response={text:"I can help prepare an operational checklist, but I will not create or assign tasks without your confirmation. Start with: review new orders; check customer enquiries; check low stock and incomplete listings; review dispatches; update daily operations; reconcile finance records. You can manage the task list in Daily Operations.",links:[{label:"Daily Operations",href:"/admin/daily-operations/"},{label:"Orders",href:"/admin/orders/"},{label:"Customer enquiries",href:"/admin/enquiries/"}]};
  }
  setMessages(old=>[...old,{id:userId+1,role:"assistant",text:response.text,links:response.links}]);
  if(client){const {data:{user}}=await client.auth.getUser();await client.from("melissa_activity_log").insert({event_type:"navigation_help",summary:"Requested dashboard guidance.",area:pathname,created_by:user?.id||null});}
 }
 const suggestions=["Where do I manage products?","How is Swap Shop stock kept separate?","Where can I find orders and refunds?","How do I record an expense?"];
 const panel=<section className={fullPage?"melissa-assistant-full":"melissa-assistant-panel"} aria-label="Melissa dashboard assistant">
  {!fullPage&&<header><div><strong>Melissa</strong><small>Fate &amp; Found dashboard assistant</small></div><button type="button" onClick={()=>setOpen(false)} aria-label="Close Melissa">×</button></header>}
  {fullPage&&<div className="melissa-assistant-full-heading"><p>FATE &amp; FOUND · DASHBOARD ASSISTANT</p><h1>Melissa</h1><span>Ask for help with any area of your dashboard.</span></div>}
  <div className="melissa-assistant-messages">{messages.map(m=><article key={m.id} className={m.role==="user"?"melissa-user-message":"melissa-bot-message"}><p>{m.text}</p>{m.links&&m.links.length>0&&<nav>{m.links.map(l=><a key={l.href} href={l.href}>{l.label} ↗</a>)}</nav>}</article>)}<div ref={endRef}/></div>
  {messages.length===1&&<div className="melissa-assistant-suggestions">{suggestions.map(s=><button key={s} type="button" onClick={()=>send(s)}>{s}</button>)}</div>}
  <form className="melissa-assistant-form" onSubmit={e=>{e.preventDefault();send();}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask Melissa for dashboard help…" aria-label="Ask Melissa"/><button type="submit" disabled={!draft.trim()}>Send</button></form>
  <footer>Connected dashboard guidance · Read-only insights · Changes require approval</footer>
 </section>;
 if(!authorized||(!fullPage&&!assistantEnabled))return null;
 if(fullPage)return <main className="melissa-assistant-page">{panel}</main>;
 return <div className="melissa-assistant-widget">{open&&panel}<button className="melissa-assistant-bubble" type="button" onClick={()=>setOpen(v=>{const next=!v;if(next)window.dispatchEvent(new Event("ff:open-melissa"));return next;})} aria-label={open?"Close Melissa assistant":"Open Melissa assistant"}><span>✧</span><b>Melissa</b></button></div>;
}
