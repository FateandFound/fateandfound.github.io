"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { supabase } from "@/lib/supabase";

type AgentLink = { label: string; href: string };
type Message = { id: number; role: "assistant" | "user"; text: string; links?: AgentLink[] };
type PendingTask = { title: string };
type Settings = {
  assistant_enabled: boolean;
  live_data_insights: boolean;
  task_assistance: boolean;
  product_assistance: boolean;
  customer_support_assistance: boolean;
  require_approval_for_changes: boolean;
  welcome_message: string;
};

const defaultSettings: Settings = {
  assistant_enabled: true,
  live_data_insights: true,
  task_assistance: true,
  product_assistance: true,
  customer_support_assistance: true,
  require_approval_for_changes: true,
  welcome_message: "Hi, I'm Melissa. I can check live workspace information, guide you to the right page and prepare approved operational tasks. What would you like me to look into?",
};

const destinations = [
  { label: "Product inventory", href: "/admin/products/", terms: ["product", "inventory", "stock", "sku", "barcode", "listing"], icon: "package" },
  { label: "Orders", href: "/admin/orders/", terms: ["order", "checkout", "payment", "purchase"], icon: "clipboard" },
  { label: "Customers", href: "/admin/customers/", terms: ["customer", "buyer", "account"], icon: "users" },
  { label: "Shipping & Fulfilment", href: "/admin/shipping-fulfilment/", terms: ["shipping", "postage", "dispatch", "delivery", "parcel"], icon: "truck" },
  { label: "Finance & Tax", href: "/admin/finance-tax/", terms: ["finance", "tax", "expense", "receipt", "income", "payout", "reconciliation"], icon: "wallet" },
  { label: "Daily Operations", href: "/admin/daily-operations/", terms: ["task", "checklist", "daily operations", "to do", "todo", "reminder"], icon: "calendar" },
  { label: "Swap Shop inventory", href: "/admin/swap-shop-inventory/", terms: ["swap shop", "swap inventory", "swap stock"], icon: "swap" },
  { label: "Sellers & Swaps", href: "/admin/sellers-swaps-hub/", terms: ["seller", "sellers", "swap request"], icon: "swap" },
  { label: "Social Media Studio", href: "/admin/social-media-studio/", terms: ["social media", "instagram", "tiktok", "facebook", "youtube", "content"], icon: "sparkles" },
  { label: "Reports & Analytics", href: "/admin/reports-hub/", terms: ["report", "analytics", "sales", "performance"], icon: "chart" },
  { label: "Enquiries & Support", href: "/admin/support-hub/", terms: ["enquiry", "enquiries", "support", "help customer"], icon: "inbox" },
  { label: "Team & Administration", href: "/admin/team-hub/", terms: ["team", "staff", "permission", "login", "account"], icon: "users" },
  { label: "Khatter team chat", href: "/admin/team/?tab=messages", terms: ["khatter", "message", "chat"], icon: "message" },
  { label: "Melissa Management", href: "/admin/melissa-management/", terms: ["melissa settings", "assistant settings"], icon: "settings" },
];

