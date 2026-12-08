import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { commands } from './commands/index.js';

if (!config.token || !config.clientId || !config.guildId) {
  throw new Error('Set DISCORD_TOKEN, CLIENT_ID and GUILD_ID before registering commands.');
}
const rest = new REST({ version: '10' }).setToken(config.token);
await rest.put(
  Routes.applicationGuildCommands(config.clientId, config.guildId),
  { body: commands.map(command => command.toJSON()) }
);
console.log('ZNX BOT slash commands registered.');
