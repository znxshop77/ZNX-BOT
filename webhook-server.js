import express from 'express';
import crypto from 'node:crypto';
import { config } from './config.js';
import { rememberWebhook } from './lib/store.js';
import { baseEmbed, feedbackEmbed } from './lib/embeds.js';

export function startWebhookServer(client) {
  const app = express();

  // Keep the raw request body for signature verification. Do not trust webhook JSON before verifying it.
  app.post('/webhooks/sellauth', express.raw({ type: 'application/json' }), async (req, res) => {
    if (!config.webhookSecret) return res.status(503).send('Webhook secret is not configured.');
    const raw = req.body?.toString('utf8') || '';
    const supplied = req.header('x-signature') || '';
    const expected = crypto.createHmac('sha256', config.webhookSecret).update(raw).digest('hex');
    const a = Buffer.from(supplied);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).send('Invalid signature.');

    let payload;
    try { payload = JSON.parse(raw); } catch { return res.status(400).send('Invalid JSON.'); }

    const eventId = req.header('webhook-id') || req.header('x-idempotency-key') || `${payload.event || 'event'}:${crypto.createHash('sha256').update(raw).digest('hex')}`;
    if (!rememberWebhook(eventId)) return res.status(200).send('Already processed.');

    const event = payload.type || payload.event;
    const data = payload.data || payload;
    try {
      if (event === 'invoice.completed' || event === 'NOTIFICATION.SHOP_INVOICE_PROCESSED') {
        const channel = config.channels.sales ? await client.channels.fetch(config.channels.sales).catch(() => null) : null;
        if (channel?.isTextBased()) {
          const embed = baseEmbed('🛒 New Sale Completed', `A new order was completed in **${config.shopName}**.`);
          embed.addFields({ name: 'Invoice ID', value: String(data.invoice_id || data.id || 'Not supplied'), inline: true });
          await channel.send({ embeds: [embed] });
        }
      } else if (event === 'variant.restocked' || event === 'NOTIFICATION.SHOP_PRODUCT_RESTOCKED') {
        const channel = config.channels.restock ? await client.channels.fetch(config.channels.restock).catch(() => null) : null;
        if (channel?.isTextBased()) {
          const embed = baseEmbed('📦 Product Restocked', 'A product has been restocked in the ZNX SHOP.');
          embed.addFields({ name: 'Product / Variant', value: String(data.product?.name || data.variant?.name || data.product_name || 'See SellAuth dashboard') });
          await channel.send({ embeds: [embed] });
        }
      } else if (event === 'feedback.created' || event === 'NOTIFICATION.SHOP_FEEDBACK_RECEIVED') {
        const channel = config.channels.websiteFeedback ? await client.channels.fetch(config.channels.websiteFeedback).catch(() => null) : null;
        if (channel?.isTextBased()) {
          await channel.send({ embeds: [feedbackEmbed({
            kind: 'website',
            rating: data.rating,
            comment: data.comment || data.feedback,
            product: data.product?.name || data.product_name,
            orderId: data.invoice_id,
            feedbackId: data.id
          })] });
        }
      }
      return res.status(200).send('OK');
    } catch (error) {
      console.error('[SellAuth webhook]', error);
      return res.status(500).send('Processing failed.');
    }
  });

  app.get('/health', (_req, res) => res.json({ ok: true, service: 'ZNX BOT webhook' }));
  app.listen(config.port, () => console.log(`Webhook server listening on ${config.port}`));
}