function Icon({ name, size = 17 }: { name: string; size?: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<string, ReactNode> = {
    sparkles: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z"/></>,
    package: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 5v1"/></>,
    truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M3 9h18M16 14h2"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m5 4h3"/></>,
    swap: <><path d="M4 7h15l-3-3M20 17H5l3 3"/><path d="M19 7v4M5 13v4"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/></>,
    inbox: <><path d="M4 4h16l2 11h-6l-2 3h-4l-2-3H2L4 4Z"/></>,
    message: <><path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 9h8M8 13h5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19 13.5a7.5 7.5 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1L13.6 3h-4L9.3 5.5a7.5 7.5 0 0 0-2.6 1l-2.4-1-2 3.5 2 1.5a7.5 7.5 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 0 0 2.6 1l.3 2.5h4l.3-2.5a7.5 7.5 0 0 0 2.6-1l2.4 1 2-3.5-2-1.5Z"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    sparkle: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    brain: <><path d="M12 4a4 4 0 0 0-7 2 4 4 0 0 0 0 7 4 4 0 0 0 7 5M12 4a4 4 0 0 1 7 2 4 4 0 0 1 0 7 4 4 0 0 1-7 5M12 4v16"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>{paths[name] ?? paths.sparkles}</svg>;
}

function aucklandDate() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

function money(value: number) {
  return new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD", maximumFractionDigits: 2 }).format(value);
}

function routeAnswer(question: string, pathname: string) {
  const q = question.toLowerCase();
  const matches = destinations.filter(item => item.terms.some(term => q.includes(term)));
  const links = matches.slice(0, 4).map(({ label, href }) => ({ label, href }));
  if (/where|find|open|go to|take me|navigate|which page/.test(q) && links.length) {
    return { text: "These are the closest workspace destinations. Open the page that matches what you need.", links };
  }
  if (/swap shop/.test(q)) {
    return { text: "Swap Shop stock is tracked separately from online product inventory. These links keep the two stock systems distinct.", links: [{ label: "Swap Shop inventory", href: "/admin/swap-shop-inventory/" }, { label: "Online product inventory", href: "/admin/products/" }] };
  }
  const current = destinations.find(item => pathname.startsWith(item.href.split("?")[0]));
  return {
    text: current
      ? "You are in " + current.label + ". I can check live operational records, find the right workspace and prepare tasks for your approval."
      : "I can navigate the workspace, check live product, order, enquiry and task records, and prepare approved daily tasks. Try asking for low stock, orders needing attention, today's work or a business overview.",
    links: [{ label: "Quick Access", href: "/admin/" }, { label: "Daily Operations", href: "/admin/daily-operations/" }, { label: "Product inventory", href: "/admin/products/" }],
  };
}

export default function MelissaAssistant({ fullPage = false }: { fullPage?: boolean }) {
  const pathname = usePathname() || "/admin/";
  const [authorized, setAuthorized] = useState(fullPage);
  const [open, setOpen] = useState(fullPage);
  const [draft, setDraft] = useState("");
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [busy, setBusy] = useState(false);
  const [agentStage, setAgentStage] = useState("");
  const [pendingTask, setPendingTask] = useState<PendingTask | null>(null);
  const [messages, setMessages] = useState<Message[]>([{ id: 1, role: "assistant", text: defaultSettings.welcome_message }]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const client = supabase;
    if (fullPage || !client) return;
    let live = true;
    const verify = async (hasSession: boolean) => {
      if (!hasSession) { if (live) setAuthorized(false); return; }
      const { data, error } = await client.rpc("is_fate_found_admin");
      if (live) setAuthorized(!error && data === true);
    };
    void client.auth.getSession().then(({ data }) => verify(!!data.session));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => void verify(!!session));
    return () => { live = false; subscription.unsubscribe(); };
  }, [fullPage]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let live = true;
    void client.from("melissa_settings")
      .select("assistant_enabled,live_data_insights,task_assistance,product_assistance,customer_support_assistance,require_approval_for_changes,welcome_message")
      .eq("id", true).maybeSingle()
      .then(({ data, error }) => {
        if (!live || error || !data) return;
        const next = { ...defaultSettings, ...data } as Settings;
        setSettings(next);
        if (next.welcome_message && messages.length === 1 && messages[0].id === 1) {
          setMessages([{ id: 1, role: "assistant", text: next.welcome_message }]);
        }
      });
    return () => { live = false; };
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, open, busy, pendingTask]);

  const logActivity = useCallback(async (eventType: string, summary: string, area = pathname) => {
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("melissa_activity_log").insert({ event_type: eventType, summary, area, created_by: user?.id || null });
  }, [pathname]);

  const getSnapshot = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    const today = aucklandDate();
    setAgentStage("Reading live store and operations data");
    const [products, published, orders, activeOrders, enquiries, tasks, swaps, lowStockRows] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }).is("archived_at", null),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_published", true).is("archived_at", null),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }).in("order_status", ["awaiting_payment", "processing", "ready_for_collection"]),
      supabase.from("customer_enquiries").select("id", { count: "exact", head: true }).in("status", ["new", "in_progress"]),
      supabase.from("daily_operations_tasks").select("id", { count: "exact", head: true }).lte("task_date", today).neq("status", "completed"),
      supabase.from("swap_shop_inventory").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id,name,stock_quantity,low_stock_threshold,stock_status").is("archived_at", null).limit(1000),
    ]);
    const lowStock = (lowStockRows.data || []).filter(row =>
      row.stock_status !== "sold" && (row.stock_quantity <= 0 || (row.low_stock_threshold > 0 && row.stock_quantity <= row.low_stock_threshold))
    );
    return {
      products: products.count,
      published: published.count,
      orders: orders.count,
      activeOrders: activeOrders.count,
      enquiries: enquiries.count,
      tasks: tasks.count,
      swaps: swaps.count,
      lowStock,
      errors: [products, published, orders, activeOrders, enquiries, tasks, swaps, lowStockRows].filter(result => result.error).length,
    };
  }, []);

  const answerSnapshot = useCallback(async (question: string) => {
    const data = await getSnapshot();
    const lines = [
      "Here is the latest read-only snapshot from your Fate & Found workspace:",
      "Online products: " + (data.products ?? "unavailable") + " (" + (data.published ?? "unavailable") + " published)",
      "Orders recorded: " + (data.orders ?? "unavailable") + " (" + (data.activeOrders ?? "unavailable") + " active or awaiting fulfilment)",
      "Customer enquiries needing attention: " + (data.enquiries ?? "unavailable"),
      "Open or overdue daily tasks: " + (data.tasks ?? "unavailable"),
      "Swap Shop items: " + (data.swaps ?? "unavailable") + " (kept separate from online listings)",
      "Low-stock items: " + data.lowStock.length,
    ];
    if (data.lowStock.length) lines.push("First stock alerts: " + data.lowStock.slice(0, 5).map(item => item.name + " (" + item.stock_quantity + " left)").join("; "));
    if (data.errors) lines.push("Note: " + data.errors + " data source(s) returned an error, so those values may be incomplete.");
    await logActivity("insight_viewed", "Viewed a live workspace overview.");
    return { text: lines.join("\n"), links: [{ label: "Reports & Analytics", href: "/admin/reports-hub/" }, { label: "Daily Operations", href: "/admin/daily-operations/" }] };
  }, [getSnapshot, logActivity]);

  const answerLowStock = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    setAgentStage("Checking product quantities and stock thresholds");
    const result = await supabase.from("products").select("id,name,sku,stock_quantity,low_stock_threshold,stock_status")
      .is("archived_at", null).neq("stock_status", "sold").order("stock_quantity", { ascending: true }).limit(1000);
    if (result.error) throw result.error;
    const rows = (result.data || []).filter(item => item.stock_quantity <= 0 || (item.low_stock_threshold > 0 && item.stock_quantity <= item.low_stock_threshold));
    if (!rows.length) return { text: "I couldn't find any active online listings at or below their configured low-stock threshold." , links: [{ label: "Product inventory", href: "/admin/products/" }] };
    return { text: "I found " + rows.length + " online listing(s) at or below their stock threshold:\n" + rows.slice(0, 12).map(item => "• " + item.name + " — " + item.stock_quantity + " left" + (item.sku ? " · " + item.sku : "")).join("\n") + (rows.length > 12 ? "\n…and " + (rows.length - 12) + " more." : ""), links: [{ label: "Review product inventory", href: "/admin/products/" }] };
  }, []);

  const answerOrders = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    setAgentStage("Reviewing orders that need attention");
    const result = await supabase.from("orders")
      .select("order_number,customer_name,total,order_status,payment_status,created_at")
      .in("order_status", ["awaiting_payment", "processing", "ready_for_collection"])
      .order("created_at", { ascending: false }).limit(8);
    if (result.error) throw result.error;
    if (!result.data?.length) return { text: "There are no orders in the current attention queue.", links: [{ label: "Open orders", href: "/admin/orders/" }] };
    return {
      text: "Orders currently in the attention queue:\n" + result.data.map(order => "• " + order.order_number + " — " + order.customer_name + " — " + money(Number(order.total)) + " — " + order.order_status.replaceAll("_", " ") + " / " + order.payment_status).join("\n"),
      links: [{ label: "Open order management", href: "/admin/orders/" }, { label: "Shipping & Fulfilment", href: "/admin/shipping-fulfilment/" }],
    };
  }, []);

  const answerTasks = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    const today = aucklandDate();
    setAgentStage("Checking today's tasks and overdue work");
    const result = await supabase.from("daily_operations_tasks").select("title,status,task_date,task_type")
      .lte("task_date", today).neq("status", "completed").order("task_date", { ascending: true }).limit(12);
    if (result.error) throw result.error;
    if (!result.data?.length) return { text: "There are no open tasks due today or earlier.", links: [{ label: "Daily Operations", href: "/admin/daily-operations/" }] };
    return {
      text: "Open tasks due today or earlier:\n" + result.data.map(task => "• " + task.title + " — " + task.status.replaceAll("_", " ") + " · " + task.task_date).join("\n"),
      links: [{ label: "Open Daily Operations", href: "/admin/daily-operations/" }],
    };
  }, []);

  const answerEnquiries = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    setAgentStage("Reviewing customer enquiries");
    const result = await supabase.from("customer_enquiries")
      .select("enquiry_type,customer_name,status,created_at")
      .in("status", ["new", "in_progress"])
      .order("created_at", { ascending: true }).limit(12);
    if (result.error) throw result.error;
    if (!result.data?.length) return { text: "There are no customer enquiries currently marked new or in progress.", links: [{ label: "Enquiries & Support", href: "/admin/support-hub/" }] };
    return { text: "Customer enquiries needing attention (" + result.data.length + " shown):\\n" + result.data.map(row => "• " + (row.customer_name || "Customer") + " — " + (row.enquiry_type || "General enquiry") + " · " + row.status.replaceAll("_", " ") + " · " + new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", dateStyle: "medium" }).format(new Date(row.created_at))).join("\\n"), links: [{ label: "Open Enquiries & Support", href: "/admin/support-hub/" }] };
  }, []);

  const answerRevenue = useCallback(async () => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    setAgentStage("Calculating recorded paid-order revenue");
    const result = await supabase.from("orders").select("total,created_at").eq("payment_status", "paid").order("created_at", { ascending: false }).limit(1000);
    if (result.error) throw result.error;
    const total = (result.data || []).reduce((sum, row) => sum + Number(row.total || 0), 0);
    const count = result.data?.length || 0;
    return { text: "Recorded paid orders in the latest 1,000 matching records: " + count + "\\nGross paid-order total: " + money(total) + "\\nThis is a database total, not a bank balance or net profit. Refunds, fees and external bank movements are not deducted here.", links: [{ label: "Finance & Tax", href: "/admin/finance-tax/" }, { label: "Reports & Analytics", href: "/admin/reports-hub/" }] };
  }, []);

  const answerProductSearch = useCallback(async (question: string) => {
    if (!supabase) throw new Error("The dashboard database connection is unavailable.");
    setAgentStage("Searching online product listings");
    const terms = question.toLowerCase().replace(/\\b(find|search|show|look for|which|what|product|products|listing|listings|inventory|stock|about|details|for|me|please)\\b/g, " ").replace(/[^a-z0-9 -]/g, " ").trim().split(/\\s+/).filter(term => term.length > 1).slice(0, 5);
    let query = supabase.from("products").select("name,brand,size,price,sku,stock_quantity,stock_status,is_published").is("archived_at", null).order("created_at", { ascending: false }).limit(20);
    if (terms.length) query = query.or(terms.map(term => "name.ilike.%" + term.replace(/[%_,]/g, "") + "%,brand.ilike.%" + term.replace(/[%_,]/g, "") + "%,sku.ilike.%" + term.replace(/[%_,]/g, "") + "%").join(","));
    const result = await query;
    if (result.error) throw result.error;
    if (!result.data?.length) return { text: "I couldn't find a matching active online listing. Try the product name, brand or SKU.", links: [{ label: "Product inventory", href: "/admin/products/" }] };
    return { text: "Matching online listings:\\n" + result.data.slice(0, 10).map(row => "• " + row.name + (row.brand ? " · " + row.brand : "") + (row.size ? " · size " + row.size : "") + " · " + money(Number(row.price)) + " · " + row.stock_quantity + " in stock · " + (row.is_published ? "published" : "draft") + (row.sku ? " · " + row.sku : "")).join("\\n"), links: [{ label: "Open product inventory", href: "/admin/products/" }] };
  }, []);

  const send = async (raw = draft) => {
    const value = raw.trim();
    if (!value || busy) return;
    setDraft("");
    const userId = Date.now();
    setMessages(old => [...old, { id: userId, role: "user", text: value }]);
    setBusy(true);
    setAgentStage("Understanding your request");
    try {
      const q = value.toLowerCase();
      let response: { text: string; links?: AgentLink[] } | null = null;

      if (settings.task_assistance && /\b(create|add|make|schedule|set up)\b.*\b(task|reminder|to-do|todo)\b/i.test(value)) {
        const cleaned = value
          .replace(/^.*?\b(?:task|reminder|to-do|todo)\b/i, "")
          .replace(/^\s*(?:to|for|about|called|named)?\s*/i, "")
          .replace(/\b(for today|today|for tomorrow|tomorrow)\b/ig, "")
          .replace(/[.?!]+$/g, "")
          .trim();
        if (cleaned.length < 2) {
          response = { text: "What should the task be called? I won't add anything until you approve the task preview." };
        } else {
          setPendingTask({ title: cleaned.slice(0, 180) });
          response = { text: "I've prepared a task for your Daily Operations list. It has not been saved. Review the title and confirm below to add it." };
        }
      } else if (settings.customer_support_assistance && /(enquir|customer message|support queue|unanswered|awaiting reply)/.test(q)) {
        response = await answerEnquiries();
      } else if (settings.live_data_insights && /(revenue|paid sales|paid orders|gross sales|how much.*sold)/.test(q)) {
        response = await answerRevenue();
      } else if (settings.product_assistance && /(find|search|show|look for|details|information).*(product|listing|sku|brand)|(?:product|listing)\\s+(?:named|called)/.test(q)) {
        response = await answerProductSearch(value);
      } else if (settings.live_data_insights && /(low stock|out of stock|stock alert|stock level|inventory alert)/.test(q)) {
        response = await answerLowStock();
      } else if (settings.live_data_insights && /(orders?|purchases?|fulfilment queue|fulfillment queue)/.test(q) && /(attention|open|active|pending|outstanding|need|status|show|list|what)/.test(q)) {
        response = await answerOrders();
      } else if (settings.task_assistance && /(tasks?|to do|todo|checklist|what should i do|today's work|todays work|overdue)/.test(q)) {
        response = await answerTasks();
      } else if (settings.live_data_insights && /(how many|how much|count|overview|summary|business status|what needs attention|status report|business update)/.test(q)) {
        response = await answerSnapshot(value);
      } else if (!settings.product_assistance && /(product|inventory|stock|sku|barcode)/.test(q)) {
        response = { text: "Product assistance is disabled in Melissa Management. I can still direct you to the inventory workspace, but automated AI product generation is not connected.", links: [{ label: "Melissa Management", href: "/admin/melissa-management/" }, { label: "Product inventory", href: "/admin/products/" }] };
      } else if (!settings.customer_support_assistance && /(customer|enquir|support|newsletter)/.test(q)) {
        response = { text: "Customer-support assistance is disabled in Melissa Management. You can still open the support workspace directly.", links: [{ label: "Enquiries & Support", href: "/admin/support-hub/" }] };
      } else {
        response = routeAnswer(value, pathname);
        if (!response.links?.length && /product|listing|seo|description/.test(q)) {
          response.links = [{ label: "Product inventory", href: "/admin/products/" }, { label: "Melissa Management", href: "/admin/melissa-management/" }];
        }
        if (!/where|find|open|go to|take me|navigate|which page|swap shop|product|inventory|stock|order|checkout|payment|shipping|postage|dispatch|delivery|finance|tax|expense|receipt|income|payout|customer|enquir|support|newsletter|marketing|team|staff|permission|login|account|khatter|message|report|analytics|sales|performance|task|checklist|daily operations|to do|todo|reminder/.test(q)) {
          response = { text: "I can run workspace tools for live stock alerts, open orders, outstanding tasks and business summaries, and I can prepare a Daily Operations task for your approval. I can use the connected workspace tools, but a general-purpose language model is not configured. Try one of the available actions below.", links: [{ label: "Check low stock", href: "/admin/products/" }, { label: "Review open orders", href: "/admin/orders/" }, { label: "Daily Operations", href: "/admin/daily-operations/" }] };
        }
      }

      setAgentStage("Preparing your result");
      setMessages(old => [...old, { id: userId + 1, role: "assistant", text: response?.text || "I couldn't complete that request.", links: response?.links }]);
      await logActivity("navigation_help", "Melissa handled a workspace request.", pathname);
    } catch (error) {
      setMessages(old => [...old, { id: userId + 1, role: "assistant", text: error instanceof Error ? error.message : "Melissa could not complete that operation. Please try again." }]);
      await logActivity("navigation_help", "A workspace request could not be completed.", pathname);
    } finally {
      setBusy(false);
      setAgentStage("");
    }
  };

  const confirmTask = async () => {
    if (!supabase || !pendingTask || busy) return;
    setBusy(true);
    setAgentStage("Saving the approved task");
    try {
      const { error } = await supabase.from("daily_operations_tasks").insert({
        task_type: "task",
        title: pendingTask.title,
        details: "Added from Melissa after explicit approval.",
        task_date: aucklandDate(),
        status: "open",
      });
      if (error) throw error;
      setPendingTask(null);
      setMessages(old => [...old, { id: Date.now(), role: "assistant", text: "Task added to Daily Operations. It is saved as open and dated for today in New Zealand time." , links: [{ label: "View Daily Operations", href: "/admin/daily-operations/" }] }]);
      await logActivity("task_prepared", "Created an approved Daily Operations task: " + pendingTask.title, "/admin/daily-operations/");
    } catch (error) {
      setMessages(old => [...old, { id: Date.now(), role: "assistant", text: error instanceof Error ? error.message : "The task could not be saved." }]);
    } finally {
      setBusy(false);
      setAgentStage("");
    }
  };

  const cancelTask = () => {
    setPendingTask(null);
    setMessages(old => [...old, { id: Date.now(), role: "assistant", text: "Task preview cancelled. Nothing was saved." }]);
  };

  const suggestions = [
    { label: "Business overview", prompt: "Give me a business overview", icon: "chart" },
    { label: "Low-stock alerts", prompt: "Show me low stock alerts", icon: "package" },
    { label: "Open orders", prompt: "Show me orders needing attention", icon: "clipboard" },
    { label: "Today's tasks", prompt: "What tasks are open or overdue?", icon: "calendar" },
  ];
  const panel = (
    <section className={fullPage ? "melissa-assistant-full" : "melissa-assistant-panel"} aria-label="Melissa workspace agent">
      <header className="melissa-agent-header">
        <div className="melissa-agent-identity">
          <span className="melissa-agent-avatar"><Icon name="sparkles" size={21}/></span>
          <span><strong>Melissa</strong><small>Fate &amp; Found · Workspace agent</small></span>
        </div>
        <div className="melissa-agent-header-actions">
          <span className="melissa-agent-online"><i/> Workspace connected</span>
          {!fullPage && <button type="button" onClick={() => setOpen(false)} aria-label="Close Melissa"><Icon name="close" size={18}/></button>}
        </div>
      </header>
      {fullPage && <div className="melissa-agent-hero"><p>YOUR BUSINESS WORKSPACE ASSISTANT</p><h1>Let's get it done.</h1><span>Ask for a live snapshot, a stock check, open orders or an operational task.</span></div>}
      <div className="melissa-agent-capability-row">
        <span><Icon name="chart" size={14}/> Live workspace data</span>
        <span><Icon name="clipboard" size={14}/> Task preparation</span>
        <span><Icon name="check" size={14}/> Approval before changes</span>
      </div>
      <div className="melissa-assistant-messages">
        {messages.map(message => (
          <article key={message.id} className={message.role === "user" ? "melissa-user-message" : "melissa-bot-message"}>
            {message.role === "assistant" && <span className="melissa-message-avatar"><Icon name="sparkles" size={14}/></span>}
            <div className="melissa-message-content">
              <p>{message.text}</p>
              {message.links && message.links.length > 0 && <nav className="melissa-agent-links">
                {message.links.map(link => <a key={link.href} href={link.href}><span>{link.label}</span><Icon name="arrow" size={13}/></a>)}
              </nav>}
            </div>
          </article>
        ))}
        {busy && <article className="melissa-bot-message melissa-agent-thinking"><span className="melissa-message-avatar"><Icon name="sparkles" size={14}/></span><div><span className="melissa-agent-thinking-dots"><i/><i/><i/></span><small>{agentStage || "Melissa is working…"}</small></div></article>}
        <div ref={endRef}/>
      </div>
      {pendingTask && <section className="melissa-agent-approval" aria-label="Task approval">
        <div className="melissa-agent-approval-heading"><span><Icon name="clipboard" size={17}/></span><div><strong>Review task before saving</strong><small>Nothing is added until you approve it.</small></div></div>
        <div className="melissa-agent-task-preview"><small>DAILY OPERATIONS · TODAY</small><strong>{pendingTask.title}</strong></div>
        <div className="melissa-agent-approval-actions"><button type="button" className="melissa-agent-confirm" onClick={() => void confirmTask()} disabled={busy}><Icon name="check" size={15}/> Confirm &amp; add task</button><button type="button" className="melissa-agent-cancel" onClick={cancelTask} disabled={busy}>Cancel</button></div>
      </section>}
      {messages.length === 1 && <div className="melissa-assistant-suggestions">
        {suggestions.map(item => <button key={item.prompt} type="button" onClick={() => void send(item.prompt)} disabled={busy}><Icon name={item.icon} size={14}/>{item.label}</button>)}
      </div>}
      <form className="melissa-assistant-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void send(); }}>
        <input ref={inputRef} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder="Ask Melissa to check, find or prepare something…" aria-label="Ask Melissa" disabled={busy}/>
        <button type="submit" disabled={!draft.trim() || busy} aria-label="Send to Melissa"><Icon name="arrow" size={18}/></button>
      </form>
      <footer className="melissa-agent-footer"><span><i/> Workspace tools connected</span><span>AI model connection not configured</span></footer>
    </section>
  );

  if (!authorized || (!fullPage && !settings.assistant_enabled)) return null;
  if (fullPage) return <main className="melissa-assistant-page">{panel}</main>;
  return <div className="melissa-assistant-widget">
    {open && panel}
    <button className="melissa-assistant-bubble" type="button" onClick={() => setOpen(value => { const next = !value; if (next) window.dispatchEvent(new Event("ff:open-melissa")); return next; })} aria-label={open ? "Close Melissa agent" : "Open Melissa agent"}>
      <span><Icon name="sparkles" size={18}/></span><b>Melissa</b><i className="melissa-bubble-online"/>
    </button>
  </div>;
}
