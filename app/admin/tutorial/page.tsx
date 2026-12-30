"use client";

import { useMemo, useState } from "react";
import "./tutorial.css";

type GuideLink = { label: string; href: string };
type GuideStep = { title: string; description: string };
type GuideModule = {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  intro: string;
  steps: GuideStep[];
  notes?: string[];
  links: GuideLink[];
};

const modules: GuideModule[] = [
  {
    id: "orientation", eyebrow: "START HERE · 01", title: "Sign in and understand the dashboard",
    summary: "Learn the private workspace, home screen, sidebar and page navigation.",
    intro: "The admin dashboard is the private control centre for Fate & Found. It is separate from the public storefront. Sign in with your own authorised account; the dashboard checks administrator access before showing business records.",
    steps: [
      { title: "Sign in", description: "Open the admin address and enter your authorised email address and password. If the account is signed in but is not authorised, ask the account owner to review access in Team & Administration." },
      { title: "Start at Quick Access", description: "Quick Access is the dashboard home. It contains shortcut cards for Product Inventory, Website Management, Social Media Studio, Daily Operations and Management Centre. Select a card to open that workspace." },
      { title: "Use the sidebar", description: "The sidebar groups pages into HOME, STORE, OPERATIONS, GROWTH & INSIGHTS and ADMINISTRATION. Select a group to expand its links. On an iPhone, use Menu to open the navigation." },
      { title: "Read the page header", description: "The breadcrumb identifies the workspace you are in. Use Quick Access to return home. Storefront / View storefront opens the public shop separately." },
      { title: "Find this manual again", description: "The Dashboard tutorial link is on the Quick Access home screen. You can return here at any time without changing business records." },
      { title: "Sign out when finished", description: "Use Sign out rather than simply closing a shared computer's browser. Each team member should use their own account so access and activity remain attributable." }
    ],
    notes: ["The dashboard is private. Do not send customers an admin link or share staff passwords.", "Team Presence is a recent activity indicator, not a timesheet or attendance approval system."],
    links: [
      { label: "Quick Access", href: "/admin/" }, { label: "Team & Administration", href: "/admin/team-hub/" },
      { label: "My account", href: "/admin/account/" }, { label: "Login history", href: "/admin/login-history/" }
    ]
  },
  {
    id: "home", eyebrow: "HOME · 02", title: "Use Quick Access as your daily starting point",
    summary: "Know which shortcut to choose and what the dashboard home is showing.",
    intro: "The home screen is a launch point rather than a replacement for the workspaces. The sidebar contains the complete navigation; the home cards highlight frequently used destinations.",
    steps: [
      { title: "Product Inventory", description: "Choose this for garments intended to be listed and sold through the online Fate & Found store. It manages online product information, photography, prices and stock status." },
      { title: "Website Management", description: "Choose this for storefront content, customers, reviews, shopping guides, newsletter tools, homepage settings and other online-shop administration." },
      { title: "Social Media Studio", description: "Choose this to prepare and organise TikTok, Instagram, Facebook and YouTube content. It is a planning workspace; it does not currently publish directly to those accounts." },
      { title: "Daily Operations", description: "Choose this for today's operational overview, tasks and opening / closing checklists, plus summaries of orders, intake, enquiries and returns." },
      { title: "Management Centre", description: "Choose this for internal business registers and planning areas such as suppliers, projects, people, physical Swap Shop activity, technology checks and executive priorities." },
      { title: "Use the utility controls", description: "The daily affirmation is a dashboard feature. Team Presence shows recently active authorised accounts. Use Team & Administration for actual account access management." }
    ],
    notes: ["A summary number is a snapshot. Open the underlying workspace and refresh it before making an important operational decision.", "A saved admin record is not always the same as a published customer-facing change. Preview the storefront when customer visibility matters."],
    links: [
      { label: "Product Inventory", href: "/admin/products/" }, { label: "Website Management", href: "/admin/website-management/" },
      { label: "Social Media Studio", href: "/admin/social-media-studio/" }, { label: "Daily Operations", href: "/admin/daily-operations/" },
      { label: "Management Centre", href: "/admin/management-centre/" }
    ]
  },
  {
    id: "products", eyebrow: "STORE · ONLINE CATALOGUE · 03", title: "Create, edit and manage online products",
    summary: "A complete workflow for adding a one-off garment to the online shop.",
    intro: "Product Inventory is for the online store catalogue. It manages online product records, listings, photos, prices, stock and discovery fields. It is not the Swap Shop's physical inventory register.",
    steps: [
      { title: "Open the product form", description: "Select Product Inventory from Quick Access or Website Management. Choose Add product. Use the separate editor when changing an existing listing." },
      { title: "Enter the essentials", description: "Add the product name and selling price. These are required to save a draft. Add the brand, labelled size, condition, colour, material, pattern and an accurate description. Category can be selected or left for automatic suggestion." },
      { title: "Describe the item honestly", description: "Mention garment type, fit, fabric and any visible wear or defects. The condition, description and photos should agree. Do not hide a mark, repair or flaw from a customer." },
      { title: "Upload product photos", description: "Upload JPG, PNG, WebP or AVIF images up to 10 MB each. You can add more photos in multiple selections. Review previews and remove incorrect images. The first image is the main storefront image." },
      { title: "Set the price", description: "Enter the regular selling price in NZD. Add a sale price only when you are actually running a sale; it must be greater than zero and no higher than the regular price. Donated items are recorded with a zero acquisition cost." },
      { title: "Review Melissa's listing suggestions", description: "The product form can suggest a category, SEO title, SEO description, tags, search keywords and shipping weight. SKU is generated by the system. Barcode is optional; leave it blank unless the item already has one. Review generated information for accuracy." },
      { title: "Save as draft or publish", description: "Save as draft keeps the listing out of the public shop while you finish it. Publishing requires brand, size, condition, description and at least one photo, as well as the product name and price. Choose Publish to website only when the listing is ready for customers." },
      { title: "Find and maintain products", description: "Use Overview, All products, Drafts, Published, Sold, Reserved, Low stock, Archive and Categories & brands. Search by product name, SKU, barcode, brand or tags. Filters cover category, brand, size, condition, colour, material, pattern, availability and listing state." },
      { title: "Use bulk actions carefully", description: "Select products to publish, unpublish, mark available or archive. Check the selected count and confirm the action. Export CSV for a copy of catalogue data; import CSV only when it includes valid name, category and price columns." },
      { title: "Feature or remove a product", description: "A product can be featured only when published, available and supported by a photo. Permanent deletion cannot be undone and may be blocked when order history refers to the product. Archive a listing when you only need to remove it from active use." }
    ],
    notes: [
      "Before publishing, preview the product on the public storefront and confirm photos, price, size, condition and availability.",
      "Do not put Swap Shop physical stock into this online catalogue unless it is genuinely being offered for online sale.",
      "SEO suggestions are a starting point, not a search-ranking guarantee. Check names, brands and claims before publishing."
    ],
    links: [
      { label: "Product Inventory", href: "/admin/products/" }, { label: "Add a product", href: "/admin/products/new/" },
      { label: "Website Management", href: "/admin/website-management/" }, { label: "Public storefront", href: "/" }
    ]
  },
  {
    id: "website", eyebrow: "STORE · WEBSITE MANAGEMENT · 04", title: "Manage the online store and customer experience",
    summary: "Understand the supporting pages around the online catalogue.",
    intro: "Website Management groups tools supporting the public Fate & Found online store. Use the workspace that owns the record rather than creating duplicate information elsewhere.",
    steps: [
      { title: "Orders", description: "Review purchases, customer details, order items, payment status and fulfilment status. The order page is the source for an individual purchase record." },
      { title: "Customers", description: "Look up customer records when handling an order or follow-up. Only access customer information when it is needed for the task." },
      { title: "Enquiries and collaborations", description: "Use Enquiries & Support to access customer messages and collaboration proposals. Business collaboration enquiries are separate from ordinary customer enquiries; do not treat a partnership proposal as an order or support ticket." },
      { title: "Returns and refunds", description: "Review a customer's request and its current status. Check the original order and request details before recording an outcome." },
      { title: "Reviews", description: "Review customer feedback in context before taking any moderation or follow-up action." },
      { title: "Shopping Guides", description: "Maintain the size and condition explanations customers see on the public guides page. Check the wording for accuracy and preview the public page after saving." },
      { title: "Homepage and theme", description: "Use Homepage & theme for the storefront experience settings available in the dashboard. Preview the live website after making a change." },
      { title: "Style Archive and Newsletter", description: "Use Style Archive for editorial and campaign content. Use Newsletter for subscriber and customer email campaigns. Check the audience, message and links before sending." }
    ],
    notes: ["The public website and admin workspace are different experiences. Preview customer-facing changes on the public site.", "Resolve an enquiry in Enquiries rather than creating a duplicate note in Daily Operations unless a separate task is genuinely required."],
    links: [
      { label: "Website Management", href: "/admin/website-management/" }, { label: "Orders", href: "/admin/orders/" },
      { label: "Customers", href: "/admin/customers/" }, { label: "Enquiries", href: "/admin/enquiries/" },
      { label: "Returns", href: "/admin/returns/" }, { label: "Shopping Guides", href: "/admin/guides/" },
      { label: "Homepage & theme", href: "/admin/experience/" }, { label: "Style Archive", href: "/admin/style-archive/" },
      { label: "Newsletter", href: "/admin/newsletter/" }
    ]
  },
  {
    id: "physical", eyebrow: "STORE · PHYSICAL OPERATIONS · 05", title: "Run clothing intake and the in-person Swap Shop",
    summary: "Keep physical stock separate from online listings and online checkout.",
    intro: "Fate & Found Online is the second-hand, higher-ticket online retail store. The Swap Shop is a separate real-world activity with in-person collection / exchange. Its stock must not be represented as online products or online checkout inventory.",
    steps: [
      { title: "Record clothing intake", description: "Use Clothing Intake when a garment arrives. Record item name, category, brand, size, condition, source type, supplier or original owner, acquisition cost and intake status. Add internal notes where useful." },
      { title: "Flag preparation needs", description: "Tick Cleaning required or Repair required when applicable. Keep the intake status current as the garment is assessed and prepared." },
      { title: "Choose the correct inventory", description: "Use Product Inventory only for garments being listed on the online shop. Use Swap Shop Inventory for items belonging to the physical Swap Shop." },
      { title: "Maintain Swap Shop records", description: "In Swap Shop Inventory, search or filter the list. Add or edit the item description, category, brand, size, condition, estimated value, agreed value and physical status. Photos and an intake reference help identify the item." },
      { title: "Update the real-world status", description: "Record whether an item has been received, assessed, prepared, made available, reserved, claimed through a swap or removed. Update the record after the actual physical event." },
      { title: "Use Sellers & Swaps for relationships", description: "Seller & swap management records contact details, item description, estimated value, agreed value or store credit, notes and relationship status. It is separate from the physical item stock record." },
      { title: "Keep the location and collection clear", description: "The physical Swap Shop is associated with Whare Manaaki, 26 North Street, Palmerston North. It is an in-person process; do not promise online fulfilment or delivery for Swap Shop inventory." }
    ],
    notes: [
      "Do not publish Swap Shop inventory as an online product by default. The Swap Shop is for real-life, in-person pickup / exchange, not online retail.",
      "An intake record, Swap Shop stock record and online product listing represent different stages or activities. Create or update the right record rather than mixing them."
    ],
    links: [
      { label: "In-store Management", href: "/admin/in-store-management/" }, { label: "Clothing Intake", href: "/admin/intake/" },
      { label: "Swap Shop Inventory", href: "/admin/swap-shop-inventory/" }, { label: "Sellers & Swaps", href: "/admin/sellers-swaps/" },
      { label: "Management Centre · Physical Swap Shop", href: "/admin/management-centre/" }
    ]
  },
  {
    id: "orders", eyebrow: "OPERATIONS · CUSTOMER ORDERS · 06", title: "Process orders and handle customer follow-up",
    summary: "Move an online order from purchase through payment and fulfilment.",
    intro: "Orders is the record of what the customer bought. Shipping & Fulfilment is the workspace for dispatch details and shipping settings. Keep payment status and physical progress aligned.",
    steps: [
      { title: "Open the order", description: "Find the order by its order number. Review customer name, email, phone if supplied, fulfilment method, order items, quantities, totals and customer note." },
      { title: "Confirm payment", description: "Check the payment status before preparing an order. Do not treat an awaiting-payment order as a paid sale." },
      { title: "Use the order status carefully", description: "Statuses include awaiting payment, processing, ready for collection, dispatched, completed and cancelled. Choose the status that matches what has actually happened." },
      { title: "Handle click & collect", description: "For a pickup order, prepare the items and move the order to Ready for collection only after payment is confirmed and the items are genuinely ready." },
      { title: "Handle a mailed order", description: "Confirm the delivery address, item list and payment. Open Shipping & Fulfilment to add the courier / carrier, tracking number and secure tracking URL, then save the dispatch details." },
      { title: "Mark dispatch only when dispatched", description: "The shipping workspace prevents progression into processing, ready for collection, dispatched or completed until payment is confirmed. Record dispatch after the parcel has actually been handed to the carrier." },
      { title: "Follow up separately", description: "If the customer asks a question, use Enquiries. If they request a return, use Returns. Keep Orders as the source for the original purchase." }
    ],
    notes: ["Do not mark an order dispatched because a label has been created. Dispatch means the parcel has actually left your control.", "Shipping settings affect checkout pricing. Confirm the intended rate and owner approval before changing them."],
    links: [
      { label: "Orders", href: "/admin/orders/" }, { label: "Shipping & Fulfilment", href: "/admin/shipping-fulfilment/" },
      { label: "Shipping desk", href: "/admin/shipping/" }, { label: "Enquiries", href: "/admin/enquiries/" },
      { label: "Returns", href: "/admin/returns/" }
    ]
  },
  {
    id: "daily", eyebrow: "HOME · DAILY WORK · 07", title: "Use Daily Operations and manage tasks",
    summary: "Create a task, assign it, update its status and review daily activity.",
    intro: "Daily Operations is the daily control centre. It combines a live summary of orders, clothing intake, enquiries and returns with a separate list of daily tasks and opening / closing checklists.",
    steps: [
      { title: "Review the summary cards", description: "Check orders today, orders needing action, intake in progress, shipping to dispatch, open enquiries and returns to review. Select a card or link to open the underlying record area." },
      { title: "Choose the task type", description: "In Today's responsibilities, choose Daily task for normal work, Opening checklist for opening duties or Closing checklist for end-of-day duties." },
      { title: "Write a clear task title", description: "Enter a short action that can be understood without extra context, such as 'Check new intake photos' or 'Prepare the paid pickup order'. A task title must have at least two characters." },
      { title: "Add an assignee and details", description: "Assigned to is optional. Use it to identify who is responsible. Details are optional and can contain instructions, location information or a handover note." },
      { title: "Add the task", description: "Select Add task. The saved task appears under the group matching the type you chose. It is dated using the New Zealand calendar date." },
      { title: "Update task progress", description: "Use the status selector to choose Open, In progress or Completed. The checkbox marks a task completed or reopens it. The completed and outstanding totals update with the task list." },
      { title: "Delete only when appropriate", description: "Use the delete control if the task should be removed rather than completed. Deletion asks for confirmation. Do not delete a task just because it has been finished; mark it Completed to preserve the day's record." },
      { title: "Refresh and review the day", description: "Use Refresh if you need to reload current orders and operational summaries. At the end of the day, check the completion summary and add closing / handover tasks before signing out." }
    ],
    notes: ["Daily Operations tasks are dated in Pacific/Auckland time. A task entered near midnight is associated with the New Zealand calendar date shown on the page.", "A Daily Operations task is not a team chat message or a Management Centre record. Use a task for a clear action someone needs to complete."],
    links: [
      { label: "Daily Operations", href: "/admin/daily-operations/" }, { label: "Orders", href: "/admin/orders/" },
      { label: "Clothing Intake", href: "/admin/intake/" }, { label: "Enquiries", href: "/admin/enquiries/" },
      { label: "Shipping", href: "/admin/shipping/" }
    ]
  },
  {
    id: "finance", eyebrow: "OPERATIONS · FINANCE & TAX · 08", title: "Maintain finance records and reconciliation",
    summary: "Understand the finance workspace and how to verify amounts.",
    intro: "The Finance & Tax area contains the existing business finance records and reconciliation tools. Keep recorded transactions separate from planning estimates and check a transaction against its source.",
    steps: [
      { title: "Open Finance & Tax", description: "Use Finance & Tax in the sidebar to open the finance workspace. Use Finance for recorded income and expenses and Reconciliation for matching recorded payouts and transactions." },
      { title: "Record expenses accurately", description: "Enter the actual amount, transaction date and a useful description. Keep a receipt or other supporting document where available. Do not enter an estimated future cost as if it has already been paid." },
      { title: "Record income in the correct area", description: "Review recorded income and paid online orders in the finance workspace. Avoid counting the same sale twice by recording an order again as separate income without checking existing records." },
      { title: "Reconcile payouts", description: "Use Stripe & payout reconciliation to compare recorded payment activity and payout information. Check dates, fees, gross amount, net amount and payout reference against the source statement." },
      { title: "Review reports", description: "Use Sales Analytics for business performance figures. Check the reporting period and underlying order / finance records before relying on totals." },
      { title: "Treat settings and tax decisions carefully", description: "Changes to financial or tax settings can affect business records and reporting. Make only authorised changes and retain supporting source documents." }
    ],
    notes: ["The dashboard organises records; it does not replace a bank statement, source receipt or professional tax review.", "Management Centre → Financial Planning is for forecasts and budgets. Use Finance for actual transactions and Reconciliation for matching activity."],
    links: [
      { label: "Finance & Tax", href: "/admin/finance-tax/" }, { label: "Finance records", href: "/admin/finance/" },
      { label: "Reconciliation", href: "/admin/finance/reconciliation/" }, { label: "Sales Analytics", href: "/admin/analytics/" },
      { label: "Documents", href: "/admin/documents/" }
    ]
  },
  {
    id: "growth", eyebrow: "GROWTH & INSIGHTS · CONTENT · 09", title: "Plan social content and brand campaigns",
    summary: "Use Social Media Studio for ideas, drafts, calendars and manual performance tracking.",
    intro: "Social Media Studio is the content planning workspace for TikTok, Instagram, Facebook and YouTube. It keeps ideas, posts, campaign groupings and content assets organised in one place.",
    steps: [
      { title: "Start in Overview", description: "Review the content pipeline counts for Idea, Draft, Ready, Scheduled and Published. Use the upcoming content list to jump into the planner or calendar." },
      { title: "Create a post", description: "Open Content planner and select New post. Add the title, platform, format, status, publishing date and time. Then write the opening hook, creative direction, caption, hashtags, call to action and production notes." },
      { title: "Organise by platform and status", description: "Use search, platform and status filters to find posts. The post statuses describe your internal workflow; they are not confirmation that a social platform has accepted or published a post." },
      { title: "Use the calendar", description: "Move between months, return to Today and select a calendar entry to edit it. Calendar entries are planning records, not automatic social posts." },
      { title: "Create campaigns", description: "Group related posts around a launch, seasonal edit, brand awareness activity or community initiative. Give each campaign a name, objective and status." },
      { title: "Use the Brand Library", description: "Browse content pillars and add reference images or campaign visuals. Uploaded library assets are saved in this browser's local storage, so keep a separate copy of original files." },
      { title: "Record performance manually", description: "For posts marked Published, enter reach, likes, comments, saves and clicks from the relevant social platform. The summary totals numbers you enter; it is not a live social analytics connection." },
      { title: "Check Social Accounts", description: "The Accounts tab shows connection setup status. Direct account publishing and live insights remain disabled until official OAuth applications, permissions and secure token storage are configured." }
    ],
    notes: ["Posts, campaigns and image-library data are saved in the current browser. This is not a cross-device cloud content library.", "Do not mark a post Published until it has actually been posted on the social platform. Scheduled is an internal planning status, not an automatic publishing job."],
    links: [
      { label: "Social Media Studio", href: "/admin/social-media-studio/" }, { label: "Newsletter", href: "/admin/newsletter/" },
      { label: "Style Archive", href: "/admin/style-archive/" }, { label: "Reports & Analytics", href: "/admin/reports-hub/" }
    ]
  },
  {
    id: "insights", eyebrow: "GROWTH & INSIGHTS · REPORTING · 10", title: "Read reports and business performance",
    summary: "Use reports to answer a defined question, not just to collect numbers.",
    intro: "Reports & Analytics provides entry points to available sales analytics and underlying business records. Management reports are useful only when the reporting period and source figures are understood.",
    steps: [
      { title: "Choose the question first", description: "Decide whether you need sales performance, product movement, online order activity, stock information, finance records or reconciliation status." },
      { title: "Open the matching report", description: "Use Sales Analytics for recorded sales trends. Use Finance for income and expenses, Product Inventory for catalogue and stock status, and Orders for individual purchases and fulfilment details." },
      { title: "Check the period and definitions", description: "Confirm which dates are included, whether the figure is based on created orders or paid orders, and whether the report includes refunds, cancelled orders or shipping amounts." },
      { title: "Verify important totals", description: "When a number will be used for a business decision, compare it with original orders, finance records or payout reconciliation. Record the date and source used in any management report." }
    ],
    notes: ["A dashboard summary is not automatically a forecast or audited financial statement.", "Use Management Centre → Management Reporting for KPI targets, report schedules and custom reporting records; use Sales Analytics for actual recorded sales data."],
    links: [
      { label: "Reports & Analytics", href: "/admin/reports-hub/" }, { label: "Sales Analytics", href: "/admin/analytics/" },
      { label: "Finance", href: "/admin/finance/" }, { label: "Management Centre", href: "/admin/management-centre/" }
    ]
  },
  {
    id: "management", eyebrow: "ADMINISTRATION · MANAGEMENT CENTRE · 11", title: "Use the Management Centre for internal registers",
    summary: "Track business planning and operational records without mixing them with live store systems.",
    intro: "Management Centre contains separate registers for business planning and administration. Its records are not a replacement for the dedicated product, order, finance, team or social media systems.",
    steps: [
      { title: "Suppliers & Operations", description: "Record supplier relationships, purchase orders, stocktakes, discrepancies, replenishment requests, equipment and expense approvals. These are separate from online product inventory and actual finance transactions." },
      { title: "Business Planning", description: "Track business goals, projects, milestones, business opportunities, competitor watch items and expansion plans." },
      { title: "People & HR", description: "Maintain workforce schedules, attendance, leave requests, training, onboarding and performance records. Payroll entries are manual records; a payroll provider is not connected." },
      { title: "Physical Swap Shop", description: "Use this area for planning and recording real-world Swap Shop events, attendance, in-person appointments, collections, donations, capacity checks, volunteer shifts and physical exchanges." },
      { title: "Technology & Reliability", description: "Log backup checks, website checks, incidents, integration health, API connections, maintenance reminders and security reviews. These are operational records, not automatic external monitoring." },
      { title: "Executive Management", description: "Record executive decisions, business priorities, strategic plans, annual plans, objectives, responsibility assignments and scorecards." },
      { title: "Growth & Relationships", description: "Track creator relationships, advertising budgets, marketing attribution initiatives, customer acquisition and retention initiatives, and abandoned-cart follow-ups. Social content remains in Social Media Studio." },
      { title: "Financial Planning", description: "Record budgets, forecasts, cash-flow projections, recurring expense plans and budget-versus-actual reviews. Keep forecasts separate from actual finance transactions." },
      { title: "Management Reporting", description: "Define custom report specifications, weekly or monthly report schedules, KPI targets, sales targets and comparison periods." },
      { title: "Create and maintain a record", description: "Choose the correct area, select a record type, enter a clear title and details, identify a responsible person, set status and due date, and add a budget or location only when relevant. Use search and status filters to find saved records." }
    ],
    notes: ["The Physical Swap Shop area is for in-person activity; it is not an online marketplace or checkout system.", "Technology checks and reporting entries are manually maintained records, not real-time monitoring feeds."],
    links: [
      { label: "Management Centre", href: "/admin/management-centre/" }, { label: "Business Systems", href: "/admin/business-systems/" },
      { label: "Documents & Workspace", href: "/admin/documents/" }
    ]
  },
  {
    id: "team", eyebrow: "ADMINISTRATION · PEOPLE & COMMUNICATION · 12", title: "Manage team access, accounts and Khatter",
    summary: "Use individual staff access and keep internal conversations inside the team workspace.",
    intro: "Team & Administration manages authorised dashboard accounts and internal communication. Each person should use an individual login. Do not share an owner account or password with employees.",
    steps: [
      { title: "Invite a team member", description: "Open Team & Administration and use the employee invitation area to invite an employee by email. Owner accounts are protected. Review access before an employee starts using the dashboard." },
      { title: "Review team activity", description: "Use Activity to review available team activity records. Use Login History for dashboard login records. Team Presence on Quick Access is a recent online indicator, not a formal roster." },
      { title: "Manage your profile", description: "Open My Account to update your display name, profile picture and photo shape. Profile images accept JPG, PNG or WebP up to 5 MB." },
      { title: "Change your password", description: "Use the Change password section on My Account. Use a unique password with at least eight characters and never send it through Khatter or email." },
      { title: "Send an internal Khatter message", description: "Open Khatter · Team Chat. Choose a conversation, write the message and select Send. You can reply to a message, edit or delete your own message, react, attach supported files and review unread indicators." },
      { title: "Start a voice or video call", description: "Use the voice or video call controls in a one-to-one conversation. The other team member must be active and available. Your browser may ask for microphone or camera permission. Group conversations use the caller-selection flow." },
      { title: "Use notifications carefully", description: "Review Notifications for dashboard alerts. Browser notification permission is controlled by the browser. A local mute preference does not change server-side notification delivery." }
    ],
    notes: ["Use Khatter for internal team communication. Use Enquiries & Support for customer messages.", "A successful invitation is not proof that the team member has completed sign-in. Confirm the right person has access before assigning sensitive work."],
    links: [
      { label: "Team & Administration", href: "/admin/team-hub/" }, { label: "Team & Access", href: "/admin/team/" },
      { label: "Khatter messages", href: "/admin/team/?tab=messages" }, { label: "My account", href: "/admin/account/" },
      { label: "Login history", href: "/admin/login-history/" }, { label: "Notifications", href: "/admin/notifications/" }
    ]
  },
  {
    id: "melissa", eyebrow: "ADMINISTRATION · WORKSPACE ASSISTANT · 13", title: "Use Melissa safely and understand her limits",
    summary: "Ask Melissa to inspect connected business data or prepare a task for your approval.",
    intro: "Melissa is a workspace agent with a defined set of connected actions. She can answer supported questions from live business data and help navigate the dashboard. She is not currently connected to a general-purpose AI model.",
    steps: [
      { title: "Open Melissa", description: "Select Melissa · Agent in the sidebar or open the floating Melissa button. The full page includes suggested starting actions." },
      { title: "Ask for a supported business snapshot", description: "Try 'Give me a business overview', 'Show me low stock alerts', 'Show me orders needing attention' or 'What tasks are open or overdue?'. Melissa reads connected records and summarises the result." },
      { title: "Search for product information", description: "Ask Melissa to find a product or listing. Use Product Inventory for full editing, photography, pricing and publishing." },
      { title: "Ask Melissa to prepare a task", description: "Use a direct request such as 'Create a task to check the new intake'. Melissa prepares a task preview. Read the title and select Confirm & add task only when it is correct." },
      { title: "Understand approval", description: "A task preview is not saved until you approve it. If you cancel the preview, nothing is added. Confirmed tasks are saved to Daily Operations as open tasks for the current New Zealand date." },
      { title: "Manage settings", description: "Melissa Management contains assistant controls, supported assistance settings, connected business counts and an activity log. Approval before changes is enforced; do not disable safety controls to get around a workflow." }
    ],
    notes: ["The general AI model connection is not configured. Melissa can route you to a workspace or run a supported tool, but she is not an unrestricted conversational AI.", "The product form has its own built-in listing suggestions. Those product-field suggestions are separate from Melissa's chat agent.", "Review the result and destination record after an action. The assistant does not replace staff responsibility for checking business data."],
    links: [
      { label: "Open Melissa", href: "/admin/melissa/" }, { label: "Melissa Management", href: "/admin/melissa-management/" },
      { label: "Daily Operations", href: "/admin/daily-operations/" }, { label: "Product Inventory", href: "/admin/products/" }
    ]
  },
  {
    id: "documents", eyebrow: "ADMINISTRATION · DOCUMENTS & CONTROLS · 14", title: "Work with documents, procedures and system checks",
    summary: "Create internal documents and maintain business records securely.",
    intro: "Documents & Workspace is the shared document editor for internal files. Business Systems links to governance and technical controls. Use these tools to prepare and maintain company records, not to store passwords or payment credentials.",
    steps: [
      { title: "Create a document", description: "Open Documents & Workspace and choose a blank document or template. Give it a clear title and folder so the team can find it." },
      { title: "Edit and format", description: "Use the editor toolbar for headings, text formatting, lists, links, images, tables, page breaks and print / PDF. Check the save state and wait for Saved before leaving after a substantial edit." },
      { title: "Share with a team member", description: "Document sharing is limited to active Fate & Found team accounts. Add the team member's email and choose Can view or Can edit. Review access and remove it when no longer required." },
      { title: "Use document templates", description: "Start from an appropriate business template for policies, business plans, reports or operating procedures. Replace template prompts with accurate business information before sharing." },
      { title: "Use Business Systems", description: "Use Business Systems for policy, risk, privacy, continuity and security procedure preparation. Owner-only legal, registration and tax decisions still require the appropriate owner or professional review." },
      { title: "Run safe persistence checks", description: "Use Storage & Persistence Audit to inspect the available database and private storage checks. A check is not a substitute for an independent backup or recovery test." }
    ],
    notes: ["Do not put passwords, API keys, bank credentials or full payment card details into a document or task.", "Do not treat an internal draft policy as approved or published until the appropriate person has reviewed it."],
    links: [
      { label: "Documents & Workspace", href: "/admin/documents/" }, { label: "Business Systems", href: "/admin/business-systems/" },
      { label: "Storage & Persistence Audit", href: "/admin/persistence-audit/" }, { label: "Team & Administration", href: "/admin/team-hub/" }
    ]
  }
];

