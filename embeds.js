import { EmbedBuilder } from 'discord.js';
import { config } from '../config.js';

const RED = 0xE53935;
const WHITE = 0xFFFFFF;

export function baseEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(RED)
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: `${config.shopName} • Official Notifications` })
    .setTimestamp();
}

export function feedbackEmbed({ kind, rating, comment, product, orderId, feedbackId, ticketId }) {
  const embed = baseEmbed(
    kind === 'website' ? '⭐ New Website Feedback' : '⭐ New Ticket Feedback',
    `A new ${kind} feedback has been received for **${config.shopName}**.`
  );
  embed.addFields(
    { name: '⭐ Rating', value: `${'⭐'.repeat(Math.max(1, Math.min(5, Number(rating) || 1)))} (${rating || '?'}/5)`, inline: true },
    { name: '💬 Comment', value: String(comment || 'No comment provided').slice(0, 1000) }
  );
  if (product) embed.addFields({ name: '📦 Product', value: String(product).slice(0, 200), inline: true });
  if (orderId) embed.addFields({ name: '🧾 Order ID', value: String(orderId).slice(0, 100), inline: true });
  if (ticketId) embed.addFields({ name: '🎫 Ticket ID', value: String(ticketId).slice(0, 100), inline: true });
  if (feedbackId) embed.addFields({ name: '🆔 Feedback ID', value: String(feedbackId).slice(0, 100), inline: true });
  return embed;
}
