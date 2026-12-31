"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type LinkRow = {
  id: string;
  title: string;
  platform: string;
  handle: string;
  href: string;
  is_enabled: boolean;
  is_coming_soon: boolean;
  sort_order: number;
};

const platforms = ["website", "swap", "email", "founder", "instagram", "facebook", "tiktok", "youtube", "custom"];

export default function BusinessCardLinksManager() {
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [rows, setRows] = useState<LinkRow[]>([]);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  const [publicUrl] = useState("https://fateandfound.github.io/businesscardbonds/");

  const load = useCallback(async () => {
    if (!supabase) throw new Error("The Supabase connection is unavailable.");
    const { data, error } = await supabase.from("business_card_links")
      .select("id,title,platform,handle,href,is_enabled,is_coming_soon,sort_order")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    setRows((data || []) as LinkRow[]);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!supabase) throw new Error("The Supabase connection is unavailable.");
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          setMessage("Sign in through the main admin dashboard first.");
          return;
        }
        const { data: isAdmin, error: adminError } = await supabase.rpc("is_fate_found_admin");
        if (adminError) throw adminError;
        if (isAdmin !== true) {
          setMessage("This account is not authorised to manage Fate & Found links.");
          return;
        }
        setAllowed(true);
        await load();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load the link manager.");
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => { active = false; };
  }, [load]);

  function changeRow(id: string, field: keyof LinkRow, value: string | boolean | number) {
    setRows(current => current.map(row => row.id === id ? { ...row, [field]: value } as LinkRow : row));
  }

  function addLink() {
    const nextOrder = rows.length ? Math.max(...rows.map(row => row.sort_order)) + 10 : 10;
    setRows(current => [...current, {
      id: "draft-" + Date.now(),
      title: "",
      platform: "custom",
      handle: "",
      href: "",
      is_enabled: true,
      is_coming_soon: false,
      sort_order: nextOrder,
    }]);
  }

  async function saveRow(row: LinkRow) {
    if (!supabase) return;
    if (!row.title.trim()) { setMessage("Enter a link title before saving."); return; }
    if (!row.is_coming_soon && !/^https:\/\//i.test(row.href) && !/^mailto:/i.test(row.href)) {
      setMessage("Enter a valid https:// link or mailto: address, or mark this link as coming soon.");
      return;
    }
    setBusyId(row.id);
    setMessage("");
    const id = row.id.startsWith("draft-") ? "custom-" + Date.now() : row.id;
    const payload = { ...row, id, title: row.title.trim(), handle: row.handle.trim(), href: row.href.trim(), updated_at: new Date().toISOString() };
    const { error } = await supabase.from("business_card_links").upsert(payload);
    if (error) setMessage(error.message);
    else {
      setMessage("Link saved.");
      await load();
    }
    setBusyId("");
  }

  async function deleteRow(row: LinkRow) {
    if (row.id.startsWith("draft-")) {
      setRows(current => current.filter(item => item.id !== row.id));
      return;
    }
    if (!supabase || !window.confirm("Delete “" + row.title + "”?")) return;
    setBusyId(row.id);
    const { error } = await supabase.from("business_card_links").delete().eq("id", row.id);
    if (error) setMessage(error.message);
    else { setMessage("Link deleted."); await load(); }
    setBusyId("");
  }

  async function moveRow(row: LinkRow, direction: -1 | 1) {
    const client = supabase;
    if (!client) return;
    const ordered = [...rows].sort((a, b) => a.sort_order - b.sort_order);
    const index = ordered.findIndex(item => item.id === row.id);
    const otherIndex = index + direction;
    if (index < 0 || otherIndex < 0 || otherIndex >= ordered.length) return;
    [ordered[index], ordered[otherIndex]] = [ordered[otherIndex], ordered[index]];
    setBusyId(row.id);
    const results = await Promise.all(ordered.map((item, position) =>
      client.from("business_card_links").update({ sort_order: (position + 1) * 10, updated_at: new Date().toISOString() }).eq("id", item.id)
    ));
    const failure = results.find(result => result.error);
    if (failure?.error) setMessage(failure.error.message);
    else { setMessage("Link order updated."); await load(); }
    setBusyId("");
  }

  if (!ready) return <main className="admin-page ff-link-admin"><p>Loading link manager…</p></main>;
  if (!allowed) return <main className="admin-page ff-link-admin"><section className="ff-link-admin-panel"><h1>Business Card Links</h1><p>{message || "Admin access is required."}</p><a className="ff-link-admin-button" href="/admin/">Return to Quick Access</a></section></main>;

  return (
    <main className="admin-page ff-link-admin">
      <div className="ff-link-admin-inner">
        <header className="ff-link-admin-header">
          <div><p className="eyebrow">GROWTH &amp; INSIGHTS / BRAND LINKS</p><h1>Business Card <em>Links.</em></h1><p>Manage every destination on your public QR landing page. Changes appear on the page without changing the QR code.</p></div>
          <a className="ff-link-admin-preview" href={publicUrl} target="_blank" rel="noreferrer">Preview public page ↗</a>
        </header>
        <section className="ff-link-admin-panel">
          <div className="ff-link-admin-panel-heading"><div><h2>Public link page</h2><p>{publicUrl}</p></div><button type="button" className="ff-link-admin-button" onClick={addLink}>＋ Add a link</button></div>
          {message && <p className="ff-link-admin-message" role="status">{message}</p>}
          <div className="ff-link-admin-list">
            {rows.map((row, index) => <article className="ff-link-admin-row" key={row.id}>
              <div className="ff-link-admin-row-top"><span className="ff-link-admin-index">{String(index + 1).padStart(2, "0")} / LINK</span><div className="ff-link-admin-order"><button type="button" aria-label={"Move " + row.title + " up"} disabled={index === 0 || !!busyId} onClick={() => void moveRow(row, -1)}>↑</button><button type="button" aria-label={"Move " + row.title + " down"} disabled={index === rows.length - 1 || !!busyId} onClick={() => void moveRow(row, 1)}>↓</button></div></div>
              <div className="ff-link-admin-fields">
                <label>Title<input value={row.title} onChange={event => changeRow(row.id, "title", event.target.value)} placeholder="Link title"/></label>
                <label>Platform icon<select value={row.platform} onChange={event => changeRow(row.id, "platform", event.target.value)}>{platforms.map(platform => <option key={platform} value={platform}>{platform}</option>)}</select></label>
                <label>Handle or subtitle<input value={row.handle} onChange={event => changeRow(row.id, "handle", event.target.value)} placeholder="@username or short description"/></label>
                <label className="ff-link-admin-url">Destination URL<input type="url" value={row.href} onChange={event => changeRow(row.id, "href", event.target.value)} placeholder="https://… or mailto:…"/></label>
              </div>
              <div className="ff-link-admin-row-actions">
                <label className="ff-link-admin-check"><input type="checkbox" checked={row.is_enabled} onChange={event => changeRow(row.id, "is_enabled", event.target.checked)}/> Visible on public page</label>
                <label className="ff-link-admin-check"><input type="checkbox" checked={row.is_coming_soon} onChange={event => changeRow(row.id, "is_coming_soon", event.target.checked)}/> Coming soon (no destination yet)</label>
                <div><button type="button" className="ff-link-admin-button" disabled={busyId === row.id} onClick={() => void saveRow(row)}>{busyId === row.id ? "Saving…" : "Save link"}</button><button type="button" className="ff-link-admin-delete" disabled={!!busyId} onClick={() => void deleteRow(row)}>Delete</button></div>
              </div>
            </article>)}
          </div>
        </section>
        <p className="ff-link-admin-note">The QR code should point to the public page above. Editing, hiding or reordering links will not change that page address.</p>
      </div>
    </main>
  );
}