const routines = [
  { title: "Routine A · Add a new online garment", description: "Product Inventory → Add product → enter name, brand, size, condition and price → add photos → save draft while details are checked → complete the listing → publish → open the storefront and verify the public product.", href: "/admin/products/new/", linkLabel: "Open Add product" },
  { title: "Routine B · Complete a paid online order", description: "Orders → open the order → confirm payment is paid → check items and fulfilment method → prepare pickup or package → for mailed orders, add carrier and tracking in Shipping → mark dispatched after handover → complete after fulfilment.", href: "/admin/orders/", linkLabel: "Open Orders" },
  { title: "Routine C · Open and close the workday", description: "Daily Operations → review orders, intake, shipping, enquiries and returns → add opening tasks → assign work → update statuses during the day → add closing / handover tasks → mark completed work and leave unfinished work clearly assigned.", href: "/admin/daily-operations/", linkLabel: "Open Daily Operations" },
  { title: "Routine D · Receive a physical Swap Shop item", description: "Clothing Intake or Swap Shop Inventory → record the garment and source → assess condition → flag cleaning or repairs → update physical status after the real-world step → keep it out of the online product catalogue unless separately approved for online sale.", href: "/admin/swap-shop-inventory/", linkLabel: "Open Swap Shop Inventory" },
  { title: "Routine E · Plan and publish a social post manually", description: "Social Media Studio → create a post → write creative direction and caption → add it to the calendar → prepare the asset and post it in the social platform itself → only then change its status to Published → manually enter performance figures.", href: "/admin/social-media-studio/", linkLabel: "Open Social Media Studio" },
  { title: "Routine F · Review monthly business performance", description: "Finance → check actual income and expenses → Reconciliation → compare payout entries with source statements → Sales Analytics → confirm the reporting period → Management Centre → record management notes, targets or decisions.", href: "/admin/finance-tax/", linkLabel: "Open Finance & Tax" }
];

