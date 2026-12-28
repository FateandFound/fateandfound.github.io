import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store policies | Fate & Found",
  description: "Clear information about ordering, secure payment, shipping, returns, privacy and website terms at Fate & Found New Zealand.",
};

const sections = [
  { id: "orders", label: "Orders & payment" },
  { id: "shipping", label: "Shipping & collection" },
  { id: "returns", label: "Returns & refunds" },
  { id: "privacy", label: "Privacy" },
  { id: "terms", label: "Terms of use" },
];

export default function PoliciesPage() {
  return (
    <main className="site-shell policy-page">
      <div className="policy-frame">
      <section className="policy-hero">
        <p className="eyebrow">THE DETAILS, MADE CLEAR</p>
        <h1>Good to know.<br /><em>Before you shop.</em></h1>
        <p className="policy-intro">The information behind every order, from secure checkout and delivery to returns and the way we look after your details.</p>
        <div className="policy-status"><span className="policy-status-mark" aria-hidden="true">✳</span><div><strong>Secure online checkout</strong><p>Online payments are processed securely through Stripe. Your card details are handled by Stripe and are not stored by Fate &amp; Found.</p></div></div>
        <nav className="policy-index" aria-label="Store policy sections">
          {sections.map((section, index) => <a key={section.id} href={`#${section.id}`}><span>0{index + 1}</span>{section.label}<b aria-hidden="true">↘</b></a>)}
        </nav>
      </section>

      <div className="policy-content">
        <section id="orders" className="policy-section">
          <div className="policy-section-heading"><p className="eyebrow">01 · THE CHECKOUT</p><h2>Orders &amp; <em>payment.</em></h2></div>
          <div className="policy-copy">
            <p>When you place an order, the items in your bag are subject to availability. Most pieces are one-off pre-loved finds, so an item may no longer be available if another customer completes their purchase first.</p>
            <p>Payments made through the website are processed by Stripe using its secure checkout. Fate &amp; Found does not store your full card number or card security code. Your order is confirmed once payment has been successfully completed and an order confirmation is shown.</p>
            <p>All prices are displayed in New Zealand dollars (NZD). Any applicable delivery charge is shown or confirmed before you complete payment. Please check your order details and delivery information carefully before submitting payment.</p>
          </div>
        </section>

        <section id="shipping" className="policy-section">
          <div className="policy-section-heading"><p className="eyebrow">02 · GETTING IT TO YOU</p><h2>Shipping &amp; <em>collection.</em></h2></div>
          <div className="policy-copy">
            <p>Available fulfilment options and the applicable delivery charge are presented during checkout. Delivery costs may depend on the parcel and the items ordered. Any free-shipping offer will be shown with its qualifying conditions.</p>
            <p>Please provide a complete and accurate delivery address. Dispatch estimates are guides and may be affected by courier operations, public holidays or circumstances outside our control. We will provide tracking information when it is available.</p>
            <p>If collection is offered for your order, the collection arrangements and location will be confirmed with you. Please wait for confirmation before travelling to collect an item.</p>
            <p>Risk in a shipped order transfers in accordance with New Zealand consumer law. If a parcel appears lost or arrives damaged, contact us promptly so we can look into it.</p>
          </div>
        </section>

        <section id="returns" className="policy-section">
          <div className="policy-section-heading"><p className="eyebrow">03 · IF SOMETHING ISN'T RIGHT</p><h2>Returns &amp; <em>refunds.</em></h2></div>
          <div className="policy-copy">
            <p>Your rights under New Zealand consumer law are not reduced by this policy. Where the Consumer Guarantees Act 1993 applies, goods must meet the relevant guarantees, taking into account that an item is pre-loved, its age, price, disclosed condition and any faults described before purchase.</p>
            <p>If an item is faulty, damaged, unsafe or materially different from its description, contact us with your order number, photographs where relevant and a clear explanation of the issue. Depending on the circumstances and the law, you may be entitled to a repair, replacement or refund.</p>
            <p>We do not offer an automatic change-of-mind return. This does not affect your rights if a product fails to meet a consumer guarantee or other rights that cannot legally be excluded.</p>
            <p>To tell us about an issue, use the <a href="/returns/">returns and refunds request form</a>. Submitting a request allows us to review the issue; it does not automatically approve a return or refund.</p>
            <p className="policy-resource-links">Further information: <a href="https://www.consumerprotection.govt.nz/general-help/consumer-laws/consumer-guarantees-act" target="_blank" rel="noopener noreferrer">Consumer Guarantees Act</a> · <a href="https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/change-of-mind" target="_blank" rel="noopener noreferrer">Change-of-mind purchases</a>.</p>
          </div>
        </section>

        <section id="privacy" className="policy-section">
          <div className="policy-section-heading"><p className="eyebrow">04 · YOUR INFORMATION</p><h2>Privacy &amp; <em>security.</em></h2></div>
          <div className="policy-copy">
            <p>We collect information needed to operate the store and provide customer support. This may include your name, email address, phone number, delivery address, order details, messages, return-request information and product reviews.</p>
            <p>Order and return information is stored in our website database, provided through Supabase. We use it to process orders, manage stock and fulfilment, respond to enquiries, administer returns and maintain appropriate business records. Payments are processed by Stripe; we do not store full payment-card details.</p>
            <p>Some website preferences, such as saved items and shopping-bag selections, may be stored in your browser. Service providers may process information on our behalf to support the website, database, payment processing or delivery. We do not sell customer personal information.</p>
            <p>We take reasonable steps to protect personal information and retain it only for as long as it is reasonably needed for the purposes described or to meet legal, accounting and operational requirements. No method of online transmission or storage can be guaranteed to be completely secure.</p>
            <p>Under the Privacy Act 2020, you can request access to or correction of personal information we hold about you. Send a message through our <a href="https://www.instagram.com/f.atefound/" target="_blank" rel="noopener noreferrer">Instagram account</a> and clearly identify it as a privacy request. We may need to verify your identity before responding.</p>
            <p>For independent information about privacy rights, visit the <a href="https://www.privacy.org.nz/" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner</a>.</p>
          </div>
        </section>

        <section id="terms" className="policy-section">
          <div className="policy-section-heading"><p className="eyebrow">05 · USING THIS WEBSITE</p><h2>Terms of <em>use.</em></h2></div>
          <div className="policy-copy">
            <p>Fate &amp; Found listings describe individual pre-loved pieces. Please review each product's photographs, description, size, measurements, condition grade and any disclosed flaws before purchasing. Colours may appear differently across screens.</p>
            <p>Most items are unique and available in limited quantities. Adding an item to your bag does not guarantee it will remain available until checkout is completed.</p>
            <p>You agree to provide accurate information when placing an order and to use the website lawfully. You must not attempt to interfere with the website, misuse its forms or access another person's account.</p>
            <p>Nothing in these terms excludes, restricts or modifies any consumer rights that cannot lawfully be excluded. We may update these policies as the store or its services change. The current version is the one published on this page.</p>
          </div>
        </section>

        <section className="policy-contact">
          <p className="eyebrow">NEED A HAND?</p>
          <h2>We're here to <em>help.</em></h2>
          <p>For an existing order issue, start with the returns request form. For anything else, send us an enquiry and include your order number if you have one.</p>
          <div><a className="button dark-button" href="/returns/">Returns &amp; refunds ↗</a><a className="button outline-button" href="/contact-us/">Contact us ↗</a></div>
        </section>
      </div>
      </div>
    </main>
  );
}
