"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
import {supabase} from "@/lib/supabase";
import KhatterBubble from "./KhatterBubble";
import MelissaAssistant from "./MelissaAssistant";
import "./easy-mode.css";

const workspaceLinks=[
 {label:"Quick Access",href:"/admin/",icon:"⌂"},
 {label:"Website Management",href:"/admin/website-management/",icon:"◎"},
 {label:"In-store Management",href:"/admin/in-store-management/",icon:"▣"},
 {label:"Finance & Tax",href:"/admin/finance-tax/",icon:"＄"},
 {label:"Business Systems",href:"/admin/business-systems/",icon:"◇"},
 {label:"Shipping & Fulfilment",href:"/admin/shipping-fulfilment/",icon:"↗"},
 {label:"Sellers & Swaps",href:"/admin/sellers-swaps-hub/",icon:"⇄"},
 {label:"Marketing",href:"/admin/marketing-hub/",icon:"✳"},
 {label:"Reports & Analytics",href:"/admin/reports-hub/",icon:"▥"},
 {label:"Team & Administration",href:"/admin/team-hub/",icon:"♙"},
 {label:"Enquiries & Support",href:"/admin/support-hub/",icon:"✉"}
];
const routeGroups:Record<string,string[]>={
 "/admin/website-management/":["/admin/products/","/admin/orders/","/admin/customers/","/admin/returns/","/admin/reviews/","/admin/guides/","/admin/experience/","/admin/newsletter/","/admin/style-archive/","/admin/enquiries/"],
 "/admin/in-store-management/":["/admin/intake/","/admin/products/","/admin/swap-shop-inventory/","/admin/returns/","/admin/customers/","/admin/shipping/"],
 "/admin/finance-tax/":["/admin/finance/","/admin/finance/reconciliation/","/admin/analytics/"],
 "/admin/business-systems/":["/admin/documents/","/admin/persistence-audit/","/admin/team/","/admin/account/","/admin/login-history/"],
 "/admin/shipping-fulfilment/":["/admin/shipping/","/admin/orders/","/admin/returns/"],
 "/admin/sellers-swaps-hub/":["/admin/sellers-swaps/","/admin/intake/","/admin/swap-shop-inventory/"],
 "/admin/marketing-hub/":["/admin/newsletter/","/admin/style-archive/","/admin/notifications/","/admin/analytics/"],
 "/admin/reports-hub/":["/admin/analytics/","/admin/finance/","/admin/finance/reconciliation/","/admin/orders/","/admin/products/","/admin/swap-shop-inventory/"],
 "/admin/team-hub/":["/admin/team/","/admin/account/","/admin/login-history/","/admin/notifications/","/admin/persistence-audit/"],
 "/admin/support-hub/":["/admin/enquiries/","/admin/customers/","/admin/notifications/"]
};
function AdminSidebar(){
 const pathname=usePathname()||"/admin/";
 const currentPath=pathname.endsWith("/")?pathname:pathname+"/";
 return <aside className="admin-shared-sidebar">
  <a className="admin-shared-brand" href="/admin/"><span>F&amp;F</span><strong>Fate &amp; Found</strong></a>
  <p className="admin-shared-label">WORKSPACE</p>
  <nav aria-label="Dashboard workspace">
   {workspaceLinks.map(link=>{
    const active=currentPath===link.href||(link.href!=="/admin/"&&(currentPath.startsWith(link.href)||routeGroups[link.href]?.some(route=>currentPath.startsWith(route))));
    return <span className="admin-shared-nav-item" key={link.href}>
     {link.label==="Team & Administration"&&<span className="admin-shared-divider" aria-hidden="true"/>}
     <a href={link.href} className={active?"active":""} aria-current={active?"page":undefined}><span>{link.icon}</span>{link.label}</a>
    </span>;
   })}
  </nav>
  <a className="admin-shared-store-link" href="/">View storefront ↗</a>
 </aside>;
}
export default function AdminLayout({children}:{children:ReactNode}){
 const pathname=usePathname()||"/admin/";
 const normalizedPath=pathname.endsWith("/")?pathname:pathname+"/";
 const standaloneWorkspace=normalizedPath==="/admin/access/";
 useEffect(()=>{const path=normalizedPath;if(path==="/admin/access/"||path==="/admin/account/"||sessionStorage.getItem("ff_workspace_pin_verified")==="1")return;const client=supabase;if(path==="/admin/"&&client){let active=true;const check=async(session:any)=>{if(active&&session)window.location.replace("/admin/access/");};void client.auth.getSession().then(({data})=>check(data.session));const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{void check(session);});return()=>{active=false;subscription.unsubscribe();};}window.location.replace("/admin/access/");},[normalizedPath]);

 const [adminAllowed,setAdminAllowed]=useState(false);
 const [easyWorkspace,setEasyWorkspace]=useState(false);
 useEffect(()=>{const sync=()=>setEasyWorkspace(sessionStorage.getItem("ff_workspace_mode")==="easy");sync();window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);},[normalizedPath]);
 useEffect(()=>{
  const client=supabase;if(!client)return;
  let alive=true;
  const verify=async(userId:string|null)=>{
   if(!userId){if(alive)setAdminAllowed(false);return;}
   const {data,error}=await client.rpc("is_fate_found_admin");
   if(alive)setAdminAllowed(!error&&data===true);
  };
  const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{void verify(session?.user.id||null);});
  void client.auth.getSession().then(({data})=>verify(data.session?.user.id||null));
  let timer:ReturnType<typeof setInterval>|null=null;
  let currentUser="";
  const stop=()=>{if(timer){clearInterval(timer);timer=null;}currentUser="";};
  const start=(userId:string,email:string)=>{
   if(currentUser===userId&&timer)return;
   stop();currentUser=userId;
   const heartbeat=async()=>{
    const {data:latest}=await client.from("admin_login_history").select("id").eq("user_id",userId).order("logged_in_at",{ascending:false}).limit(1).maybeSingle();
    if(latest)await client.from("admin_login_history").update({last_seen_at:new Date().toISOString()}).eq("id",latest.id).eq("user_id",userId);
    else await client.from("admin_login_history").insert({user_id:userId,email,last_seen_at:new Date().toISOString()});
   };
   void heartbeat();timer=setInterval(()=>void heartbeat(),30000);
  };
  const {data:{subscription:heartbeatSubscription}}=client.auth.onAuthStateChange((_event,session)=>{
   if(session?.user)start(session.user.id,session.user.email||"");else stop();
  });
  void client.auth.getSession().then(({data})=>{if(data.session?.user)start(data.session.user.id,data.session.user.email||"");});
  return()=>{alive=false;stop();subscription.unsubscribe();heartbeatSubscription.unsubscribe();};
 },[]);
 return <>{standaloneWorkspace?(<>{children}</>):easyWorkspace&&normalizedPath==="/admin/easy-mode/"?(<div className="admin-easy-shell"><header className="admin-easy-header"><a className="admin-shared-brand" href="/admin/easy-mode/"><span>F&amp;F</span><strong>Fate &amp; Found</strong></a><a className="admin-easy-switch" href="/admin/access/" onClick={()=>{sessionStorage.removeItem("ff_workspace_mode");sessionStorage.removeItem("ff_workspace_pin_verified");}}>Switch workspace</a></header><nav className="admin-easy-nav" aria-label="Easy Mode tools"><a className="active" href="/admin/easy-mode/"><span>01</span><strong>Product Upload</strong><small>Add new products and photos</small></a><a href="/admin/products/"><span>02</span><strong>Product Inventory</strong><small>View and manage online products</small></a></nav><div className="admin-easy-content">{children}</div><KhatterBubble /></div>):easyWorkspace&&(normalizedPath==="/admin/easy-mode/"||normalizedPath==="/admin/products/")?<div className="admin-easy-shell"><header className="admin-easy-header"><a className="admin-shared-brand" href="/admin/easy-mode/"><span>F&amp;F</span><strong>Fate &amp; Found</strong></a><a className="admin-easy-switch" href="/admin/access/" onClick={()=>{sessionStorage.removeItem("ff_workspace_mode");sessionStorage.removeItem("ff_workspace_pin_verified");}}>Switch workspace</a></header><nav className="admin-easy-nav" aria-label="Easy Mode tools"><a className={normalizedPath==="/admin/easy-mode/"?"active":""} href="/admin/easy-mode/"><span>01</span><strong>Product Upload</strong><small>Add new products and photos</small></a><a className={normalizedPath==="/admin/products/"?"active":""} href="/admin/products/"><span>02</span><strong>Product Inventory</strong><small>View and manage online products</small></a></nav><div className="admin-easy-content">{children}</div></div>:<>{adminAllowed?<div className="admin-shared-shell"><AdminSidebar/><div className="admin-shared-content">{children}</div></div>:children}<KhatterBubble /><MelissaAssistant /></>}</>;
}