function matchesModule(module: GuideModule, query: string) {
  if (!query.trim()) return true;
  const haystack = [
    module.eyebrow, module.title, module.summary, module.intro,
    ...module.steps.flatMap(step => [step.title, step.description]),
    ...(module.notes || []), ...module.links.map(link => link.label)
  ].join(" ").toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

export default function DashboardTutorial() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["orientation"]));
  const visibleModules = useMemo(() => modules.filter(module => matchesModule(module, search)), [search]);
  const allExpanded = visibleModules.length > 0 && visibleModules.every(module => expanded.has(module.id));

  function toggle(id: string) {
    setExpanded(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <main className="admin-page dashboard-tutorial-page">
      <header className="tutorial-hero">
        <div className="tutorial-hero-copy">
          <p className="eyebrow">FATE &amp; FOUND · PRIVATE TEAM TRAINING</p>
          <h1>Dashboard <em>field guide.</em></h1>
          <p className="tutorial-hero-lede">A practical manual for running the online store, physical Swap Shop, daily operations, finance, content planning and team administration.</p>
          <div className="tutorial-hero-actions">
            <a className="button dark-button" href="/admin/">← Return to Quick Access</a>
            <span>14 modules · 6 common workflows</span>
          </div>
        </div>
        <div className="tutorial-hero-mark" aria-hidden="true">F&amp;F</div>
      </header>

      <section className="tutorial-start-panel">
        <div>
          <p className="eyebrow">START WITH THE RIGHT WORKSPACE</p>
          <h2>Online store and physical Swap Shop are separate.</h2>
          <p>Fate &amp; Found Online is the second-hand, higher-ticket online retail store. The Swap Shop is an in-person activity at Whare Manaaki. Use the correct inventory and workflow so online listings, customer orders and physical exchanges do not get mixed together.</p>
        </div>
        <div className="tutorial-start-links">
          <a href="/admin/products/"><span>ONLINE RETAIL</span><strong>Product Inventory ↗</strong></a>
          <a href="/admin/swap-shop-inventory/"><span>IN PERSON</span><strong>Swap Shop Inventory ↗</strong></a>
        </div>
      </section>

      <section className="tutorial-quick-grid" aria-label="Main dashboard destinations">
        <a href="/admin/products/"><small>01 / ONLINE CATALOGUE</small><strong>Product Inventory</strong><span>Garments, photos, prices and online stock.</span></a>
        <a href="/admin/website-management/"><small>02 / CUSTOMER EXPERIENCE</small><strong>Website Management</strong><span>Storefront, orders, customers and content.</span></a>
        <a href="/admin/social-media-studio/"><small>03 / BRAND GROWTH</small><strong>Social Media Studio</strong><span>Content ideas, drafts, calendar and campaigns.</span></a>
        <a href="/admin/daily-operations/"><small>04 / DAILY CONTROL</small><strong>Daily Operations</strong><span>Tasks, checklists and operational summaries.</span></a>
        <a href="/admin/management-centre/"><small>05 / BUSINESS CONTROL</small><strong>Management Centre</strong><span>Internal registers, planning and priorities.</span></a>
      </section>

      <section className="tutorial-module-section">
        <header className="tutorial-section-heading">
          <div>
            <p className="eyebrow">THE COMPLETE DASHBOARD</p>
            <h2>Choose a module and follow the steps.</h2>
            <p>Search for a page or task, then open the relevant lesson. Every lesson links to the live workspace.</p>
          </div>
          <span className="tutorial-module-count">{visibleModules.length} / {modules.length} MODULES</span>
        </header>

        <div className="tutorial-controls">
          <label className="tutorial-search">
            <span aria-hidden="true">⌕</span>
            <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tutorials, tools or tasks…" aria-label="Search dashboard tutorials"/>
          </label>
          <div className="tutorial-control-actions">
            <button type="button" onClick={() => setExpanded(current => new Set([...current, ...visibleModules.map(module => module.id)]))} disabled={allExpanded}>Expand all</button>
            <button type="button" onClick={() => setExpanded(new Set())} disabled={expanded.size === 0}>Collapse all</button>
          </div>
        </div>

        <div className="tutorial-module-list">
          {visibleModules.map((module, index) => {
            const open = expanded.has(module.id);
            return (
              <section className={"tutorial-module" + (open ? " is-open" : "")} id={module.id} key={module.id}>
                <button type="button" className="tutorial-module-trigger" onClick={() => toggle(module.id)} aria-expanded={open} aria-controls={module.id + "-content"}>
                  <span className="tutorial-module-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="tutorial-module-title">
                    <small>{module.eyebrow}</small><strong>{module.title}</strong><em>{module.summary}</em>
                  </span>
                  <span className="tutorial-module-chevron" aria-hidden="true">{open ? "−" : "+"}</span>
                </button>
                {open && (
                  <div className="tutorial-module-content" id={module.id + "-content"}>
                    <p className="tutorial-module-intro">{module.intro}</p>
                    <ol className="tutorial-steps">
                      {module.steps.map((step, stepIndex) => (
                        <li key={step.title}>
                          <span className="tutorial-step-number">{String(stepIndex + 1).padStart(2, "0")}</span>
                          <div><strong>{step.title}</strong><p>{step.description}</p></div>
                        </li>
                      ))}
                    </ol>
                    {module.notes && (
                      <aside className="tutorial-notes">
                        <strong>Important to remember</strong>
                        <ul>{module.notes.map(note => <li key={note}>{note}</li>)}</ul>
                      </aside>
                    )}
                    <nav className="tutorial-links" aria-label={module.title + " links"}>
                      {module.links.map(link => <a href={link.href} key={link.href + link.label}>{link.label}<span aria-hidden="true">↗</span></a>)}
                    </nav>
                  </div>
                )}
              </section>
            );
          })}
          {visibleModules.length === 0 && (
            <div className="tutorial-empty">
              <strong>No matching tutorial found.</strong>
              <p>Try a different search, such as products, orders, Swap Shop, finance, tasks or Melissa.</p>
              <button type="button" onClick={() => setSearch("")}>Clear search</button>
            </div>
          )}
        </div>
      </section>

      <section className="tutorial-routines-section">
        <header className="tutorial-section-heading">
          <div><p className="eyebrow">EVERYDAY WORKFLOWS</p><h2>Six routines to use repeatedly.</h2><p>Practical sequences that connect the separate workspaces.</p></div>
        </header>
        <div className="tutorial-routine-grid">
          {routines.map((routine, index) => (
            <article className="tutorial-routine-card" key={routine.title}>
              <small>WORKFLOW 0{index + 1}</small><h3>{routine.title}</h3><p>{routine.description}</p>
              <a href={routine.href}>{routine.linkLabel}<span aria-hidden="true">↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="tutorial-capabilities">
        <div><p className="eyebrow">CURRENT CONNECTION STATUS</p><h2>What the dashboard does — and what it does not do yet.</h2></div>
        <div className="tutorial-capability-grid">
          <article><span>CONNECTED WORKSPACE TOOLS</span><h3>Store and admin records</h3><p>Online product records, orders, finance records, daily tasks, physical Swap Shop records and team administration are managed in their dedicated workspaces.</p></article>
          <article><span>PLANNING WORKSPACE</span><h3>Social Media Studio</h3><p>Posts, campaigns and assets are saved in the current browser. Direct publishing and live social analytics are not connected. Performance figures are entered manually.</p></article>
          <article><span>LIMITED ASSISTANT</span><h3>Melissa</h3><p>Melissa has supported live-data tools and approval-gated task creation. A general-purpose AI model connection is not configured.</p></article>
          <article><span>MANUAL REGISTERS</span><h3>Management and monitoring</h3><p>Management Centre registers, technology checks, budgets and report schedules are records maintained by the team. They are not automatic monitoring feeds or connected payroll / bank feeds.</p></article>
        </div>
      </section>

      <footer className="tutorial-footer">
        <p>FATE &amp; FOUND · INTERNAL TEAM TRAINING</p>
        <span>Keep customer, staff and business information private. Check the live record before confirming important work.</span>
        <a href="/admin/">Back to Quick Access ↑</a>
      </footer>
    </main>
  );
}
