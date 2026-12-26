"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Section = { id: string; title: string; body: string };
type OwnerStory = { name: string; title: string; photo: string; sections: Section[] };

export default function MeetTheFounderPage() {
  const [story, setStory] = useState<OwnerStory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.from("founder_story").select("content,is_published").eq("id", 1).eq("is_published", true).maybeSingle().then(({ data }) => {
      if (data?.content) {
        const content = data.content;
        const owner = content.owner_story || {
          name: content.founder_name || "",
          title: content.founder_title || "Founder & Owner of Fate & Found",
          photo: content.founder_photo || "",
          sections: content.sections || [],
        };
        if (typeof content.owner_story_published !== "boolean" || content.owner_story_published) setStory(owner);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (loading) return;
    const nodes = document.querySelectorAll(".story-v2-reveal");
    if (!("IntersectionObserver" in window)) { nodes.forEach(node => node.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [loading, story]);

  return (
    <main className="story-page-v2">
      <header className="story-v2-header">
        <a className="story-v2-brand" href="/" aria-label="Fate & Found home">FATE <i>&</i> FOUND<span>THE STORY BEHIND THE LABEL</span></a>
        <a className="story-v2-back" href="/">BACK TO THE STORE <span>↗</span></a>
      </header>
      {loading ? (
        <div className="story-v2-loading"><span className="story-v2-spinner" />Gathering the story…</div>
      ) : !story ? (
        <section className="story-v2-empty"><span className="story-v2-eyebrow">FATE & FOUND · OUR STORY</span><h1>A story is<br /><em>taking shape.</em></h1><p>Our introduction will be here soon. In the meantime, explore the latest finds.</p><a href="/">EXPLORE THE STORE ↗</a></section>
      ) : (
        <>
          <section className="story-v2-hero">
            <div className="story-v2-hero-copy">
              <span className="story-v2-eyebrow"><b /> THE PERSON & PURPOSE BEHIND FATE & FOUND</span>
              <p className="story-v2-overline">A MORE PERSONAL KIND OF FASHION STORY</p>
              <h1>Every piece<br />has a past.<br /><em>Every story</em><br /><span>has a person.</span></h1>
              <p className="story-v2-lede">Get to know the person behind Fate & Found, the thinking behind the brand and the story that continues with every new find.</p>
              <a className="story-v2-hero-link" href="#our-story">READ OUR STORY <span>↓</span></a>
              <div className="story-v2-hero-meta"><span>PERSONAL STYLE</span><i>✳</i><span>SECOND CHANCES</span><i>✳</i><span>REAL STORIES</span></div>
            </div>
            <div className="story-v2-portrait-wrap">
              <div className="story-v2-portrait-frame">
                {story.photo ? <img src={story.photo} alt={story.name ? `Portrait of ${story.name}, founder of Fate & Found` : "Founder of Fate & Found"} /> : <div className="story-v2-portrait-placeholder"><span>FATE & FOUND</span><strong>THE PERSON<br /><em>BEHIND IT ALL</em></strong><small>YOUR STORY STARTS HERE</small></div>}
              </div>
              <span className="story-v2-photo-caption">THE FACE BEHIND THE LABEL <i>✳</i></span>
              <span className="story-v2-side-note">A LITTLE MORE PERSONAL</span>
            </div>
            <div className="story-v2-hero-number">01 — 07</div>
          </section>

          <div className="story-v2-marquee" aria-hidden="true"><div>GOOD FINDS <i>✳</i> FRESH STARTS <i>✳</i> REAL STORIES <i>✳</i> FATE & FOUND <i>✳</i> GOOD FINDS <i>✳</i> FRESH STARTS <i>✳</i> REAL STORIES <i>✳</i></div></div>

          <section className="story-v2-intro story-v2-reveal" id="our-story">
            <span className="story-v2-eyebrow">A NOTE FROM THE BRAND</span>
            <h2>Not just what we wear.<br /><em>It's the story we give it next.</em></h2>
            <p>Fate & Found is a place for pre-loved pieces to be discovered, enjoyed and given another chapter. This is where the story begins — with the person behind the idea and the purpose that brings it to life.</p>
            <span className="story-v2-handwritten">Made with a little heart. <i>✳</i></span>
          </section>

          <nav className="story-v2-index" aria-label="Story sections">
            {story.sections?.map((section, index) => (
              <a key={section.id} href={`#story-${section.id}`}><span>{String(index + 1).padStart(2, "0")}</span>{section.title}</a>
            ))}
          </nav>

          <div className="story-v2-chapters">
            {story.sections?.filter(section => section.body?.trim()).map((section, index) => (
              <section id={`story-${section.id}`} key={section.id} className={`story-v2-chapter story-v2-reveal ${index % 2 ? "is-reversed" : ""} ${section.id === "meet-the-founder" ? "is-founder-chapter" : ""} ${section.id === "our-values" ? "is-values-chapter" : ""}`}>
                <div className="story-v2-chapter-aside">
                  <span className="story-v2-chapter-count">{String(index + 1).padStart(2, "0")}</span>
                  <span className="story-v2-chapter-symbol">{index % 2 ? "✴" : "✳"}</span>
                  <span className="story-v2-chapter-label">FATE & FOUND<br />THE STORY</span>
                </div>
                <div className="story-v2-chapter-content">
                  <span className="story-v2-eyebrow">{section.id === "meet-the-founder" ? "THE PERSON BEHIND THE BRAND" : "A LITTLE MORE OF OUR STORY"}</span>
                  <h2>{section.title}</h2>
                  {section.id === "meet-the-founder" && <div className="story-v2-founder-meta"><strong>{story.name || "The founder"}</strong><span>{story.title || "Founder & Owner of Fate & Found"}</span></div>}
                  <p>{section.body}</p>
                  {section.id === "founder-message" && <span className="story-v2-signoff">With purpose, always. <i>✳</i></span>}
                </div>
              </section>
            ))}
          </div>

          <section className="story-v2-end story-v2-reveal">
            <span className="story-v2-end-spark">✳</span>
            <span className="story-v2-eyebrow">THANK YOU FOR BEING HERE</span>
            <h2>The next chapter<br />is still being <em>found.</em></h2>
            <p>Every visit, every purchase and every shared story helps shape what comes next.</p>
            <a href="/">FIND YOUR NEXT FAVOURITE <span>↗</span></a>
          </section>
          <footer className="story-v2-footer"><a href="/">FATE <i>&</i> FOUND</a><span>GOOD THINGS FIND THEIR WAY.</span><a href="/">SHOP THE COLLECTION ↗</a></footer>
        </>
      )}
    </main>
  );
}
