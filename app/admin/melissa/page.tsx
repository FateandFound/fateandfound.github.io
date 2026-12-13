"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import MelissaAssistant from "../MelissaAssistant";
export default function MelissaPage(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false);
 useEffect(()=>{
  const client=supabase;let live=true;
  if(!client){setReady(true);return()=>{live=false;};}
  async function check(){
   const {data:{session}}=await client.auth.getSession();
   if(!session){if(live){setAllowed(false);setReady(true);}return;}
   const {data,error}=await client.rpc("is_fate_found_admin");
   if(live){setAllowed(!error&&data===true);setReady(true);}
  }
  void check();
  const {data:{subscription}}=client.auth.onAuthStateChange(()=>{void check();});
  return()=>{live=false;subscription.unsubscribe();};
 },[]);
 if(!ready)return <main style={{padding:32}}>Loading Melissa…</main>;
 if(!allowed)return <main style={{padding:32}}><h1>Melissa</h1><p>Sign in with an authorised admin account to use Melissa.</p><a href="/admin/">Return to admin</a></main>;
 return <MelissaAssistant fullPage/>;
}
