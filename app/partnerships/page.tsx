// Add confirmed partner logos to this list when ready.
// Upload each logo to public/partners/ and add its name and file path here.
// Do not add a company until Fate & Found has an agreed partnership with it.
const partnerLogos: { name: string; src: string; href?: string }[] = [];

const collaborationTypes = [
  { number: "01", title: "Brand partnerships", description: "Work with fashion, lifestyle and retail brands on considered campaigns, shared ideas and projects that align with our values." },
  { number: "02", title: "Creator collaborations", description: "Collaborate with creators, stylists, photographers and other creative people to tell stories through pre-loved fashion." },
  { number: "03", title: "Community partnerships", description: "Connect with local organisations, community groups and initiatives that support reuse, creativity and positive change." },
  { number: "04", title: "Events & experiences", description: "Bring people together through pop-ups, events, clothing swaps and experiences built around fashion and community." },
];

export default function PartnershipsPage() {
  return (
    <main className="partnerships-page">
      <header className="partnerships-header">
        <a className="partnership-wordmark" href="/">FATE &amp; FOUND</a>
        <nav aria-label="Partnership page navigation">
          <a href="/">Visit the shop</a>
          <a href="/contact-us/">General enquiries</a>
        </nav>
      </header>

      <section className="partnerships-hero">
        <p className="eyebrow">GOOD THINGS GROW TOGETHER</p>
        <h1>Partnerships &amp;<br /><em>Collaborations.</em></h1>
        <p>We believe the best ideas happen when people come together. We’re open to working with brands, creators and organisations who share an interest in thoughtful fashion, creativity and community.</p>
        <a className="partnerships-hero-link" href="/partnership-enquiry/">Explore a collaboration <span>↗</span></a>
        <span className="partnerships-hero-orbit partnerships-hero-orbit-one" aria-hidden="true" />
        <span className="partnerships-hero-orbit partnerships-hero-orbit-two" aria-hidden="true" />
      </section>

      <div className="partnerships-content">
        <section className="partnerships-intro">
          <p className="eyebrow">LET’S CREATE SOMETHING MEANINGFUL</p>
          <h2>Different people.<br /><em>Shared possibilities.</em></h2>
          <p>Fate &amp; Found welcomes opportunities to build genuine relationships and explore projects that make sense for both sides. Whether you have a campaign idea, a community initiative or a creative concept, we’d like to hear about it.</p>
        </section>

        <section className="partnerships-grid" aria-label="Collaboration opportunities">
          {collaborationTypes.map((item) => (
            <article className="partnerships-card" key={item.number}>
              <span>{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <i aria-hidden="true">✳</i>
            </article>
          ))}
        </section>

        <section className="partnerships-cta">
          <div className="partnerships-cta-copy">
            <p className="eyebrow">START A CONVERSATION</p>
            <h2>Have an idea <em>in mind?</em></h2>
            <p>Tell us a little about your organisation and what you would like to explore. We’ll review your enquiry and get back to you.</p>
            <a className="button partnerships-cta-button" href="/partnership-enquiry/">Make a partnership enquiry <span>↗</span></a>
          </div>
          <div className="partnerships-cta-art" aria-hidden="true"><span>F&amp;F</span><small>BETTER TOGETHER</small></div>
        </section>

        <section className="partnerships-logos" aria-labelledby="partner-logos-heading">
          <p className="eyebrow">THE PEOPLE WE WORK WITH</p>
          <h2 id="partner-logos-heading">Our <em>partners.</em></h2>
          <p>We’ll feature the companies and organisations we partner with here as collaborations are confirmed.</p>
          {partnerLogos.length > 0 ? (
            <div className="partnership-logo-grid">
              {partnerLogos.map((partner) => {
                const logo = <div className="partnership-logo-card"><img src={partner.src} alt={partner.name} /></div>;
                return partner.href ? <a key={partner.name} href={partner.href} target="_blank" rel="noopener noreferrer" aria-label={partner.name}>{logo}</a> : <div key={partner.name}>{logo}</div>;
              })}
            </div>
          ) : (
            <div className="partnership-logo-empty">Partner logos will appear here as partnerships are confirmed.</div>
          )}
        </section>
      </div>

      <footer className="partnerships-footer">
        <span>FATE &amp; FOUND</span>
        <a href="/partnership-enquiry/">Make an enquiry ↗</a>
        <a href="/">Back to Fate &amp; Found</a>
      </footer>
    </main>
  );
}
