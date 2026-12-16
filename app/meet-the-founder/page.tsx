"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
type Section={id:string;title:string;body:string};
type OwnerStory={name:string;title:string;photo:string;sections:Section[]};
export default function MeetTheFounderPage(){
 const [story,setStory]=useState<OwnerStory|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{
  if(!supabase){setLoading(false);return;}
  supabase.from("founder_story").select("content,is_published").eq("id",1).eq("is_published",true).maybeSingle().then(({data})=>{
   if(data?.content){const c=data.content;const o=c.owner_story||{name:c.founder_name||"",title:c.founder_title||"Founder & Owner of Fate & Found",photo:c.founder_photo||"",sections:c.sections||[]};if(typeof c.owner_story_published!=="boolean"||c.owner_story_published)setStory(o);}
   setLoading(false);
  });
 },[]);
 useEffect(()=>{
  if(loading)return;
  const nodes=document.querySelectorAll(".founder-reveal");
  if(!("IntersectionObserver" in window)){nodes.forEach(n=>n.classList.add("is-visible"));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
  nodes.forEach(n=>observer.observe(n));return()=>observer.disconnect();
 },[loading,story]);
 return <main className="founder-world">
  <div className="founder-ambient founder-ambient-one"/><div className="founder-ambient founder-ambient-two"/><div className="founder-grain"/>
  <header className="founder-topbar"><a className="founder-wordmark" href="/">FATE <i>&</i> FOUND<span>THE STORY BEHIND THE LABEL</span></a><a className="founder-back" href="/">BACK TO THE STORE <span>↗</span></a></header>
  {loading?<div className="founder-loading-screen"><span className="founder-loader"/>Loading the story…</div>:!story?<section className="founder-empty"><span className="founder-kicker">A STORY IN THE MAKING</span><h1>Something lovely is <em>on its way.</em></h1><p>The story behind Fate & Found will be here soon.</p><a href="/">EXPLORE THE STORE ↗</a></section>:<>
   <section className="founder-hero">
    <div className="founder-hero-copy"><span className="founder-kicker"><i/> THE HEART BEHIND FATE & FOUND</span><h1>More than a<br/><em>label.</em><br/>A little bit of <b>heart.</b></h1><p>Every piece has a past. Every new beginning has a person behind it. This is the story of the person, purpose and passion behind Fate & Found.</p><a href="#founder-profile" className="founder-cta">GET TO KNOW THE OWNER <span>↓</span></a><div className="founder-hero-foot"><span>INDEPENDENT SPIRIT</span><span>·</span><span>SECOND CHANCES</span><span>·</span><span>GOOD FINDS</span></div></div>
    <div className="founder-hero-art"><div className="founder-sunburst"/><div className="founder-orbit orbit-a"/><div className="founder-orbit orbit-b"/><div className="founder-art-sticker">MADE WITH<br/><i>heart</i> & purpose</div><div className="founder-art-caption">A DIFFERENT KIND OF FASHION STORY</div><div className="founder-art-star star-a">✳</div><div className="founder-art-star star-b">✴</div><div className="founder-art-star star-c">✳</div><div className="founder-art-centre"><span>F&F</span><small>FATE & FOUND</small></div></div>
   </section>
   <div className="founder-ribbon"><div>{Array.from({length:3},(_,i)=><span key={i}>GOOD FINDS · FRESH STARTS · REAL STORIES · <i>FATE & FOUND</i> · </span>)}</div></div>
   <section className="founder-intro founder-reveal"><span className="founder-kicker">A NOTE FROM THE BRAND</span><h2>Fashion can be fun.<br/><em>Finding purpose is even better.</em></h2><p>Fate & Found is built around the idea that great style doesn't need to be brand new. It can be rediscovered, re-loved and given another chapter. Behind that idea is a person with a vision for doing things a little differently.</p><span className="founder-handwritten">The best things find their way. <i>✳</i></span></section>
   <section className="founder-profile" id="founder-profile"><div className="founder-profile-image founder-reveal">{story.photo?<img src={story.photo} alt={story.name||"Owner of Fate & Found"}/>:<div className="founder-photo-placeholder"><span>THE PERSON</span><strong>BEHIND<br/><i>THE PURPOSE</i></strong><small>FATE & FOUND</small></div>}<span className="founder-photo-stamp">THE<br/>FOUNDER<br/><b>✳</b></span></div><div className="founder-profile-copy founder-reveal"><span className="founder-kicker">01 / MEET THE OWNER</span><h2>{story.name||"The person behind the purpose."}</h2><p className="founder-role">{story.title||"Founder & Owner of Fate & Found"}</p><div className="founder-profile-rule"/><p className="founder-owner-story">{story.sections?.find(s=>s.id==="meet-the-founder")?.body||"The vision behind Fate & Found is simple: make space for great pieces to be found, loved and worn again."}</p><span className="founder-signoff">With purpose, always. <i>✳</i></span></div></section>
   <section className="founder-values"><div className="founder-values-heading founder-reveal"><span className="founder-kicker">THE WHY BEHIND IT ALL</span><h2>Small details.<br/><em>A bigger meaning.</em></h2></div><div className="founder-values-grid"><article className="founder-value founder-reveal"><span>01</span><b>✳</b><h3>Second chances</h3><p>Giving pre-loved fashion another moment to shine, one find at a time.</p></article><article className="founder-value founder-reveal"><span>02</span><b>✴</b><h3>Individual style</h3><p>Because personal style is about what feels like you, not simply what is new.</p></article><article className="founder-value founder-reveal"><span>03</span><b>✳</b><h3>Meaningful finds</h3><p>Making the search for something special part of the joy of getting dressed.</p></article></div></section>
   {story.sections?.filter(s=>s.id!=="meet-the-founder"&&s.body?.trim()).map((section,index)=><section className={"founder-chapter founder-reveal "+(index%2?"chapter-reverse":"")} key={section.id}><span className="founder-chapter-number">{String(index+2).padStart(2,"0")}</span><div className="founder-chapter-mark">{index%2?"✴":"✳"}</div><div className="founder-chapter-copy"><span className="founder-kicker">A LITTLE MORE OF OUR STORY</span><h2>{section.title}</h2><p>{section.body}</p></div></section>)}
   <section className="founder-endcap founder-reveal"><span className="founder-kicker">AND THAT'S ONLY THE BEGINNING</span><h2>Here's to the things<br/>we're yet to <em>find.</em></h2><p>Thank you for being part of the Fate & Found story.</p><a href="/">COME FIND YOUR NEXT FAVOURITE <span>↗</span></a><div className="founder-end-spark">✳</div></section>
   <footer className="founder-footer"><a href="/">FATE <i>&</i> FOUND</a><span>GOOD THINGS FIND THEIR WAY.</span><a href="/">SHOP THE COLLECTION ↗</a></footer>
  </>}
 </main>;
}
