#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { CommandData } from "./types";
import 'dotenv/config';
import { writeFileSync } from "node:fs";

type BaseArgs = {
  client_id: string;
  bot_token: string;
  guild_id?: string;
};

yargs(hideBin(process.argv))
    .scriptName('discord-docs')
    .usage('$0 <cmd> [args]')
    .env('DISCORD')
    .option('client_id', {
      alias: 'c',
      type: 'string',
      demandOption: "You must specify a client ID",
      describe: 'Your client ID',
      global: true
    })
    .option('bot_token', {
      alias: 'token',
      type: 'string',
      demandOption: "You must specify a bot token",
      describe: "Your bot's token",
      global: true
    })
    .option('guild_id', {
      alias: 'guild',
      type: 'string',
      describe: 'The guild ID, if the application is scoped to a specific guild',
      global: true
    })
    .command(
        'gen',
        'Generate docs for all registered discord commands',
        (y) => {
          return y.option('style', {
            alias: 's',
            type: 'string',
            describe: 'An optional CSS file to override the default CSS'
          });
        },
        async (argv) => {
          const commands = await getCommands(argv);
          // TODO: Generate HTML Docs from the json
        }
    )
    .command(
        'fetch <filePath>',
        "Fetch the json for a bot's commands and store in a file",
        (y) => {
          return y.positional('filePath', {
            type: 'string',
            demandOption: "You must specify a file to store the retrieved json",
            describe: 'The file to store the retrieved json',
          });
        },
        async (argv) => {
          const commands = await getCommands(argv);
          writeFileSync(argv.filePath, JSON.stringify(commands, null, 2));
        }
    )
    .demandCommand(1, 'You must specify a command (gen or fetch)')
    .help()
    .parse();

async function getCommands(argv: BaseArgs) {
  let endpoint = `https://discord.com/api/v10/applications/${argv.client_id}`;
  if (argv.guild_id) {
    endpoint += `/guilds/${argv.guild_id}`;
  }
  endpoint += "/commands";

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bot ${argv.bot_token}` }
  });

  if (!response.ok) {
    throw new Error(`Discord API error (${response.status}): ${await response.text()}`);
  }

  return await response.json();
}

function emitCommand(data: CommandData) {
  const rawData = data.toJSON();
  let header = `<div class='command-card'>\n<h2>${rawData.name}</h2>\n`;

  let body = `<p>${rawData.description}</p>\n`;

  let options = rawData.options;

  let optionsField = "";

  if (options && options.length) {
    options.forEach((option) => {optionsField+=`${option.name} - ${option.description} (${option.required})`});
  }

  return header + body + "</div>";
}