import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store policies & legal information | Fate & Found",
  description: "Detailed New Zealand store policies for Fate & Found, including consumer rights, orders, payments, delivery, returns, privacy, product safety and website terms.",
};

const sections = [
  { id: "orders", number: "01", label: "Orders & availability", note: "Placing and confirming orders" },
  { id: "payment", number: "02", label: "Payment, pricing & GST", note: "Prices, charges and payment" },
  { id: "delivery", number: "03", label: "Delivery & collection", note: "Dispatch, tracking and parcels" },
  { id: "returns", number: "04", label: "Returns & consumer rights", note: "Faults, remedies and refunds" },
  { id: "products", number: "05", label: "Product condition guide", note: "Pre-loved items and descriptions" },
  { id: "privacy", number: "06", label: "Privacy & personal information", note: "Collection, use and protection" },
  { id: "marketing", number: "07", label: "Marketing & cookies", note: "Emails, consent and tracking" },
  { id: "safety", number: "08", label: "Product safety & recalls", note: "Safety checks and concerns" },
  { id: "promotions", number: "09", label: "Promotions & gift cards", note: "Offers and future gift cards" },
  { id: "accounts", number: "10", label: "Accounts & website security", note: "Responsible website use" },
  { id: "terms", number: "11", label: "Website terms & intellectual property", note: "Website rules and content" },
  { id: "complaints", number: "12", label: "Complaints & dispute resolution", note: "How to raise an issue" },
  { id: "business", number: "13", label: "Business information & records", note: "Operator, legal and tax details" },
  { id: "accessibility", number: "14", label: "Accessibility & updates", note: "Using and updating this site" },
];

const faqs = [
  { question: "Does adding an item to my bag reserve it?", answer: "No. Items remain available for purchase until an order has been accepted and payment successfully confirmed. Many pieces are one-off finds, so another customer may purchase an item first." },
  { question: "Can I return an item because I changed my mind?", answer: "There is no general statutory right to return an online purchase simply because you changed your mind. Any voluntary change-of-mind arrangement will be stated separately. Your rights under the Consumer Guarantees Act and other applicable law are not affected." },
  { question: "Does Fate & Found charge GST?", answer: "Fate & Found is not currently registered for GST and does not separately charge GST. This statement will be updated if the store's GST status changes." },
  { question: "How do I request my personal information?", answer: "Contact us through the Contact page and clearly label your message as a privacy request. You can ask for access to personal information we hold about you or request correction of information that is inaccurate." },
  { question: "What if an item is faulty or not as described?", answer: "Contact us with your order number, a description of the issue and photographs where useful. We will assess the issue under the Consumer Guarantees Act 1993 and other applicable law. The appropriate remedy depends on the circumstances and seriousness of the failure." },
];

