import {
  SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder,
  ButtonBuilder, ButtonStyle
} from 'discord.js';
import { baseEmbed } from '../lib/embeds.js';
import { config } from '../config.js';

export const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Check whether ZNX BOT is online.'),
  new SlashCommandBuilder().setName('panel').setDescription('Post the support ticket panel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName('setchannels').setDescription('Show channel configuration help.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
];

export async function handleCommand(interaction) {
  if (interaction.commandName === 'ping') {
    return interaction.reply({ content: '❤️ ZNX BOT is online!', ephemeral: true });
  }
  if (interaction.commandName === 'setchannels') {
    return interaction.reply({
      content: 'Set channel IDs in your hosting environment variables, then restart ZNX BOT. Never put secrets in channel settings.',
      ephemeral: true
    });
  }
  if (interaction.commandName === 'panel') {
    const embed = baseEmbed('🎫 ZNX SHOP Support', 'Need help? Open a private support ticket below. Our team will assist you as soon as possible.');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket:create').setLabel('Open a ticket').setEmoji('🎫').setStyle(ButtonStyle.Danger)
    );
    return interaction.reply({ embeds: [embed], components: [row] });
  }
}
