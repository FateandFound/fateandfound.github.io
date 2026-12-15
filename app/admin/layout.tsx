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
 const currentPath=pathname.endsWith("/")?pathname:pathname+"/";
 const allLinks=workspaceGroups.flatMap(group=>group.items);
 const exact=allLinks.find(link=>link.href!=="/admin/"&&currentPath.startsWith(link.href));
 const grouped=allLinks.find(link=>link.href!=="/admin/"&&routeGroups[link.href]?.some(route=>currentPath.startsWith(route)));
 const activeHref=exact?.href||grouped?.href||(currentPath==="/admin/"?"/admin/":undefined);
 return <aside className="admin-shared-sidebar">
  <a className="admin-shared-brand" href="/admin/"><span>F&amp;F</span><strong>Fate &amp; Found</strong></a>
  <nav className="admin-sidebar-navigation" aria-label="Dashboard workspace">
   {workspaceGroups.map(group=><section className="admin-sidebar-group" key={group.label}>
    <p className="admin-shared-label">{group.label}</p>
    <div className="admin-sidebar-group-links">
     {group.items.map(link=>{
      const active=activeHref===link.href;
      return <a key={link.href} href={link.href} className={active?"active":""} aria-current={active?"page":undefined}>
       <span className="admin-sidebar-icon" aria-hidden="true">{link.icon}</span><span className="admin-sidebar-link-label">{link.label}</span>
      </a>;
     })}
    </div>
   </section>)}
  </nav>
  <a className="admin-shared-store-link" href="/">View storefront <span aria-hidden="true">↗</span></a>
 </aside>;
}
export default function AdminLayout({children}:{children:ReactNode}){
 const pathname=usePathname()||"/admin/";
 const normalizedPath=pathname.endsWith("/")?pathname:pathname+"/";
 const [adminAllowed,setAdminAllowed]=useState(false);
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
 return <>{adminAllowed?<div className="admin-shared-shell"><AdminSidebar/><div className="admin-shared-content" key={normalizedPath}>{children}</div></div>:children}{adminAllowed&&<><KhatterBubble /><MelissaAssistant /></>}</>;
}