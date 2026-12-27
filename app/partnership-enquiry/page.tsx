"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

export default function PartnershipEnquiryPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setSent(false);
    setError("");
    const form = event.currentTarget;
    const values = new FormData(form);
    const organisation = String(values.get("organisation") || "").trim();
    const contactName = String(values.get("contact_name") || "").trim();
    const email = String(values.get("email") || "").trim();
    const website = String(values.get("website") || "").trim();
    const collaborationType = String(values.get("collaboration_type") || "").trim();
    const idea = String(values.get("idea") || "").trim();
    const goals = String(values.get("goals") || "").trim();
    const timeframe = String(values.get("timeframe") || "").trim();
    const message = [
      "PARTNERSHIP / COLLABORATION ENQUIRY",
      "Organisation: " + organisation,
      "Contact name: " + contactName,
      "Email: " + email,
      "Website or social link: " + (website || "Not provided"),
      "Collaboration type: " + collaborationType,
      "Idea / proposal: " + idea,
      "What we'd like to achieve: " + (goals || "Not provided"),
      "Proposed timeframe: " + (timeframe || "Not provided"),
    ].join("\n\n");

    if (!supabase) {
      setError("The enquiry form is temporarily unavailable. Please try again later.");
      setBusy(false);
      return;
    }

    try {
      const { error: saveError } = await supabase.from("customer_enquiries").insert({
        enquiry_type: "Partnership / Collaboration",
        customer_name: contactName,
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
            from_name: contactName,
            reply_to: email,
            enquiry_type: "Partnership / Collaboration",
            message,
            subject: "Fate & Found partnership enquiry — " + organisation,
          }, { publicKey, limitRate: { id: "fate-and-found-partnership", throttle: 10000 } });
        } catch (sendError) {
          console.error("Partnership enquiry notification failed", sendError);
          notificationFailed = true;
        }
      } else {
        notificationFailed = true;
      }
      form.reset();
      setSent(true);
      if (notificationFailed) setError("Your enquiry has been saved. The email notification could not be sent, but the team can still view it in the admin dashboard.");
    } catch (submitError) {
      console.error("Partnership enquiry could not be saved", submitError);
      setError("We couldn't submit your enquiry. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="partnership-enquiry-page">
      <header className="partnership-enquiry-header">
        <a className="partnership-wordmark" href="/">FATE &amp; FOUND</a>
        <a href="/partnerships/">← Partnerships &amp; Collaborations</a>
      </header>

      <section className="partnership-enquiry-hero">
        <p className="eyebrow">LET'S BUILD SOMETHING TOGETHER</p>
        <h1>Start a <em>conversation.</em></h1>
        <p>Tell us about your organisation, your idea and what you would like to explore. We’ll review your proposal and get back to you.</p>
      </section>

      <div className="partnership-enquiry-layout">
        <aside className="partnership-enquiry-aside">
          <p className="eyebrow">PARTNERSHIPS &amp; COLLABORATIONS</p>
          <h2>Good things grow <em>together.</em></h2>
          <p>We’re open to thoughtful opportunities with brands, creators, community organisations and people with ideas that align with Fate &amp; Found.</p>
          <div className="enquiry-aside-note"><span>01</span><p>Share the idea. Tell us what you have in mind and who you hope to reach.</p></div>
          <div className="enquiry-aside-note"><span>02</span><p>We’ll review the details and consider whether it’s a good fit.</p></div>
          <div className="enquiry-aside-note"><span>03</span><p>We’ll contact you using the details you provide.</p></div>
          <a className="enquiry-back-link" href="/contact-us/">Looking for general enquiries? Contact us ↗</a>
        </aside>

        <form className="partnership-enquiry-form" onSubmit={submitEnquiry}>
          <div className="enquiry-form-heading">
            <p className="eyebrow">YOUR PROPOSAL</p>
            <h2>Tell us a little <em>more.</em></h2>
            <p>Fields marked with * are required.</p>
          </div>
          <label>ORGANISATION / BRAND NAME *<input name="organisation" required maxLength={160} placeholder="Your organisation or brand" /></label>
          <div className="enquiry-form-row">
            <label>YOUR NAME *<input name="contact_name" required maxLength={100} placeholder="Full name" /></label>
            <label>EMAIL ADDRESS *<input name="email" type="email" required maxLength={254} placeholder="you@example.com" /></label>
          </div>
          <label>WEBSITE OR SOCIAL LINK<input name="website" type="url" maxLength={500} placeholder="https://" /></label>
          <label>WHAT TYPE OF COLLABORATION? *
            <select name="collaboration_type" required defaultValue="">
              <option value="" disabled>Select an option</option>
              <option>Brand partnership</option>
              <option>Creator collaboration</option>
              <option>Community partnership</option>
              <option>Event or experience</option>
              <option>Other idea</option>
            </select>
          </label>
          <label>WHAT WOULD YOU LIKE TO EXPLORE? *<textarea name="idea" required minLength={10} maxLength={4000} rows={5} placeholder="Tell us about your idea, project or proposal..." /></label>
          <label>WHAT WOULD YOU LIKE TO ACHIEVE?<textarea name="goals" maxLength={2000} rows={3} placeholder="Share the goals or outcomes you're hoping for (optional)." /></label>
          <label>PROPOSED TIMEFRAME<input name="timeframe" maxLength={160} placeholder="e.g. March 2027, flexible, or to be discussed" /></label>
          <button className="button partnership-submit-button" type="submit" disabled={busy}>{busy ? "Submitting…" : "Send partnership enquiry"} <span>↗</span></button>
          {sent && <p className="partnership-form-success" role="status">Thank you. Your partnership enquiry has been submitted to Fate &amp; Found.</p>}
          {error && <p className="partnership-form-message" role="alert">{error}</p>}
          <p className="partnership-form-privacy">Your details will only be used to review and respond to this enquiry.</p>
        </form>
      </div>

      <footer className="partnership-enquiry-footer"><span>FATE &amp; FOUND</span><a href="/partnerships/">Partnerships &amp; Collaborations</a><a href="/">Back to the shop ↑</a></footer>
    </main>
  );
}
