import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store policies | Fate & Found",
  description: "Read the Fate & Found New Zealand store policies for orders, payment, delivery, returns, privacy and website use.",
};

const sections = [
  { id: "orders", number: "01", label: "Orders & availability", note: "Before you place an order" },
  { id: "payment", number: "02", label: "Payment & pricing", note: "Checkout and charges" },
  { id: "delivery", number: "03", label: "Delivery & collection", note: "Getting your order" },
  { id: "returns", number: "04", label: "Returns & refunds", note: "If something is not right" },
  { id: "privacy", number: "05", label: "Privacy & information", note: "How details are handled" },
  { id: "website", number: "06", label: "Website terms", note: "Using this website" },
];

const faqs = [
  {
    question: "Does adding an item to my bag reserve it?",
    answer: "No. Items are subject to availability until checkout is completed and payment is successfully confirmed. As many pieces are one-off finds, another customer may purchase an item first.",
  },
  {
    question: "Can I return an item because I changed my mind?",
    answer: "We do not offer automatic change-of-mind returns. This does not limit any rights you have under the Consumer Guarantees Act 1993 or other New Zealand law. If an item is faulty or not as described, contact us so the issue can be assessed.",
  },
  {
    question: "What should I do if my parcel is delayed or damaged?",
    answer: "Contact us with your order number and a short description of what has happened. If the parcel or item is visibly damaged, include clear photographs where possible. We will review the issue and advise on the next steps.",
  },
  {
    question: "How do I request access to my personal information?",
    answer: "Send a message through our contact page and identify it as a privacy request. Tell us what information you are seeking or what you would like corrected. We may need to verify your identity before responding.",
  },
];

