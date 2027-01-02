"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type StorySection = {
  id: string;
  title: string;
  body: string;
  hint?: string;
};

type OwnerStory = {
  name: string;
  title: string;
  photo: string;
  sections: StorySection[];
};

const fallbackStory: OwnerStory = {
  name: "Keiana",
  title: "Founder & Owner of Fate & Found",
  photo: "https://wuywaesjrzdxjycrejqk.supabase.co/storage/v1/object/public/founder-photos/founder/owner-1796981751181-69CECE93-85B9-4683-BB47-27F9A0EF8BE5.jpeg",
  sections: [
    {
      id: "our-story",
      title: "OUR STORY",
      body: "The inspiration behind Fate and Found came from a conversation between friends, to help the community and the planet! All clothes are locally sourced! NO big overseas supplier. 🌍\nAt Fate and found we take great pride in helping woman find good quality clothes that make you feel beautiful for half the price. 💗\n\nBy thrifting you are helping our planet 🌎\nThank you :)",
    },
    {
      id: "meet-the-founder",
      title: "MEET THE FOUNDER",
      body: "Hello!\nMy name is Keiana,\nI am a mum of two beautiful girls & I want to teach them the importance of thrifting. As a woman I have personally experienced how our bodies change after kids, having been a size 8 to 16. Sizes fluctuate, but no matter what size we are, we all have a right to feel our best in our bodies. 💗",
    },
    {
      id: "our-mission",
      title: "OUR MISSION",
      body: "The purpose of Fate and Found is to encourage more people to buy pre-loved clothing in order to help our environment and future generations.\nWe at Fate and Found believe that one person can make a difference!\nBuying pre-loved, you can be the person that helps us make a difference. 💚",
    },
  ],
};

function sectionAnchor(section: StorySection, index: number) {
  const slug = section.id.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  return "story-" + (slug || "section-" + (index + 1));
}

