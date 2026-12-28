"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
import {supabase} from "@/lib/supabase";
import KhatterBubble from "./KhatterBubble";
import MelissaAssistant from "./MelissaAssistant";

const workspaceGroups=[
 {label:"HOME",items:[{label:"Quick Access",href:"/admin/",icon:"⌂"}]},
 {label:"STORE",items:[
  {label:"Website Management",href:"/admin/website-management/",icon:"◎"},
  {label:"In-store Management",href:"/admin/in-store-management/",icon:"▣"}
 ]},
 {label:"OPERATIONS",items:[
  {label:"Shipping & Fulfilment",href:"/admin/shipping-fulfilment/",icon:"↗"},
  {label:"Finance & Tax",href:"/admin/finance-tax/",icon:"＄"},
  {label:"Sellers & Swaps",href:"/admin/sellers-swaps-hub/",icon:"⇄"}
 ]},
 {label:"GROWTH & INSIGHTS",items:[
  {label:"Social Media Studio",href:"/admin/social-media-studio/",icon:"✳"},
  {label:"Reports & Analytics",href:"/admin/reports-hub/",icon:"▥"}
 ]},
 {label:"ADMINISTRATION",items:[
  {label:"Business Systems",href:"/admin/business-systems/",icon:"◇"},
  {label:"Team & Administration",href:"/admin/team-hub/",icon:"♙"},
  {label:"Enquiries & Support",href:"/admin/support-hub/",icon:"✉"}
 ]}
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
 const [mobileOpen,setMobileOpen]=useState(false);
 useEffect(()=>{setMobileOpen(false);},[pathname]);
 const currentPath=pathname.endsWith("/")?pathname:pathname+"/";
 const allLinks=workspaceGroups.flatMap(group=>group.items);
 const exact=allLinks.find(link=>link.href!=="/admin/"&&currentPath.startsWith(link.href));
 const grouped=allLinks.find(link=>link.href!=="/admin/"&&routeGroups[link.href]?.some(route=>currentPath.startsWith(route)));
 const activeHref=exact?.href||grouped?.href||(currentPath==="/admin/"?"/admin/":undefined);
 return <aside className={`admin-shared-sidebar${mobileOpen?" mobile-menu-open":""}`}>
  <div className="admin-mobile-sidebar-bar"><a className="admin-shared-brand" href="/admin/"><span>F&amp;F</span><strong>Fate &amp; Found</strong></a><button type="button" className="admin-mobile-menu-toggle" aria-expanded={mobileOpen} aria-controls="admin-mobile-navigation" onClick={()=>setMobileOpen(value=>!value)}><span>{mobileOpen?"Close":"Menu"}</span><span aria-hidden="true">{mobileOpen?"×":"☰"}</span></button></div>
  <nav id="admin-mobile-navigation" className="admin-sidebar-navigation" aria-label="Dashboard workspace" onClick={event=>{if((event.target as HTMLElement).closest("a"))setMobileOpen(false);}}>
   {workspaceGroups.map(group=>{
    const activeGroup=group.items.some(link=>activeHref===link.href);
    const links=<div className="admin-sidebar-group-links">
     {group.items.map(link=>{
      const active=activeHref===link.href;
      return <a key={link.href} href={link.href} className={active?"active":""} aria-current={active?"page":undefined}>
       <span className="admin-sidebar-icon" aria-hidden="true">{link.icon}</span><span className="admin-sidebar-link-label">{link.label}</span>
      </a>;
     })}
    </div>;
    if(group.label==="HOME")return <section className="admin-sidebar-group" key={group.label}>
     <p className="admin-shared-label">{group.label}</p>{links}
    </section>;
    return <details className="admin-sidebar-group admin-sidebar-dropdown" key={group.label} open={activeGroup}>
     <summary className="admin-sidebar-dropdown-trigger"><span>{group.label}</span><span className="admin-sidebar-chevron" aria-hidden="true">⌄</span></summary>
     {links}
    </details>;
   })}
  </nav>
  <a className="admin-shared-store-link" href="/">View storefront <span aria-hidden="true">↗</span></a>
 </aside>;
}
export default function AdminLayout({children}:{children:ReactNode}){
  useEffect(()=>{
  const previous=Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')).map(link=>({rel:link.rel,type:link.type,href:link.href}));
  document.querySelectorAll('link[rel~="icon"]').forEach(link=>link.remove());
  const icon=document.createElement("link");icon.rel="icon";icon.type="image/svg+xml";icon.href="/brand-icons/main-dashboard.svg";document.head.appendChild(icon);
  return()=>{icon.remove();previous.forEach(item=>{const link=document.createElement("link");link.rel=item.rel;link.type=item.type;link.href=item.href;document.head.appendChild(link);});};
 },[]);
 const pathname=usePathname()||"/admin/";
 const normalizedPath=pathname.endsWith("/")?pathname:pathname+"/";
 const [hasSession,setHasSession]=useState(false);
 useEffect(()=>{
  const client=supabase;if(!client)return;
  let alive=true;
  let verification=0;
  const syncSession=(session:{user?:{id:string;email?:string}|null}|null)=>{
   const current=++verification;
   if(!session?.user){if(alive)setHasSession(false);return;}
   // Defer the RPC until the auth-state callback has released Supabase's auth lock.
   window.setTimeout(()=>{
    void client.rpc("is_fate_found_admin").then(({data,error})=>{
     if(alive&&current===verification)setHasSession(!error&&data===true);
    });
   },0);
  };
  const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>syncSession(session));
  void client.auth.getSession().then(({data})=>syncSession(data.session));
  return()=>{alive=false;verification++;subscription.unsubscribe();};
 },[]);
 return <>{hasSession?<div className="admin-shared-shell"><AdminSidebar/><div className="admin-shared-content" key={normalizedPath}>{children}</div></div>:children}{hasSession&&<><KhatterBubble /><MelissaAssistant /></>}</>;
}