export default function PoliciesPage() {
  return (
    <main className="site-shell policy-page">
      <div className="policy-frame">
        <header className="policy-hero">
          <div className="policy-hero-topline">
            <p className="eyebrow">FATE &amp; FOUND · THE IMPORTANT DETAILS</p>
            <span className="policy-updated">LAST UPDATED · 28 DECEMBER 2026</span>
          </div>
          <h1>Clarity is<br /><em>always in style.</em></h1>
          <p className="policy-intro">A straightforward guide to shopping with Fate &amp; Found. Here you can find how orders work, what to expect at checkout, how delivery and returns are handled, and how we look after your information.</p>
          <div className="policy-trust-row">
            <article><span className="policy-trust-icon">01</span><div><strong>One-of-a-kind pieces</strong><p>Availability can change quickly.</p></div></article>
            <article><span className="policy-trust-icon">02</span><div><strong>Secure payment</strong><p>Online card payments are handled by Stripe.</p></div></article>
            <article><span className="policy-trust-icon">03</span><div><strong>Consumer rights matter</strong><p>Your rights under NZ law remain protected.</p></div></article>
          </div>
          <div className="policy-jump-heading"><div><p className="eyebrow">YOUR QUICK GUIDE</p><h2>Find what you <em>need.</em></h2></div><span>06 TOPICS</span></div>
          <nav className="policy-index" aria-label="Store policy sections">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                <span>{section.number}</span><strong>{section.label}</strong><small>{section.note}</small><b aria-hidden="true">↗</b>
              </a>
            ))}
          </nav>
        </header>

        <div className="policy-body">
          <div className="policy-body-heading">
            <p className="eyebrow">THE FATE &amp; FOUND STANDARD</p>
            <h2>Good to know,<br /><em>before you shop.</em></h2>
            <p>We want every part of your experience to feel considered and clear. Please read the information below before placing an order.</p>
          </div>

          <section id="orders" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">01</span><p className="eyebrow">BEFORE YOU CHECK OUT</p><h3>Orders &amp;<br /><em>availability.</em></h3></div>
            <div className="policy-copy">
              <h4>Unique pieces, limited quantities</h4>
              <p>Fate &amp; Found focuses on pre-loved clothing and individual finds. Many listings are one-off pieces, so quantities can be limited. Product availability is not guaranteed simply because an item has been added to your bag. An item is considered purchased once checkout has been completed and payment has been successfully confirmed.</p>
              <h4>Check the listing carefully</h4>
              <p>Each product listing should be reviewed before purchase. Please take time to check the photographs, brand, size, measurements where provided, condition description and any disclosed wear or flaws. Pre-loved items have had a previous life, and signs of use may be present where described.</p>
              <p>We make reasonable efforts to describe and photograph items accurately. However, colours and details can appear differently depending on your screen, display settings and lighting.</p>
              <h4>Order details</h4>
              <p>Please make sure your contact details and delivery address are accurate before submitting your order. If you notice an error after checkout, contact us as soon as possible and include your order number. We cannot guarantee that changes can be made once an order has entered fulfilment.</p>
            </div>
          </section>

          <section id="payment" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">02</span><p className="eyebrow">CHECKOUT &amp; CHARGES</p><h3>Payment &amp;<br /><em>pricing.</em></h3></div>
            <div className="policy-copy">
              <h4>Payment security</h4>
              <p>Online payments are processed through Stripe's secure payment services. Your payment details are submitted to Stripe for processing; Fate &amp; Found does not store your full card number or card security code. Payment methods available to you are displayed during checkout.</p>
              <h4>Currency and total</h4>
              <p>Website prices are displayed in New Zealand dollars (NZD). The order total, including any applicable delivery charges and other disclosed costs, is shown during checkout before you confirm payment. Please review that total before completing your purchase.</p>
              <h4>Order confirmation</h4>
              <p>An order is treated as confirmed after successful payment processing and confirmation by the website. If payment appears to have been taken but you have not received an order confirmation, please contact us before placing the order again so we can check for a duplicate transaction.</p>
              <p>If a genuine pricing or listing error is identified, we will contact you and work through an appropriate resolution in accordance with applicable New Zealand law.</p>
            </div>
          </section>

          <section id="delivery" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">03</span><p className="eyebrow">GETTING IT TO YOU</p><h3>Delivery &amp;<br /><em>collection.</em></h3></div>
            <div className="policy-copy">
              <h4>Delivery options and costs</h4>
              <p>Available delivery options and applicable charges are shown during checkout. Delivery costs may depend on the items and parcel. Any free-delivery offer is subject to the qualifying conditions displayed with that offer or at checkout.</p>
              <h4>Address and dispatch</h4>
              <p>Please provide a complete and accurate New Zealand delivery address, including any unit, flat or rural delivery details needed by the courier. Dispatch and arrival estimates are guides rather than guaranteed delivery dates. Courier networks, public holidays, weather and other events outside our control can affect delivery.</p>
              <p>Where tracking is available, tracking details will be provided when they are available to us. Please contact us if your parcel appears to be missing or has not arrived within the expected timeframe.</p>
              <h4>Collection</h4>
              <p>If collection is offered for your order, the available arrangements and collection details will be confirmed with you. Please wait for confirmation before travelling to collect an order. Do not assume collection is available unless it has been agreed for your purchase.</p>
              <h4>Problems in transit</h4>
              <p>If an order arrives damaged or appears to have been lost, contact us promptly with your order number and any relevant photographs or tracking information. We will investigate and work with you on the appropriate next step.</p>
            </div>
          </section>

          <section id="returns" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">04</span><p className="eyebrow">IF SOMETHING ISN'T RIGHT</p><h3>Returns &amp;<br /><em>refunds.</em></h3></div>
            <div className="policy-copy">
              <div className="policy-rights-note"><strong>Your rights come first.</strong><p>Nothing in this policy limits or excludes rights that cannot legally be limited or excluded under New Zealand consumer law.</p></div>
              <h4>New Zealand consumer guarantees</h4>
              <p>Where the Consumer Guarantees Act 1993 applies, goods must meet the relevant consumer guarantees. When assessing a pre-loved item, its age, price, description, disclosed condition and any faults identified before purchase may be relevant. A second-hand description does not remove your rights if a product fails to meet a guarantee that applies.</p>
              <h4>Faults, damage or an item not as described</h4>
              <p>If you believe an item is faulty, unsafe, damaged or materially different from its listing, contact us with your order number, a description of the issue and clear photographs where relevant. We will review the circumstances. Depending on the issue and the applicable law, the remedy may include a repair, replacement or refund.</p>
              <h4>Change of mind</h4>
              <p>We do not provide automatic returns or refunds simply because you change your mind, choose the wrong size or no longer want an item. This does not affect any rights you may have under the Consumer Guarantees Act or other applicable law.</p>
              <h4>How to submit a request</h4>
              <p>Please use the <a href="/returns/">returns and refunds request form</a>. Include your order number and explain what has happened. Submitting a request allows us to assess the matter; it is not automatic approval of a return or refund. Please wait for our response before sending an item back.</p>
              <p className="policy-resource-links">Useful information: <a href="https://www.consumerprotection.govt.nz/general-help/consumer-laws/consumer-guarantees-act" target="_blank" rel="noopener noreferrer">Consumer Guarantees Act</a> · <a href="https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/change-of-mind" target="_blank" rel="noopener noreferrer">Change-of-mind purchases</a>.</p>
            </div>
          </section>

          <section id="privacy" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">05</span><p className="eyebrow">YOUR INFORMATION</p><h3>Privacy &amp;<br /><em>security.</em></h3></div>
            <div className="policy-copy">
              <h4>Information we may collect</h4>
              <p>To operate the store and respond to customers, we may collect information such as your name, email address, phone number, delivery address, order and transaction details, account information, messages, return requests and product reviews. The information collected depends on how you use the website.</p>
              <h4>How information is used</h4>
              <p>We use relevant information to process orders and payments, manage stock, arrange fulfilment, provide customer support, respond to returns and privacy requests, maintain business records, protect the website and meet legal obligations.</p>
              <h4>Service providers and storage</h4>
              <p>Our website uses service providers to support functions such as website hosting, database storage, payment processing, communications and delivery. Order and store information may be held in our website database, which is provided through Supabase. Online payments are processed by Stripe. These providers may process information as needed to deliver their services.</p>
              <h4>Cookies and browser storage</h4>
              <p>Some website functions and preferences, such as shopping-bag selections or saved items, may use browser storage or similar technologies. You can manage or clear browser data through your browser settings, although doing so may affect some website features.</p>
              <h4>Security, retention and disclosure</h4>
              <p>We take reasonable steps to protect personal information against loss, unauthorised access, use, modification or disclosure. Information is retained only for as long as reasonably needed for the purposes described, including applicable legal, accounting and operational requirements. We do not sell customer personal information. Information may be disclosed where required or authorised by law, or to service providers supporting the store.</p>
              <h4>Access and correction requests</h4>
              <p>Under the Privacy Act 2020, you can request access to personal information we hold about you and ask for it to be corrected. Use our <a href="/contact-us/">contact page</a> and identify your message as a privacy request. Please explain what information you are seeking or what needs correcting. We may need to verify your identity before responding.</p>
              <p>For independent information about privacy rights in New Zealand, visit the <a href="https://www.privacy.org.nz/" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner</a>.</p>
            </div>
          </section>

          <section id="website" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">06</span><p className="eyebrow">USING THIS WEBSITE</p><h3>Website <em>terms.</em></h3></div>
            <div className="policy-copy">
              <h4>Using the store responsibly</h4>
              <p>You agree to provide accurate information when using the website, placing an order or contacting us. You must use the website lawfully and must not attempt to disrupt its operation, interfere with its security, misuse its forms or access another person's account without permission.</p>
              <h4>Product information and availability</h4>
              <p>Product photographs, descriptions and availability are provided to help you make an informed choice. We take reasonable care with listings, but minor differences in colour or appearance may occur across screens. Product availability can change, particularly for one-off pre-loved items.</p>
              <h4>Website content</h4>
              <p>Unless otherwise stated, website text, design elements, branding, graphics and original content are owned by or used with permission by Fate &amp; Found. You may not reproduce or commercially use that material without permission, except where permitted by law.</p>
              <h4>Changes and legal rights</h4>
              <p>We may update website content, services and these policies as the store develops. The current version published on this page applies from its stated update date. Nothing in these terms excludes, restricts or modifies any rights or remedies that cannot lawfully be excluded, restricted or modified under New Zealand law.</p>
            </div>
          </section>

          <section className="policy-faq">
            <div className="policy-faq-heading"><p className="eyebrow">A FEW QUICK ANSWERS</p><h2>Still have a <em>question?</em></h2><p>Here are answers to some of the things customers commonly want to know.</p></div>
            <div className="policy-faq-list">
              {faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}
            </div>
          </section>

          <section className="policy-contact">
            <div><p className="eyebrow">WE'RE HERE TO HELP</p><h2>Need a little <em>more clarity?</em></h2><p>If you have a question about an order, a return or the way your information is handled, get in touch. Including your order number helps us find the right details faster.</p></div>
            <div className="policy-contact-actions"><a className="button dark-button" href="/contact-us/">Contact Fate &amp; Found <span aria-hidden="true">↗</span></a><a className="button outline-button" href="/returns/">Returns &amp; refunds <span aria-hidden="true">↗</span></a></div>
            <p className="policy-contact-footnote">These policies are intended as general store information and do not replace your rights under New Zealand law.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
