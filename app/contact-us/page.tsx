"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

const enquiryTypes = ["General enquiry", "Shopping enquiry", "Clothing swap enquiry", "Order support", "Feedback"];

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [enquiryType, setEnquiryType] = useState("General enquiry");

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setSent(false);
    setError("");
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("from_name") || "").trim();
    const email = String(values.get("reply_to") || "").trim();
    const message = String(values.get("message") || "").trim();
    if (!supabase) {
      setError("The enquiry form is temporarily unavailable. Please try again later.");
      setBusy(false);
      return;
    }
    try {
      const { error: saveError } = await supabase.from("customer_enquiries").insert({
        enquiry_type: enquiryType,
        customer_name: name,
        customer_email: email,
        message,
      });
      if (saveError) throw saveError;
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      let notificationFailed = false;
      if (serviceId && templateId && publicKey) {
        try {
          await emailjs.send(serviceId, templateId, {
            to_email: "Fateandfound1@gmail.com",
            from_name: name,
            reply_to: email,
            enquiry_type: enquiryType,
            message,
            subject: "Fate & Found website enquiry — " + enquiryType,
          }, { publicKey, limitRate: { id: "fate-and-found-contact", throttle: 10000 } });
        } catch (sendError) {
          console.error("Contact enquiry notification failed", sendError);
          notificationFailed = true;
        }
      } else {
        notificationFailed = true;
      }
      form.reset();
      setEnquiryType("General enquiry");
      setSent(true);
      if (notificationFailed) setError("Your enquiry has been saved in the admin dashboard, but the email notification could not be sent.");
    } catch (submitError) {
      console.error("Contact enquiry could not be saved", submitError);
      setError("We couldn't save your enquiry. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ff-contact-page">
      <header className="ff-contact-header">
        <a className="ff-contact-brand" href="/" aria-label="Fate & Found home"><img src="/logo.svg" alt="Fate & Found" /></a>
        <nav aria-label="Contact page navigation">
          <a href="/">The shop</a>
          <a href="/meet-the-founder/">Our story</a>
          <a href="/partnerships/">Collaborations</a>
        </nav>
        <a className="ff-contact-header-link" href="/contact-us/#message">SEND A MESSAGE <span>↗</span></a>
      </header>

      <section className="ff-contact-hero">
        <div className="ff-contact-hero-copy">
          <p className="ff-contact-eyebrow">FATE &amp; FOUND · HERE TO HELP</p>
          <h1>Let's start a<br /><em>conversation.</em></h1>
          <p>Questions about a piece, an order, the Swap Shop or simply want to say hello? Choose the route that suits you and send our team a message.</p>
          <a className="ff-contact-primary" href="#message">GET IN TOUCH <span>↓</span></a>
        </div>
        <div className="ff-contact-hero-art" aria-hidden="true">
          <span className="ff-contact-orbit ff-contact-orbit-one" />
          <span className="ff-contact-orbit ff-contact-orbit-two" />
          <div className="ff-contact-art-card"><span>F&amp;F</span><i>✳</i><small>GOOD THINGS FIND THEIR WAY</small></div>
          <span className="ff-contact-art-note">A LITTLE NOTE GOES A LONG WAY</span>
        </div>
      </section>

      <section className="ff-contact-route-section">
        <div className="ff-contact-section-heading">
          <p className="ff-contact-eyebrow">POINT US IN THE RIGHT DIRECTION</p>
          <h2>What can we <em>help with?</em></h2>
          <p>Choose the topic closest to your question. It helps us understand what you need.</p>
        </div>
        <div className="ff-contact-route-grid">
          <a href="#message" onClick={() => setEnquiryType("Shopping enquiry")}><span>01</span><h3>Shopping &amp; products</h3><p>Questions about a listing, sizing, condition, availability or finding your next favourite.</p><b>ASK A QUESTION ↗</b></a>
          <a href="#message" onClick={() => setEnquiryType("Order support")}><span>02</span><h3>Orders &amp; support</h3><p>Need help with an order, collection or delivery? Send the details through here.</p><b>GET SUPPORT ↗</b></a>
          <a href="#message" onClick={() => setEnquiryType("Clothing swap enquiry")}><span>03</span><h3>The Swap Shop</h3><p>Ask about clothing swaps, accepted items and how to get involved.</p><b>ASK ABOUT SWAPPING ↗</b></a>
          <a href="/partnerships/"><span>04</span><h3>Partnerships</h3><p>Have a brand, creator, event or community collaboration in mind?</p><b>EXPLORE COLLABORATIONS ↗</b></a>
        </div>
      </section>

      <section className="ff-contact-message-section" id="message">
        <aside className="ff-contact-message-aside">
          <p className="ff-contact-eyebrow">WE'D LOVE TO HEAR FROM YOU</p>
          <h2>Send us a<br /><em>little note.</em></h2>
          <p>Complete the form and your enquiry will be sent to the Fate &amp; Found team. We aim to get back to you by email.</p>
          <div className="ff-contact-aside-detail"><span>01</span><p>Tell us what your message is about.</p></div>
          <div className="ff-contact-aside-detail"><span>02</span><p>Leave your contact details so we can reply.</p></div>
          <div className="ff-contact-aside-detail"><span>03</span><p>Our team will review your enquiry and be in touch.</p></div>
          <div className="ff-contact-socials"><a href="https://www.instagram.com/f.atefound/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://www.facebook.com/profile.php?id=61592854718625" target="_blank" rel="noopener noreferrer">Facebook ↗</a></div>
        </aside>
        <form className="ff-contact-form" onSubmit={submitEnquiry}>
          <div className="ff-contact-form-heading"><p className="ff-contact-eyebrow">YOUR MESSAGE</p><h2>How can we <em>help?</em></h2><p>Fields marked with * are required.</p></div>
          <label>WHAT IS THIS ABOUT? *
            <select name="enquiry_type" value={enquiryType} onChange={event => setEnquiryType(event.target.value)}>
              {enquiryTypes.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>
          <div className="ff-contact-form-row">
            <label>YOUR NAME *<input name="from_name" required maxLength={100} autoComplete="name" placeholder="Your name" /></label>
            <label>EMAIL ADDRESS *<input name="reply_to" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
          </div>
          <label>YOUR MESSAGE *<textarea name="message" required minLength={5} maxLength={5000} rows={6} placeholder="Write your message here..." /></label>
          <button className="ff-contact-submit" type="submit" disabled={busy}>{busy ? "SENDING…" : "SEND ENQUIRY"} <span>↗</span></button>
          {sent && <p className="ff-contact-success" role="status">Thank you. Your enquiry has been sent to Fate &amp; Found. We'll be in touch by email.</p>}
          {error && <p className="ff-contact-error" role="alert">{error}</p>}
          <p className="ff-contact-privacy">Your details will only be used to respond to this enquiry.</p>
        </form>
      </section>

      <section className="ff-contact-faq">
        <p className="ff-contact-eyebrow">A FEW QUICK ANSWERS</p>
        <h2>Before you <em>send us a message.</em></h2>
        <div>
          <details><summary>Where is the Swap Shop?</summary><p>Whare Manaaki, 26 North Street, Palmerston North. Please use road parking only; there is no driveway or residential parking.</p></details>
          <details><summary>Can I ask about a particular item?</summary><p>Yes. Include the product name or a link to the listing in your message so we can identify the piece.</p></details>
          <details><summary>How do I ask about a collaboration?</summary><p>Visit our Partnerships &amp; Collaborations page and use the dedicated proposal form.</p><a href="/partnerships/">Partnerships &amp; Collaborations ↗</a></details>
          <details><summary>How will you reply?</summary><p>We’ll use the email address you provide in the contact form to respond to your enquiry.</p></details>
        </div>
      </section>

      <footer className="ff-contact-footer"><a href="/">FATE <i>&amp;</i> FOUND</a><span>PRE-LOVED · RE-LOVED · RE-IMAGINED</span><a href="/">BACK TO THE SHOP ↑</a></footer>
    </main>
  );
}
