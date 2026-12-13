"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import MelissaAssistant from "../MelissaAssistant";
export default function MelissaPage(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false);
 useEffect(()=>{let live=true;async function check(){if(!supabase){if(live)setReady(true);return;}const {data:{session}}=await supabase.auth.getSession();if(!session){if(live)setReady(true);return;}const {data,error}=await supabase.rpc("is_fate_found_admin");if(live){setAllowed(!error&&data===true);setReady(true);}}void check();const {data:{subscription}}=supabase?.auth.onAuthStateChange(()=>{void check();})||{subscription:{unsubscribe(){}}};return()=>{live=false;subscription.unsubscribe();};},[]);
 if(!ready)return <main style={{padding:32}}>Loading Melissa…</main>;
 if(!allowed)return <main style={{padding:32}}><h1>Melissa</h1><p>Sign in with an authorised admin account to use Melissa.</p><a href="/admin/">Return to admin</a></main>;
 return <MelissaAssistant fullPage/>;
}