export default function MeetTheFounderPage() {
  const [story, setStory] = useState<OwnerStory>(fallbackStory);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;

    async function loadPublishedStory(database: NonNullable<typeof supabase>) {
      const { data, error } = await database
        .from("founder_story")
        .select("content,is_published")
        .eq("id", 1)
        .maybeSingle();

      if (!active || error || !data || data.is_published !== true) return;

      const content = (data.content || {}) as {
        owner_story_published?: boolean;
        owner_story?: Partial<OwnerStory> & { sections?: StorySection[] };
      };

      if (content.owner_story_published !== true || !content.owner_story) return;

      const saved = content.owner_story;
      if (!Array.isArray(saved.sections) || saved.sections.length === 0) return;

      const sections = saved.sections
        .filter((section): section is StorySection =>
          !!section &&
          typeof section.id === "string" &&
          typeof section.title === "string" &&
          typeof section.body === "string"
        )
        .map(section => ({
          id: section.id,
          title: section.title,
          body: section.body,
        }));

      if (!active || sections.length === 0) return;

      setStory({
        name: typeof saved.name === "string" && saved.name.trim() ? saved.name.trim() : fallbackStory.name,
        title: typeof saved.title === "string" && saved.title.trim() ? saved.title.trim() : fallbackStory.title,
        photo: typeof saved.photo === "string" && saved.photo.trim() ? saved.photo.trim() : fallbackStory.photo,
        sections,
      });
    }

    void loadPublishedStory(client).catch(() => {
      // Keep the last published fallback visible if the network is unavailable.
    });

    return () => {
      active = false;
    };
  }, []);

  const founderSection =
    story.sections.find(section => section.title.toLowerCase().includes("founder")) ||
    story.sections[0];
  const introText = founderSection?.body || "Discover the person and purpose behind Fate & Found.";

  return (
    <main className="story-page-v2">
      <header className="story-v2-header">
        <a className="story-v2-brand" href="/" aria-label="Fate & Found home">FATE <i>&amp;</i> FOUND<span>GOOD THINGS FIND THEIR WAY</span></a>
        <a className="story-v2-back" href="/">BACK TO THE STORE <span>↗</span></a>
      </header>

      <section className="story-v2-hero">
        <div className="story-v2-hero-copy">
          <span className="story-v2-eyebrow"><b /> THE PERSON &amp; PURPOSE BEHIND FATE &amp; FOUND</span>
          <p className="story-v2-overline">A MORE PERSONAL KIND OF FASHION STORY</p>
          <h1>Every piece<br />has a past.<br /><em>Every story</em><br /><span>has a person.</span></h1>
          <p className="story-v2-lede">Meet {story.name}, {story.title}. Discover the personal story and purpose behind Fate &amp; Found.</p>
          <a className="story-v2-hero-link" href="#our-story">READ OUR STORY <span>↓</span></a>
          <div className="story-v2-hero-meta"><span>PERSONAL STYLE</span><i>✦</i><span>SECOND CHANCES</span><i>✦</i><span>REAL STORIES</span></div>
        </div>
        <div className="story-v2-portrait-wrap">
          <div className="story-v2-portrait-frame">
            <img src={story.photo} alt={"Portrait of " + story.name + ", founder of Fate & Found"} />
          </div>
          <span className="story-v2-photo-caption">THE FACE BEHIND THE LABEL <i>✦</i></span>
          <span className="story-v2-side-note">A LITTLE MORE PERSONAL</span>
        </div>
        <div className="story-v2-hero-number">01 — {String(story.sections.length).padStart(2, "0")}</div>
      </section>

      <div className="story-v2-marquee" aria-hidden="true"><div>GOOD FINDS <i>✦</i> FRESH STARTS <i>✦</i> REAL STORIES <i>✦</i> FATE &amp; FOUND <i>✦</i> GOOD FINDS <i>✦</i> FRESH STARTS <i>✦</i> REAL STORIES <i>✦</i></div></div>

      <section className="story-v2-intro story-v2-reveal" id="our-story">
        <span className="story-v2-eyebrow">A PERSONAL INTRODUCTION</span>
        <h2>More than a shop.<br /><em>A story with a person behind it.</em></h2>
        <p style={{ whiteSpace: "pre-line" }}>{introText}</p>
        <span className="story-v2-handwritten">Made with a little heart. <i>✦</i></span>
      </section>

      <nav className="story-v2-index" aria-label="Story sections">
        {story.sections.slice(0, 3).map((section, index) => (
          <a href={"#" + sectionAnchor(section, index)} key={section.id + "-" + index}>
            <span>{String(index + 1).padStart(2, "0")}</span>{section.title}
          </a>
        ))}
      </nav>

      <div className="story-v2-chapters">
        {story.sections.map((section, index) => {
          const isFounder = section.title.toLowerCase().includes("founder");
          const reversed = index % 2 === 1;
          return (
            <section
              id={sectionAnchor(section, index)}
              className={"story-v2-chapter story-v2-reveal" + (reversed ? " is-reversed" : "") + (isFounder ? " is-founder-chapter" : "")}
              key={section.id + "-" + index}
            >
              <div className="story-v2-chapter-aside">
                <span className="story-v2-chapter-count">{String(index + 1).padStart(2, "0")}</span>
                <span className="story-v2-chapter-symbol">✦</span>
                <span className="story-v2-chapter-label">FATE &amp; FOUND<br />THE STORY</span>
              </div>
              <div className="story-v2-chapter-content">
                <span className="story-v2-eyebrow">{isFounder ? "THE PERSON BEHIND THE BRAND" : "A LITTLE MORE OF OUR STORY"}</span>
                <h2>{section.title}</h2>
                {isFounder && <div className="story-v2-founder-meta"><strong>{story.name}</strong><span>{story.title}</span></div>}
                <p style={{ whiteSpace: "pre-line" }}>{section.body}</p>
              </div>
            </section>
          );
        })}
      </div>

      <section className="story-v2-end story-v2-reveal">
        <span className="story-v2-end-spark">✦</span>
        <span className="story-v2-eyebrow">THANK YOU FOR BEING HERE</span>
        <h2>The next chapter<br />is still being <em>found.</em></h2>
        <p>Every visit, every purchase and every shared story helps shape what comes next.</p>
        <a href="/">FIND YOUR NEXT FAVOURITE <span>↗</span></a>
      </section>
    </main>
  );
}
