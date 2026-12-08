import {
  Events, ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder,
  ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle
} from 'discord.js';
import { config } from '../config.js';
import { getStore, saveStore } from '../lib/store.js';
import { baseEmbed, feedbackEmbed } from '../lib/embeds.js';
import { handleCommand } from '../commands/index.js';

export function registerInteractionEvents(client) {
  client.on(Events.InteractionCreate, async interaction => {
    try {
      if (interaction.isChatInputCommand()) return await handleCommand(interaction);

      if (interaction.isButton() && interaction.customId === 'ticket:create') {
        const existing = Object.values(getStore().tickets).find(t => t.userId === interaction.user.id && t.status === 'open');
        if (existing) return interaction.reply({ content: `You already have an open ticket: <#${existing.channelId}>`, ephemeral: true });

        const channel = await interaction.guild.channels.create({
          name: `ticket-${interaction.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 90),
          type: ChannelType.GuildText,
          parent: config.channels.ticketCategory || undefined,
          permissionOverwrites: [
            { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
            { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] }
          ]
        });
        getStore().tickets[channel.id] = { userId: interaction.user.id, status: 'open', createdAt: new Date().toISOString() };
        saveStore();
        const close = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`ticket:close:${channel.id}`).setLabel('Close ticket').setStyle(ButtonStyle.Danger)
        );
        await channel.send({ content: `<@${interaction.user.id}>`, embeds: [baseEmbed('🎫 ZNX SHOP Support', 'Please describe your issue. A team member will help you shortly.')], components: [close] });
        return interaction.reply({ content: `Your ticket is ready: ${channel}`, ephemeral: true });
      }

      if (interaction.isButton() && interaction.customId.startsWith('ticket:close:')) {
        const channelId = interaction.customId.split(':')[2];
        const ticket = getStore().tickets[channelId];
        if (!ticket) return interaction.reply({ content: 'Ticket record not found.', ephemeral: true });
        if (interaction.user.id !== ticket.userId && !interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
          return interaction.reply({ content: 'Only the ticket owner or staff can close this ticket.', ephemeral: true });
        }
        ticket.status = 'closed';
        ticket.closedAt = new Date().toISOString();
        saveStore();
        const modal = new ModalBuilder().setCustomId(`ticket:feedback:${channelId}`).setTitle('ZNX SHOP Ticket Feedback');
        const rating = new TextInputBuilder().setCustomId('rating').setLabel('Rating from 1 to 5').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(1);
        const comment = new TextInputBuilder().setCustomId('comment').setLabel('Your feedback (optional)').setStyle(TextInputStyle.Paragraph).setRequired(false).setMaxLength(800);
        modal.addComponents(new ActionRowBuilder().addComponents(rating), new ActionRowBuilder().addComponents(comment));
        await interaction.showModal(modal);
        return;
      }

      if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket:feedback:')) {
        const channelId = interaction.customId.split(':')[2];
        const rating = Number(interaction.fields.getTextInputValue('rating'));
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          return interaction.reply({ content: 'Please enter a rating from 1 to 5.', ephemeral: true });
        }
        const embed = feedbackEmbed({ kind: 'ticket', rating, comment: interaction.fields.getTextInputValue('comment'), ticketId: channelId, feedbackId: `ticket-${Date.now()}` });
        const target = config.channels.ticketFeedback ? await client.channels.fetch(config.channels.ticketFeedback).catch(() => null) : null;
        if (target?.isTextBased()) await target.send({ embeds: [embed] });
        await interaction.reply({ content: target ? 'Thank you! Your feedback was posted.' : 'Thank you! Configure TICKET_FEEDBACK_CHANNEL_ID to publish feedback.', ephemeral: true });
        const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
        if (channel) setTimeout(() => channel.delete('Ticket closed and feedback collected').catch(() => {}), 5000);
      }
    } catch (error) {
      console.error('[interaction]', error);
      if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: 'Something went wrong. Please contact staff.', ephemeral: true }).catch(() => {});
      }
    }
  });
}
