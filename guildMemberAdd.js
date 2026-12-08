import { Events } from 'discord.js';
import { config } from '../config.js';
import { baseEmbed } from '../lib/embeds.js';

export function registerWelcomeEvents(client) {
  client.on(Events.GuildMemberAdd, async member => {
    const channel = config.channels.welcome ? await client.channels.fetch(config.channels.welcome).catch(() => null) : null;
    if (!channel?.isTextBased()) return;
    const embed = baseEmbed('❤️ Welcome to ZNX SHOP!', `Welcome ${member} to our community!\n\nVisit our shop: ${config.shopUrl}`);
    embed.setThumbnail(member.user.displayAvatarURL());
    await channel.send({ embeds: [embed] });
  });
}
