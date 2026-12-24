import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction
} from "discord.js";

type CommandData = Pick<SlashCommandBuilder, 'name' | 'description' | 'toJSON'>;

interface Command {
  data: CommandData;
  execute: (interaction: ChatInputCommandInteraction) => Promise<unknown>;
  autocomplete?: (interaction: AutocompleteInteraction) => Promise<unknown>;
  cooldown?: number;
}