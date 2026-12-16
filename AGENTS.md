# Integration rules
- Store themes are versioned appearance recipes merged into storefront_config; gallery previews and public catalog share the header and product-card renderers to prevent visual drift and preserve business settings.
- Theme previews render through an isolated same-origin iframe portal with scoped CSS and owner-provided media, so device breakpoints work without saving or publishing changes.
- Keep external tool credentials in the service-only credentials table; browser forms submit replacement values without reading existing secrets, to prevent credential exposure.
- Resolve WhatsApp deletion credentials from an owned saved connection and remove the local record only after remote success, to avoid cross-tenant deletion and abandoned instances.
- Never adopt arbitrary server instances or retry uncertain instance creation automatically, because these actions can affect another tenant or create duplicates.
- Use the shared integration policy for supported REST methods and public HTTPS destinations; reject redirects before forwarding credentials.
- WhatsApp inbound routing uses the configured welcome menu and assigned AI agent, never retired conversation flows; keep direct-request rules shared between routing and AI instructions to prevent conflicting behavior.
- Inbox reads must never initialize conversation state; only inbound processing or explicit user actions may write it, to prevent chat refreshes racing with agent activation.
- Store orders are created from server-resolved catalog prices; tracking reads require an unguessable per-order token or the owner session to prevent customer data exposure.
- Store agent actions use explicit per-agent permissions; confirmed orders share the store order ledger and stock trigger instead of decrementing stock separately.
- InfinitePay confirmations verify transaction, invoice and order amount before marking payment as paid; fulfillment status stays independent and duplicate callbacks do not notify twice.
- Storefront appearance values are scoped CSS tokens, and store uploads share raster validation and recommended image dimensions.
- Storefront buttons use isolated purchase/WhatsApp tokens with primary/green fallbacks; store interaction accents never inherit CRM colors, preserving independent merchant branding.
- Legacy public checkout inserts validate published catalog prices, totals and pending status; storefront inserts use server validation and atomic stock reservation to prevent forged orders and overselling.
- Member-area access is granted server-side only after confirmed payment (shared members helper) and read through the token-checked members function, so lessons never leak to unpaid visitors.

- Store coupons live in private store_coupons (redeemed atomically server-side); promo and shipping rules live in storefront_config and share supabase/functions/_shared/storePricing.ts between cart and server, so displayed and charged totals match.

- Storefront footer and content controls share validated appearance tokens and the same renderer in previews and the public store; visibility and policy edits must not change checkout or business settings.
- Store home sections share one renderer in device previews and the public storefront; theme defaults must not replace merchant-authored sections.
- Product variants are independent catalog SKUs grouped by metadata, and ready-made kits use their own inventory; recommendations never override server-resolved prices or reserve stock twice.
- Cash sessions close through an owner-scoped serialized RPC; order inserts snapshot catalog costs, while public receipts strip internal costs and cash-session identifiers.
- Commercial automations require recorded consent, per-store enablement, send windows and daily caps; tenant execution leases and atomic message claims prevent overlapping sends, and uncertain deliveries require review rather than blind retries.
- HTTP schedules use managed cron authentication, internal function calls carry server credentials, and authenticated browser calls may only run tenant-scoped team alert tests.
- Financial and RFM calculations page through the owner ledger with stable ordering instead of silently treating a capped first page as the complete history.
- Dashboard subpages stay within five expandable navigation pillars; appearance, operations and account settings render separately to avoid duplicated controls.
- Sidebar expansion is separate from the selected page; clicking an active pillar toggles its submenu without resetting the current view.
- Account and team pages share a session/plan overview without extra polling; desktop uses a fluid two-thirds/one-third grid and mobile stacks the panels.
- Order alerts use private data-free broadcasts and signed push dispatch with service-only credentials; the messaging worker never caches the app shell.
- Thermal printing shares an escaped receipt renderer and device-scoped preferences; recorded fiscal fields never imply authorized invoice issuance.
- Supplier receipts atomically update stock and weighted cost with owner-scoped payables; purchase payments do not duplicate cost of goods in operating expenses.
- Dispatch and courier settlements use owner-scoped transactional functions to preserve assignment and prevent duplicate settlement.

- Atendimento owns connection, integration and welcome-menu navigation; welcome settings and external tools render separately while retaining their existing persistence.
- Product variation controls infer legacy groups and honor an explicit optional flag; disabling variants preserves SKU metadata and never changes stock or prices.

- Use the shared OmniBrand renderer and one generated symbol for website, login and sidebar; derive the favicon and social composition from the same mark to prevent identity drift.

- Product WhatsApp links share a merchant-scoped URL builder across cards and details; preview links never navigate or create orders, so previews stay isolated.
- Delivery preferences are optional, appended through storeDelivery to persisted order notes and WhatsApp summaries; pickup omits delivery dates, and shipping controls belong to payments/delivery settings.

- Store merchandising shares product detail, recommendation, and payment mark renderers between public shops and isolated previews; automatic complements prioritize explicit choices and in-stock category matches without altering prices or adding items automatically.
- Promotions and installment displays use explicit catalog metadata, expire visual offers without changing sale prices, and never fabricate visitors, ratings, discounts or payment terms.
- Store newsletter opt-ins resolve a published enabled store server-side and create email-only CRM contacts with recorded consent, per-origin caps, and no contact disclosure or automatic WhatsApp enrollment.

- AI proposals/contracts (Super Admin only) live in ai_documents with signers/events tables; public pages /p/:slug and /c/:slug read only through the ai-documents function with the per-document token, and signatures record content hash, IP and consent so the signed PDF (shared aiDocumentPdf renderer for client and admin) is evidence-backed.

- A1 credentials are AES-GCM encrypted with an environment-only key and tenant-bound context in service-only tables; each contract needs explicit authorization, and final PDFs are server-rendered once and returned byte-for-byte to both parties to preserve the embedded digital signature.

- Customer A1 signatures are applied in-request as the last signature and incrementally after the company seal; the customer's PFX and password are never stored, so the final PDF is built before any evidence is written.

- Reopening a contract for editing goes through the owner-scoped reopen function, which clears only the company signature and returns it to draft; client signatures and final PDFs stay immutable, so signed evidence is never rewritten.
