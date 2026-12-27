"use client";

export default function MeetTheFounderPage() {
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
          <p className="story-v2-lede">Meet Keiana, mum of two girls and the person behind Fate &amp; Found. Discover the personal story and purpose behind a locally sourced, community-minded approach to thrifting.</p>
          <a className="story-v2-hero-link" href="#our-story">READ OUR STORY <span>↓</span></a>
          <div className="story-v2-hero-meta"><span>PERSONAL STYLE</span><i>✳</i><span>SECOND CHANCES</span><i>✳</i><span>REAL STORIES</span></div>
        </div>
        <div className="story-v2-portrait-wrap">
          <div className="story-v2-portrait-frame">
            <img src="https://wuywaesjrzdxjycrejqk.supabase.co/storage/v1/object/public/founder-photos/founder/owner-1796981751181-69CECE93-85B9-4683-BB47-27F9A0EF8BE5.jpeg" alt="Portrait of Keiana, founder of Fate & Found" />
          </div>
          <span className="story-v2-photo-caption">THE FACE BEHIND THE LABEL <i>✳</i></span>
          <span className="story-v2-side-note">A LITTLE MORE PERSONAL</span>
        </div>
        <div className="story-v2-hero-number">01 — 07</div>
      </section>

      <div className="story-v2-marquee" aria-hidden="true"><div>GOOD FINDS <i>✳</i> FRESH STARTS <i>✳</i> REAL STORIES <i>✳</i> FATE &amp; FOUND <i>✳</i> GOOD FINDS <i>✳</i> FRESH STARTS <i>✳</i> REAL STORIES <i>✳</i></div></div>

      <section className="story-v2-intro story-v2-reveal" id="our-story">
        <span className="story-v2-eyebrow">A PERSONAL INTRODUCTION</span>
        <h2>More than a shop.<br /><em>A story with a person behind it.</em></h2>
        <p>Hello! My name is Keiana. I am a mum of two beautiful girls and I want to teach them the importance of thrifting. As a woman, I have personally experienced how our bodies change after kids. I have been a size 8 and a size 16; sizes fluctuate, but no matter what size we are, we all have a right to feel our best in our bodies. 💗</p>
        <span className="story-v2-handwritten">Made with a little heart. <i>✳</i></span>
      </section>

      <nav className="story-v2-index" aria-label="Story sections">
        <a href="#story-our-story"><span>01</span>OUR STORY</a>
        <a href="#story-meet-the-founder"><span>02</span>MEET THE FOUNDER</a>
        <a href="#story-our-mission"><span>03</span>OUR MISSION</a>
      </nav>

      <div className="story-v2-chapters">
        <section id="story-our-story" className="story-v2-chapter story-v2-reveal">
          <div className="story-v2-chapter-aside">
            <span className="story-v2-chapter-count">01</span><span className="story-v2-chapter-symbol">✳</span><span className="story-v2-chapter-label">FATE &amp; FOUND<br />THE STORY</span>
          </div>
          <div className="story-v2-chapter-content">
            <span className="story-v2-eyebrow">A LITTLE MORE OF OUR STORY</span>
            <h2>OUR STORY</h2>
            <p>The inspiration behind Fate and Found came from a conversation between friends, to help the community and the planet! All clothes are locally sourced! NO big overseas supplier. 🌍{"\n"}At Fate and found we take great pride in helping woman find good quality clothes that make you feel beautiful for half the price. 💗{"\n\n"}By thrifting you are helping our planet 🌎{"\n"}Thank you :)</p>
          </div>
        </section>

        <section id="story-meet-the-founder" className="story-v2-chapter story-v2-reveal is-reversed is-founder-chapter">
          <div className="story-v2-chapter-aside">
            <span className="story-v2-chapter-count">02</span><span className="story-v2-chapter-symbol">✴</span><span className="story-v2-chapter-label">FATE &amp; FOUND<br />THE STORY</span>
          </div>
          <div className="story-v2-chapter-content">
            <span className="story-v2-eyebrow">THE PERSON BEHIND THE BRAND</span>
            <h2>MEET THE FOUNDER</h2>
            <div className="story-v2-founder-meta"><strong>Keiana</strong><span>Founder &amp; Owner of Fate &amp; Found</span></div>
            <p>Hello!{"\n"}My name is Keiana,{"\n"}I am a mum of two beautiful girls &amp; I want to teach them the importance of thrifting. As a woman I have personally experienced how our body’s change after kids having been a size 8 to 16. Size fluctuates but no matter what size we all have a right to feel our best in our body’s. 💗</p>
          </div>
        </section>

        <section id="story-our-mission" className="story-v2-chapter story-v2-reveal is-values-chapter">
          <div className="story-v2-chapter-aside">
            <span className="story-v2-chapter-count">03</span><span className="story-v2-chapter-symbol">✳</span><span className="story-v2-chapter-label">FATE &amp; FOUND<br />THE STORY</span>
          </div>
          <div className="story-v2-chapter-content">
            <span className="story-v2-eyebrow">A LITTLE MORE OF OUR STORY</span>
            <h2>OUR MISSION</h2>
            <p>The purpose of Fate and found is to encourage more people to buy pre-loved clothing in order to help our environment &amp; future generations.{"\n"}We at Fate and found believe that one person can make a difference!{"\n"}Buying pre-loved you can be the person that help us make a difference. 💚</p>
          </div>
        </section>
      </div>

      <section className="story-v2-end story-v2-reveal">
        <span className="story-v2-end-spark">✳</span>
        <span className="story-v2-eyebrow">THANK YOU FOR BEING HERE</span>
        <h2>The next chapter<br />is still being <em>found.</em></h2>
        <p>Every visit, every purchase and every shared story helps shape what comes next.</p>
        <a href="/">FIND YOUR NEXT FAVOURITE <span>↗</span></a>
      </section>
      <footer className="story-v2-footer"><a href="/">FATE <i>&amp;</i> FOUND</a><span>GOOD THINGS FIND THEIR WAY.</span><a href="/">SHOP THE COLLECTION ↗</a></footer>
    </main>
  );
}
