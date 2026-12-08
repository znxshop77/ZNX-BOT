# ZNX BOT

Custom Discord bot starter for ZNX SHOP. Branding defaults to red, white and dark Discord embeds.

## Included starter features
- Slash command registration
- `/panel` ticket panel
- Private support tickets with close button
- Ticket feedback modal (1–5 stars + comment)
- Welcome messages
- SellAuth webhook receiver scaffold for completed sales, restocks and website feedback
- JSON data storage for ticket records and webhook idempotency

## Important
- Never commit `.env` or share your Discord token / SellAuth secrets.
- This is a starter implementation. Giveaway scheduling, invite rewards/anti-abuse, sales analytics and full SellAuth payload mapping are subsequent build stages.
- SellAuth website feedback events are handled only when SellAuth sends `feedback.created` to the configured webhook.
- This project does **not** independently verify Litecoin payments. SellAuth remains responsible for payment processing and status.

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and fill values.
3. Run `npm install`.
4. Run `npm run register`.
5. Run `npm start`.

## Discord setup
The bot needs the `bot` and `applications.commands` OAuth scopes. Enable Server Members Intent in the Developer Portal for welcome messages and invite tracking. Message Content Intent is not required by this starter.

## SellAuth setup
Deploy the app to a host that provides a public HTTPS URL and persistent Node.js process. Configure a SellAuth webhook endpoint pointing to:
`https://YOUR-HOST/webhooks/sellauth`

Subscribe to the v1 events your shop supports, especially:
- `invoice.completed`
- `variant.restocked`
- `feedback.created`

Set the webhook signing secret as `SELLAUTH_WEBHOOK_SECRET`. Verify the exact signature format and headers against the current SellAuth webhook documentation for the endpoint format selected in your dashboard before enabling live events.

## Free hosting note
A Discord gateway bot needs a persistent process. Static hosting and Cloudflare Workers alone are not suitable for running the Discord gateway connection. Free hosting availability, sleep limits and persistent storage vary by provider.
