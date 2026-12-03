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
- Legacy public checkout inserts validate published catalog prices, totals and pending status; storefront inserts use server validation and atomic stock reservation to prevent forged orders and overselling.
- Member-area access is granted server-side only after confirmed payment (shared members helper) and read through the token-checked members function, so lessons never leak to unpaid visitors.

- Store coupons live in private store_coupons (redeemed atomically server-side); promo and shipping rules live in storefront_config and share supabase/functions/_shared/storePricing.ts between cart and server, so displayed and charged totals match.

- Storefront footer and content controls share validated appearance tokens and the same renderer in previews and the public store; visibility and policy edits must not change checkout or business settings.