export default function PoliciesPage() {
  return (
    <main className="site-shell policy-page">
      <div className="policy-frame">
        <header className="policy-hero">
          <div className="policy-hero-topline">
            <p className="eyebrow">FATE &amp; FOUND · STORE POLICIES</p>
            <span className="policy-updated">LAST UPDATED · 28 DECEMBER 2026</span>
          </div>
          <h1>Clarity is<br /><em>always in style.</em></h1>
          <p className="policy-intro">A complete guide to shopping with Fate &amp; Found. These policies explain how the store operates, what to expect before and after checkout, your rights under New Zealand law, and how we handle customer information. Please read the sections relevant to your visit or purchase.</p>
          <div className="policy-trust-row">
            <article><span className="policy-trust-icon">01</span><div><strong>Clear store information</strong><p>Pricing, orders and delivery explained.</p></div></article>
            <article><span className="policy-trust-icon">02</span><div><strong>Privacy matters</strong><p>Personal information handled with care.</p></div></article>
            <article><span className="policy-trust-icon">03</span><div><strong>Your rights are protected</strong><p>New Zealand consumer law still applies.</p></div></article>
          </div>
          <div className="policy-jump-heading"><div><p className="eyebrow">YOUR STORE POLICY GUIDE</p><h2>Find what you <em>need.</em></h2></div><span>14 TOPICS</span></div>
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
            <p>We aim to make shopping straightforward and fair. These policies are written for a New Zealand online store and should be read alongside the information shown on each product page and during checkout.</p>
          </div>

          <section id="orders" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">01</span><p className="eyebrow">BEFORE YOU CHECK OUT</p><h3>Orders &amp;<br /><em>availability.</em></h3></div>
            <div className="policy-copy">
              <h4>One-off pieces and stock availability</h4>
              <p>Fate &amp; Found offers pre-loved clothing and individual finds. Many listings are unique or available in limited quantities. Adding an item to your shopping bag does not reserve it. Availability is confirmed when the order is accepted and payment is successfully confirmed.</p>
              <h4>Submitting and accepting an order</h4>
              <p>Before submitting an order, review the product, quantity, price, delivery option, delivery address and total. An automated order or payment acknowledgement confirms that the request has been received; where a genuine issue prevents fulfilment, we will contact you and explain the available options. We will not knowingly rely on an obvious error to mislead a customer.</p>
              <h4>Accurate customer details</h4>
              <p>You are responsible for entering accurate contact and delivery details. If something is wrong, contact us promptly with your order number. We will try to help, but changes may not be possible once an order has been packed, dispatched or otherwise processed.</p>
              <h4>Order cancellation</h4>
              <p>If you need to cancel, contact us as soon as possible. We will consider the stage of fulfilment and applicable law. Nothing in this policy removes a cancellation or other remedy available under New Zealand law.</p>
              <h4>Electronic communications</h4>
              <p>Order confirmations, receipts and service messages may be sent electronically to the email address you provide. Keep your order emails until your purchase has been completed and any issue resolved. Electronic transactions and communications may create legally binding agreements where the legal requirements for a contract are met.</p>
            </div>
          </section>

          <section id="payment" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">02</span><p className="eyebrow">CHECKOUT &amp; CHARGES</p><h3>Payment,<br /><em>pricing &amp; GST.</em></h3></div>
            <div className="policy-copy">
              <h4>Currency and advertised prices</h4>
              <p>Prices on the website are displayed in New Zealand dollars (NZD). The amount payable for an order, including delivery and any other applicable charges disclosed to you, is shown at checkout before you confirm payment. Review the final total before submitting your order. We aim to ensure prices and promotions are accurate and not misleading.</p>
              <h4>GST status</h4>
              <p>Fate &amp; Found is not currently registered for Goods and Services Tax (GST) and does not separately charge GST. Prices are not represented as GST-inclusive prices charged by a GST-registered business. We will update this disclosure if our GST registration status changes. GST registration obligations depend on taxable turnover and other circumstances, not simply whether a business makes a profit.</p>
              <h4>Payment processing</h4>
              <p>Online card payments are processed by Stripe. Payment details are handled through Stripe's payment services. Fate &amp; Found does not intend to store full card numbers or card security codes on its own store database. Stripe's own terms and privacy information also apply to its processing of payment information.</p>
              <h4>Payment confirmation and duplicate charges</h4>
              <p>An order is treated as paid once the payment provider confirms successful payment and the store records the order. If a payment appears to have been taken but no confirmation arrives, contact us before trying again so we can investigate and reduce the risk of a duplicate payment.</p>
              <h4>Pricing or listing errors</h4>
              <p>If we identify a genuine error in a price, description or listing, we will investigate and contact affected customers where appropriate. We will handle any proposed cancellation, correction or refund consistently with the Fair Trading Act 1986, the Consumer Guarantees Act 1993 and the circumstances of the order. We do not claim an unrestricted right to cancel an already formed contract simply because a price has changed.</p>
              <h4>Receipts and records</h4>
              <p>Order confirmations and payment records are provided electronically where available. As Fate &amp; Found is not currently GST registered, it does not issue GST tax invoices as a GST-registered supplier. This does not remove any obligation to provide ordinary proof of purchase or other information required by law.</p>
            </div>
          </section>

          <section id="delivery" className="policy-section">
            <span id="shipping" className="policy-anchor" aria-hidden="true" />
            <div className="policy-section-heading"><span className="policy-section-number">03</span><p className="eyebrow">GETTING IT TO YOU</p><h3>Delivery &amp;<br /><em>collection.</em></h3></div>
            <div className="policy-copy">
              <h4>Delivery areas and costs</h4>
              <p>Standard shipping is calculated by parcel weight. Free standard shipping applies when the item subtotal is NZ$100 or more. A NZ$6 rural-delivery surcharge applies when a rural address is selected. Parcels over 5kg require a separate delivery arrangement. The final delivery charge and order total are shown in Stripe checkout before payment.</p>
              <h4>Processing and dispatch</h4>
              <p>We aim to prepare and dispatch paid orders within the timeframe stated on the website or communicated for the order. If no specific dispatch timeframe is stated, we will process the order within a reasonable time. Dispatch estimates are not the same as courier delivery estimates. If an unexpected delay materially affects fulfilment, we will provide an update and discuss the available options.</p>
              <h4>Delivery addresses and tracking</h4>
              <p>Please provide a complete New Zealand address, including unit, flat, rural delivery or other details required by the courier. Tracking information will be provided when available to us. Courier estimates can be affected by weather, public holidays, rural routes, network disruption and other events.</p>
              <h4>Responsibility for delivery</h4>
              <p>Where we arrange delivery, we remain responsible for addressing delivery problems in accordance with applicable consumer law. If a parcel is lost, delivered to the wrong place or arrives damaged, contact us rather than assuming you must resolve the issue solely with the courier. We may ask for photographs, packaging details or other information to investigate.</p>
              <h4>Collection arrangements</h4>
              <p>Collection is available only where it is expressly offered or agreed for the order. Wait for confirmation of the collection location, date and instructions before travelling. Do not attend an unconfirmed address. Any collection instructions provided for a particular order must be followed.</p>
              <h4>Incorrect or incomplete addresses</h4>
              <p>If an address supplied at checkout is incomplete or incorrect, contact us immediately. Additional courier charges, redirection or return-to-sender costs may arise. We will explain any proposed charge before asking you to pay it and will consider the circumstances and applicable law.</p>
            </div>
          </section>

          <section id="returns" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">04</span><p className="eyebrow">YOUR CONSUMER RIGHTS</p><h3>Returns &amp;<br /><em>refunds.</em></h3></div>
            <div className="policy-copy">
              <div className="policy-rights-note"><strong>Your legal rights come first.</strong><p>Nothing in our policies limits or excludes rights or remedies that cannot legally be limited or excluded under New Zealand law.</p></div>
              <h4>Consumer Guarantees Act 1993</h4>
              <p>Where the Consumer Guarantees Act 1993 (CGA) applies, goods must meet the consumer guarantees that apply to the transaction. Depending on the circumstances, these include acceptable quality, fitness for a disclosed purpose, correspondence with description, and relevant title and delivery guarantees. The fact that an item is pre-loved does not automatically remove CGA protection.</p>
              <h4>Pre-loved condition and disclosed faults</h4>
              <p>The item's age, price, description, disclosed condition, known faults and what a reasonable customer would understand from the listing may be relevant when assessing acceptable quality. A fault clearly and specifically disclosed before purchase may be treated differently from an undisclosed fault. General wording such as "pre-loved" is not a blanket exclusion of consumer guarantees.</p>
              <h4>What to do if something is wrong</h4>
              <p>If an item is faulty, unsafe, damaged, not of acceptable quality or materially different from its description, contact us with your order number, a clear explanation and photographs where useful. Please contact us promptly so the issue can be assessed. We may ask reasonable questions or request an inspection of the item.</p>
              <h4>Repairs, replacements and refunds</h4>
              <p>The appropriate remedy depends on the type and seriousness of the failure and the CGA. Where a failure can be remedied and is not of a substantial character, the supplier may have an opportunity to remedy it within a reasonable time. For a failure of a substantial character, or where the supplier does not remedy a failure as required, the consumer may have the right to reject the goods and choose an available remedy, which can include a refund or replacement. We will assess each case under the law rather than apply a blanket no-refunds rule.</p>
              <h4>Change of mind and sizing</h4>
              <p>New Zealand law does not generally require a retailer to accept a return simply because a customer changes their mind, orders the wrong size or no longer wants an item. Any voluntary change-of-mind return offer will be stated separately and its conditions will apply only to that voluntary offer. This does not affect your statutory rights where goods fail to meet a consumer guarantee.</p>
              <h4>How to make a request</h4>
              <p>Use the <a href="/returns/">returns and refunds request form</a> or <a href="/contact-us/">contact us</a>. Include your order number, the item concerned and details of the issue. Please wait for instructions before sending an item back, unless the law requires otherwise. We will explain the next steps and any relevant return arrangements.</p>
              <p className="policy-resource-links">Official guidance: <a href="https://www.consumerprotection.govt.nz/general-help/consumer-laws/consumer-guarantees-act" target="_blank" rel="noopener noreferrer">Consumer Guarantees Act</a> · <a href="https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/change-of-mind" target="_blank" rel="noopener noreferrer">Change-of-mind purchases</a>.</p>
            </div>
          </section>

          <section id="products" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">05</span><p className="eyebrow">KNOW WHAT YOU ARE BUYING</p><h3>Product condition<br /><em>& descriptions.</em></h3></div>
            <div className="policy-copy">
              <h4>Pre-loved product descriptions</h4>
              <p>Each product should be assessed and described honestly. Listings may include brand, labelled size, estimated fit, measurements, material information, condition and visible signs of wear. Not every garment has a complete original label or verifiable material information; where information is unknown, we should not guess or present an estimate as fact.</p>
              <h4>Condition descriptions</h4>
              <p>Condition labels are intended to help customers understand the item's visible state, not to replace the written description or photographs. "New" or "unused" should be used only where accurate. "Like new", "excellent", "good" or "fair" should be supported by the item's actual condition and any relevant wear or defects should be described specifically.</p>
              <h4>Known flaws and photographs</h4>
              <p>Known stains, holes, pilling, fading, missing buttons, repairs, odours or other material issues should be disclosed clearly before purchase. Photographs should fairly represent the item. Screen settings and lighting can affect how colours appear, but this does not excuse a materially misleading image or description.</p>
              <h4>Measurements and fit</h4>
              <p>Measurements are provided where available and are a guide only; garment sizing can vary by brand, era, cut and fit. Compare the listed measurements with a similar garment you own. A size label should not be changed or guessed to imply a guaranteed fit.</p>
              <h4>Labelling and product information</h4>
              <p>Where applicable, we will take reasonable care to comply with New Zealand consumer information standards and product-labelling requirements, including requirements relevant to clothing and footwear. Material, fibre, care and country-of-origin information will not be invented where it cannot be verified. A missing label does not remove any other legal obligation that applies to the product.</p>
              <h4>Fair Trading Act</h4>
              <p>Product claims, brand references, photographs, prices and promotional statements must not be false or misleading. If you believe a listing contains a material error, contact us so we can investigate.</p>
            </div>
          </section>

          <section id="privacy" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">06</span><p className="eyebrow">YOUR INFORMATION</p><h3>Privacy &amp;<br /><em>personal information.</em></h3></div>
            <div className="policy-copy">
              <h4>Who this policy applies to</h4>
              <p>This privacy information applies when you browse or use the Fate &amp; Found website, create an account, place an order, contact us, submit a return request or otherwise interact with the store. Fate &amp; Found handles personal information in accordance with the Privacy Act 2020 and its information privacy principles.</p>
              <h4>Information we may collect</h4>
              <p>Depending on how you use the store, information may include your name, email address, telephone number, delivery and billing details, account identifiers, order history, items purchased, payment status and transaction references, messages, return or complaint details, and information you choose to provide. Technical information may include IP address, device and browser details, pages visited, referral information and interactions with the website or analytics tools.</p>
              <h4>Why we collect and use information</h4>
              <p>We collect and use information where reasonably necessary to create and manage accounts, process orders and payments, deliver purchases, manage stock, provide customer service, handle returns and complaints, respond to privacy requests, maintain business and tax records, protect the website, prevent fraud or misuse, understand website performance, and meet legal obligations. We aim to collect only information needed for these purposes.</p>
              <h4>What happens if you do not provide information</h4>
              <p>You can browse some parts of the website without providing personal information. If you choose not to provide information required for an order, account feature, delivery or customer request, we may be unable to complete that transaction or provide the requested service. We will identify required fields in the relevant form or checkout flow where practical.</p>
              <h4>Service providers and disclosures</h4>
              <p>We use third-party providers to support the website and store. These currently include Stripe for online payment processing, Supabase for database and related application services, GitHub Pages for website hosting and delivery, and Metricool for website analytics/tracking. Depending on the transaction, information may also be shared with courier or delivery providers and communication providers so they can perform the requested service. Providers may process information under their own terms and privacy policies. We do not sell customer personal information.</p>
              <h4>Overseas processing and disclosure</h4>
              <p>Some service providers or their infrastructure may process or store information outside New Zealand. The location of processing can depend on the provider, service configuration and infrastructure. Where personal information is disclosed to an overseas organisation, Fate &amp; Found must consider and comply with the applicable requirements of Information Privacy Principle 12, including whether the recipient is subject to comparable safeguards or another permitted basis for disclosure. Contact us if you would like further information about a particular provider or disclosure.</p>
              <h4>Cookies, local storage and analytics</h4>
              <p>The website may use essential browser storage or similar technologies to support features such as the shopping bag, account sessions and preferences. Metricool tracking is used to understand website activity and performance. These technologies may collect technical and usage information such as device/browser details, pages visited and interaction data. You can manage browser storage and tracking preferences through available browser controls; disabling some technologies may affect website functionality. We will provide any consent or preference controls required for technologies and data uses that we introduce.</p>
              <h4>Storage, security and access controls</h4>
              <p>We take reasonable steps to protect personal information against loss, unauthorised access, use, modification or disclosure. These steps may include access restrictions, account controls, service-provider safeguards and secure transmission. No internet transmission or storage system can be guaranteed completely secure. Access to personal information should be limited to people and providers who need it for legitimate store functions.</p>
              <h4>Retention and deletion</h4>
              <p>We keep personal information only for as long as it is reasonably required for the purpose for which it was collected, to resolve disputes, protect the store or meet legal obligations. Some business and tax records must be retained for statutory periods, which can include at least seven years under tax recordkeeping rules. When information is no longer required, we take reasonable steps to securely delete it or de-identify it, subject to backups and legal retention requirements.</p>
              <h4>Access and correction rights</h4>
              <p>You may request access to personal information we hold about you and ask us to correct information that is inaccurate. Contact us through the <a href="/contact-us/">Contact page</a> and identify your message as a privacy request. We may ask for information to verify your identity and will respond within the time required by the Privacy Act. If we do not make a requested correction, you may ask us to attach a statement of correction where the Act provides for this.</p>
              <h4>Information collected indirectly — IPP 3A</h4>
              <p>If Fate &amp; Found collects personal information about you from someone other than you, we will take reasonable steps to notify you as required by Information Privacy Principle 3A, unless an exception applies. The notice will explain that the information was collected, why it was collected, intended recipients, the identity and contact details of the collecting and holding agencies, any relevant legal authority, and your access and correction rights. This principle took effect on 1 May 2026.</p>
              <h4>Privacy complaints and breaches</h4>
              <p>If you have a privacy concern, contact us through the Contact page and mark it "Privacy complaint". We will investigate and respond. If a privacy breach has caused or is likely to cause serious harm, the Privacy Act requires notification to the Privacy Commissioner and affected people as soon as practicable. We will follow the statutory notification requirements, including the applicable 72-hour expectation for reporting a notifiable breach.</p>
              <h4>Privacy officer</h4>
              <p>Fate &amp; Found is responsible for handling privacy requests and concerns. Contact our Privacy Officer at <a href="mailto:Fateandfound1@gmail.com">Fateandfound1@gmail.com</a> or through the <a href="/contact-us/">Contact page</a>. We will direct your message to the person responsible for privacy matters.</p>
              <p className="policy-resource-links">Privacy guidance: <a href="https://www.privacy.org.nz/" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner</a> · <a href="https://www.privacy.org.nz/privacy-principles/3a/" target="_blank" rel="noopener noreferrer">Information Privacy Principle 3A</a>.</p>
            </div>
          </section>

          <section id="marketing" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">07</span><p className="eyebrow">MESSAGES &amp; TRACKING</p><h3>Marketing,<br /><em>emails & cookies.</em></h3></div>
            <div className="policy-copy">
              <h4>Service messages versus marketing</h4>
              <p>We may send transactional messages needed to complete an order or respond to a request, such as order confirmations, payment notices, delivery updates, security messages and customer-service replies. These are different from promotional messages.</p>
              <h4>Marketing consent</h4>
              <p>We will send commercial electronic messages only where we have a lawful basis to do so under the Unsolicited Electronic Messages Act 2007, such as express, inferred or deemed consent where the legal requirements are met. We will not treat an order or account registration alone as automatic permission to send unrelated marketing where consent is required.</p>
              <h4>Identification and unsubscribe</h4>
              <p>Commercial electronic messages will identify the sender and include accurate contact information and a clear, functional unsubscribe facility as required by law. You can opt out using the unsubscribe instructions in the message. We will action unsubscribe requests within the statutory timeframe. Opting out of marketing will not stop essential service messages about an existing order or account.</p>
              <h4>Cookies and analytics preferences</h4>
              <p>Essential storage supports the operation of the store. Analytics and tracking technologies help us understand site usage. You can adjust browser settings to restrict or clear cookies and local storage, although some features may stop working. We will not describe analytics as anonymous unless the relevant configuration and data flows support that claim.</p>
              <h4>Third-party platforms</h4>
              <p>If you follow or interact with Fate &amp; Found on social media, the relevant platform's privacy and advertising terms also apply. We do not control how an external platform collects or uses information on its own services.</p>
            </div>
          </section>

          <section id="safety" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">08</span><p className="eyebrow">SAFE PRODUCTS</p><h3>Product safety<br /><em>& recalls.</em></h3></div>
            <div className="policy-copy">
              <h4>Product checks</h4>
              <p>We aim to inspect items before listing and dispatch, taking account of the product type and its pre-loved nature. Items known to be unsafe, subject to a relevant recall, or prohibited from sale will not knowingly be offered for sale. A visual check cannot guarantee that every hidden or latent defect will be identified.</p>
              <h4>Safety concerns and recalls</h4>
              <p>If you identify a safety concern, stop using the item and contact us with your order details, photographs and a description of the issue. We will assess the concern, investigate where appropriate and take steps required by law. If a product recall or safety notice affects an item sold by us, we will take appropriate action and contact affected customers where reasonably possible.</p>
              <h4>Customer cooperation</h4>
              <p>Please follow any safety instructions or recall notice we provide. If a product presents an immediate risk, do not continue using it while the issue is being assessed.</p>
              <h4>Applicable standards</h4>
              <p>Products must comply with applicable New Zealand product safety rules and prohibitions. Pre-loved status is not permission to sell an unsafe or prohibited product.</p>
            </div>
          </section>

          <section id="promotions" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">09</span><p className="eyebrow">OFFERS & FUTURE FEATURES</p><h3>Promotions &amp;<br /><em>gift cards.</em></h3></div>
            <div className="policy-copy">
              <h4>Promotional offers and discount codes</h4>
              <p>Any promotion will be subject to the specific conditions displayed with it, including dates, eligibility, minimum spend, product exclusions, stock limits and whether codes can be combined. We will communicate material conditions clearly before purchase. Offers cannot be applied retrospectively unless the promotion says otherwise or the law requires it.</p>
              <h4>Sale prices and advertising claims</h4>
              <p>Discounts, recommended prices, "was/now" prices, scarcity statements and promotional claims must be genuine and not misleading. We will not knowingly use false reference prices, fake reviews, fabricated urgency or misleading claims about stock or savings.</p>
              <h4>Gift cards</h4>
              <p>If Fate &amp; Found introduces gift cards, the purchase and redemption conditions, expiry date (if any), balance checking, lost or stolen card process and any applicable statutory protections will be disclosed before purchase. No gift card is offered by this policy unless it is separately made available on the website with its own terms.</p>
              <h4>Errors and availability</h4>
              <p>Promotions are subject to availability and any clearly stated conditions. If an offer contains an obvious error, we will investigate and deal with affected orders fairly and consistently with the Fair Trading Act and other applicable law.</p>
            </div>
          </section>

          <section id="accounts" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">10</span><p className="eyebrow">ACCOUNT RESPONSIBILITY</p><h3>Accounts &amp;<br /><em>website security.</em></h3></div>
            <div className="policy-copy">
              <h4>Account details</h4>
              <p>If you create an account, provide accurate information and keep your sign-in credentials confidential. You are responsible for activity carried out through your account to the extent permitted by law. Tell us promptly if you suspect unauthorised access or believe your account details have been compromised.</p>
              <h4>Prohibited activity</h4>
              <p>You must not attempt to access another person's account, interfere with the website, introduce malicious code, probe or bypass security controls, scrape or misuse personal information, submit fraudulent orders, or use the website for unlawful purposes.</p>
              <h4>Account restrictions and closure</h4>
              <p>We may investigate suspected misuse and may restrict or suspend access where reasonably necessary to protect customers, the store or the website, or to comply with law. Where practical, we will explain the reason. Account closure does not remove legal rights relating to previous purchases or our obligations to retain certain records.</p>
              <h4>Security limitations</h4>
              <p>We take reasonable steps to maintain website security but cannot guarantee uninterrupted access or that every online risk can be eliminated. Do not send full payment card details or passwords through contact forms or ordinary email.</p>
            </div>
          </section>

          <section id="terms" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">11</span><p className="eyebrow">USING THIS WEBSITE</p><h3>Website terms &amp;<br /><em>intellectual property.</em></h3></div>
            <div className="policy-copy">
              <h4>Website use</h4>
              <p>By using the website, you agree to use it lawfully and not to disrupt its operation, compromise security, interfere with another person's use, or misuse website forms, accounts or content. These terms apply alongside any specific terms shown during checkout or for a particular service.</p>
              <h4>Product information and availability</h4>
              <p>We take reasonable care to keep product information, photographs and availability accurate. Minor screen or lighting differences may occur, but listings must still fairly represent the goods. If a material error is identified, we will address it in accordance with applicable law.</p>
              <h4>Intellectual property</h4>
              <p>Website text, original photography, graphics, design, logos and Fate &amp; Found branding are owned by Fate &amp; Found or used with permission, unless otherwise stated. Copyright, trade mark and other intellectual property laws may protect this material. You may view and use the website for personal, non-commercial shopping purposes. You must not reproduce, adapt, publish, distribute or commercially exploit our original material without permission, except where permitted by law.</p>
              <h4>Third-party names and links</h4>
              <p>Third-party brand names and trade marks remain the property of their respective owners and are used only to identify products or services where appropriate. Links to external websites are provided for convenience. We do not control external websites and are not responsible for their content, security or privacy practices.</p>
              <h4>Website availability and changes</h4>
              <p>We may maintain, update or temporarily suspend parts of the website for security, technical or operational reasons. We do not guarantee uninterrupted or error-free access. We will take reasonable care to keep important store information accessible.</p>
              <h4>Consumer rights and governing law</h4>
              <p>These policies are governed by New Zealand law. Nothing in these terms excludes, restricts or modifies a consumer guarantee, right or remedy that cannot lawfully be excluded, restricted or modified. If a term is unenforceable, the remaining terms continue to apply to the extent permitted by law.</p>
              <h4>Changes to these policies</h4>
              <p>We may update these policies to reflect changes to the store, services, technology or law. The latest version and its update date will be published on this page. A change does not retrospectively remove rights already accrued or change an existing order contract where the law does not permit it.</p>
            </div>
          </section>

          <section id="complaints" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">12</span><p className="eyebrow">WE WANT TO PUT THINGS RIGHT</p><h3>Complaints &amp;<br /><em>disputes.</em></h3></div>
            <div className="policy-copy">
              <h4>How to raise a concern</h4>
              <p>Contact us through the <a href="/contact-us/">Contact page</a> or the <a href="/returns/">returns request form</a>. Include your name, order number (if applicable), the product concerned and a clear explanation of what happened and what outcome you are seeking. Do not include full card numbers, passwords or other unnecessary sensitive information.</p>
              <h4>How we handle complaints</h4>
              <p>We will review the information, may ask reasonable follow-up questions and aim to acknowledge your complaint within a reasonable time. We will investigate fairly and explain our decision and any proposed next steps. Response times may vary depending on the complexity of the issue and whether we need information from a delivery or service provider.</p>
              <h4>Escalation and external assistance</h4>
              <p>If we cannot resolve a consumer issue directly, you may seek independent guidance from Consumer Protection or the appropriate New Zealand agency. You may also have rights to take a dispute to the Disputes Tribunal or another forum with jurisdiction. Nothing in this policy requires you to give up a statutory right or prevents you from contacting a regulator.</p>
              <p className="policy-resource-links">Useful services: <a href="https://www.consumerprotection.govt.nz/" target="_blank" rel="noopener noreferrer">Consumer Protection</a> · <a href="https://www.disputestribunal.govt.nz/" target="_blank" rel="noopener noreferrer">Disputes Tribunal</a> · <a href="https://www.comcom.govt.nz/" target="_blank" rel="noopener noreferrer">Commerce Commission</a>.</p>
            </div>
          </section>

          <section id="business" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">13</span><p className="eyebrow">STORE OPERATOR INFORMATION</p><h3>Business details<br /><em>& records.</em></h3></div>
            <div className="policy-copy">
              <h4>Who operates the store</h4>
              <p>Fate &amp; Found is the trading name used by Keiana Meikle Wainohu, the legal operator of the New Zealand retail store. The formal business correspondence address is Whare Manaaki, 26 North Street, Palmerston North, New Zealand. This address is provided for formal business correspondence and legal notices; it is not necessarily a customer collection address. For order enquiries and customer service, use the <a href="/contact-us/">Contact page</a> or email <a href="mailto:Fateandfound1@gmail.com">Fateandfound1@gmail.com</a>.</p>
              <h4>Business contact and notices</h4>
              <p>For customer service, order enquiries, formal notices and general correspondence, email <a href="mailto:Fateandfound1@gmail.com">Fateandfound1@gmail.com</a> or use the published <a href="/contact-us/">Contact page</a>. Please include your order number where relevant. We may contact you using the details supplied for an order or request.</p>
              <h4>Tax and GST information</h4>
              <p>Fate &amp; Found is not currently registered for GST and does not separately charge GST. The business will monitor its taxable turnover and review its registration obligations if circumstances change. The general New Zealand GST registration threshold is based on taxable turnover of $60,000 in a 12-month period, or expected turnover reaching that amount, subject to the detailed rules and exceptions.</p>
              <h4>Business records</h4>
              <p>We keep records of orders, payments, refunds, expenses, customer communications and other business transactions as reasonably necessary to operate the store and meet legal obligations. Tax records generally need to be retained for at least seven years under Inland Revenue requirements. Personal information within those records remains subject to the Privacy Act and is not kept longer than legally or reasonably necessary.</p>
              <h4>Applicable laws</h4>
              <p>Depending on the product and transaction, relevant New Zealand laws may include the Consumer Guarantees Act 1993, Fair Trading Act 1986, Privacy Act 2020 (including Information Privacy Principle 3A), Unsolicited Electronic Messages Act 2007, Contract and Commercial Law Act 2017, product safety and consumer information regulations, and applicable tax legislation. This list is not exhaustive and does not replace the law itself.</p>
            </div>
          </section>

          <section id="accessibility" className="policy-section">
            <div className="policy-section-heading"><span className="policy-section-number">14</span><p className="eyebrow">ACCESS & POLICY UPDATES</p><h3>Accessibility<br /><em>& updates.</em></h3></div>
            <div className="policy-copy">
              <h4>Accessible shopping</h4>
              <p>We aim to make the website usable across devices and assistive technologies. We work to provide readable text, clear contrast, descriptive links, labelled forms, keyboard-friendly navigation and useful alternative text for meaningful images. If you encounter an accessibility barrier, please contact us and describe the page and issue so we can consider an improvement.</p>
              <h4>Policy version and interpretation</h4>
              <p>These policies are intended to explain our store practices in plain language. They are not a substitute for legislation or independent legal advice. If any statement conflicts with a mandatory legal requirement, the legal requirement prevails. We will update the page when material store practices or legal requirements change.</p>
              <h4>Contact us</h4>
              <p>For questions about these policies, orders, delivery, returns, privacy, product safety or complaints, use our <a href="/contact-us/">Contact page</a>. For a return or refund request, you can also use the <a href="/returns/">Returns page</a>.</p>
            </div>
          </section>

          <section className="policy-faq">
            <div className="policy-faq-heading"><p className="eyebrow">A FEW QUICK ANSWERS</p><h2>Still have a <em>question?</em></h2><p>These answers summarise common store questions. The detailed sections above and your statutory rights take precedence.</p></div>
            <div className="policy-faq-list">
              {faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}
            </div>
          </section>

          <section className="policy-contact">
            <div><p className="eyebrow">WE'RE HERE TO HELP</p><h2>Need a little <em>more clarity?</em></h2><p>If you have a question about an order, return, privacy request or any of these policies, contact us. Include your order number where relevant so we can find the right details.</p></div>
            <div className="policy-contact-actions"><a className="button dark-button" href="/contact-us/">Contact Fate &amp; Found <span aria-hidden="true">↗</span></a><a className="button outline-button" href="/returns/">Returns &amp; refunds <span aria-hidden="true">↗</span></a></div>
            <p className="policy-contact-footnote">These policies provide general store information. They do not replace or reduce any rights you have under New Zealand law.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
