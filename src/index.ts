#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import 'dotenv/config';
import {cpSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import path from "node:path";
import type {RESTGetCurrentApplicationResult, APIApplicationCommand, APIApplicationCommandOption} from "discord-api-types/v10";

type BaseArgs = {
  clientId: string;
  botToken: string;
  guildId?: string;
};

yargs(hideBin(process.argv))
  .scriptName('discord-docs')
  .usage('$0 <cmd> [args]')
  .env('DISCORD')
  .option('client-id', {
    alias: ['client_id', 'client', 'bot-id', 'bot_id', 'id', 'c'],
    type: 'string',
    demandOption: "You must specify a client ID",
    describe: 'Your client ID',
    global: true
  })
  .option('bot-token', {
    alias: ['bot_token', 'token', 't'],
    type: 'string',
    demandOption: "You must specify a bot token",
    describe: "Your bot's token",
    global: true
  })
  .option('guild-id', {
    alias: ['guild_id', 'guild', 'g'],
    type: 'string',
    describe: 'The guild ID, if the application is scoped to a specific guild',
    global: true
  })
  .command(
    'gen [folder]',
    'Generate docs for all registered discord commands',
    (y) => {
      return y
        .positional('folder', {
          alias: 'f',
          type: 'string',
          describe: 'The folder to emit html to',
          default: 'public'
        })
        .option('css', {
          type: 'string',
          describe: 'Path to a custom CSS file to inline into the generated HTML'
        })
        .option('default-css', {
          alias: 'default_css',
          type: 'boolean',
          describe: 'Whether or not to use the default tailwind css file',
          default: true
        })
        .option('embed-link', {
          alias: ['embed_link', 'e'],
          type: 'string',
          describe: 'If set to a link, will generate a custom embed',
        })
      },
    async (argv) => {
      const commands = await getCommands(argv);
      const name = (await getBot(argv)).name;
      const avatar = (await getBotUser(argv)).avatar;
      const baseCss = argv.defaultCss ? readFileSync(path.join(import.meta.dirname, 'default_style.css'), 'utf8') : undefined;
      const customCss = argv.css ? readFileSync(argv.css, 'utf8') : undefined;
      const page = emitPage(name, commands, baseCss, customCss, argv.embedLink, [argv.clientId, avatar]);
      mkdirSync(argv.folder, { recursive: true });
      mkdirSync(path.join(argv.folder, 'assets'), { recursive: true });
      cpSync(path.join(import.meta.dirname, 'assets'), path.join(argv.folder, 'assets'), { recursive: true });
      cpSync(path.join(import.meta.dirname, 'favicon.ico'), path.join(argv.folder, 'favicon.ico'));
      cpSync(path.join(import.meta.dirname, 'site.webmanifest'), path.join(argv.folder, 'site.webmanifest'));
      writeFileSync(path.join(argv.folder, 'index.html'), page, 'utf8');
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

async function getCommands(argv: BaseArgs): Promise<APIApplicationCommand[]> {
  let endpoint = `https://discord.com/api/v10/applications/${argv.clientId}`;
  if (argv.guildId) {
    endpoint += `/guilds/${argv.guildId}`;
  }
  endpoint += "/commands";

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bot ${argv.botToken}` }
  });

  if (!response.ok) {
    throw new Error(`Discord API error (${response.status}): ${await response.text()}`);
  }

  return await response.json();
}

async function getBot(argv: BaseArgs) {
  const response = await fetch(`https://discord.com/api/v10/applications/@me`, {
    headers: { Authorization: `Bot ${argv.botToken}` }
  });

  if (!response.ok) {
    throw new Error(`Discord API error (${response.status}): ${await response.text()}`);
  }

  return await response.json() as RESTGetCurrentApplicationResult;
}

async function getBotUser(argv: BaseArgs) {
  const response = await fetch(`https://discord.com/api/v10/users/${argv.clientId}`, {
    headers: { Authorization: `Bot ${argv.botToken}` }
  });

  if (!response.ok) {
    throw new Error(`Discord API error (${response.status}): ${await response.text()}`);
  }

  return await response.json();
}

function sanitizeCss(css: string) {
  return css.replace(/<\/style>/gi, '<\\/style>');
}

function emitPage(
  username: string,
  commands: APIApplicationCommand[],
  baseCss?: string,
  customCss?: string,
  embedLink?: string,
  avatarInfo?: [string, string],
) {
  const defaultStyleBlock = baseCss
    ? `<style>\n${sanitizeCss(baseCss)}\n</style>`
    : '';
  const customStyleBlock = customCss
    ? `\n<style>\n${sanitizeCss(customCss)}\n</style>`
    : '';
  const embedLinkBlock = embedLink && avatarInfo
    ? `<meta property="og:type" content="website">
<meta property="og:url" content="${makeSafe(embedLink)}">
<meta property="og:title" content="${makeSafe(username)} Docs">
<meta property="og:description" content="Documentation for the ${makeSafe(username)} Discord bot, made with Discord Doc Gen">
<meta property="og:image" content="${makeSafe(`https://cdn.discordapp.com/avatars/${avatarInfo[0]}/${avatarInfo[1]}.png`)}">
<meta name="theme-color" content="#fc90f0">`
    : '';

  return(
`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">
<link rel="icon" sizes="any" href="favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="assets/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="assets/favicon-16x16.png">
<link rel="manifest" href="site.webmanifest">
${embedLinkBlock}
<title>${makeSafe(username)} Docs</title>
${defaultStyleBlock}${customStyleBlock}
<!-- LEGAL NOTICE: THE BELOW STYLE BLOCK IS FOR THE LEGAL NOTICE INCLUDED AT THE BOTTOM OF THE SITE - IT MAY NOT BE TAMPERED WITH -->
<style>
.footer-legal-notice-link:link { color: #1a73e8; }
.footer-legal-notice-link:visited { color: #6a0dad; }
.footer-legal-notice-link:hover { color: #0b57d0; }
.footer-legal-notice-link:active { color: #ff4500; }
</style>
<style>
ul ul { padding-left: 32px; }
</style>
</head>
<body>
<main>
${commands.map((command) => emitCommand(command)).join('')}</main>
<div style="text-align: center;">
<span style="font-size: 12px; margin-top: 15px;"><!-- LEGAL NOTICE: THIS DISCLAIMER MUST NOT BE MESSED WITH IN ANY WAY, SHAPE, OR FORM - INCLUDING ITS STYLING -->Generated by the <a class="footer-legal-notice-link" href="https://github.com/TechmanJ27/discord-doc-gen">Discord Doc Gen</a> tool</span>
</div>
</body>
</html>`);
}

function emitCommand(command: APIApplicationCommand) {
  let header = `<section id="${makeSafe(command.id)}" class="flex flex-col items-start justify-start shrink-0 p-6 w-10/12 h-auto bg-white rounded-xl shadow-md gap-y-4 m-10 ml-15 command-card">\n<h2 class="top-4 left-4 text-3xl command-title">${makeSafe(command.name.slice(0, 1).toUpperCase() + command.name.substring(1))}</h2>\n`;

  let body = `<p class="mt-2 command-description">${makeSafe(command.description)}</p>\n`;

  if (command.options && command.options.length) {
    body += mapOptions(command.options);
  }

  return header + body + "</section>\n";
}

function makeSafe(input: string) {
  input = input.replace(/&/g, "&amp;");
  input = input.replace(/</g, "&lt;");
  input = input.replace(/>/g, "&gt;");
  input = input.replace(/"/g, "&quot;");
  return input;
}

function mapOptions(options: APIApplicationCommandOption[]): string {
  const lines = options.map((option) => {
    if ( option.type === 1 || option.type === 2 ) {
      const label = option.type === 1 ? 'subcommand' : 'subcommand group';
      const nested = option.options && option.options.length > 0 ? '\t' + mapOptions(option.options) : '';
      return `<li class="options-list-item">${makeSafe(`${option.name} - ${option.description} (${label})`)}${nested}</li>`;
    }

    const reqLabel = option.required ? 'required' : 'optional';
    return `<li class="options-list-item">${makeSafe(`${option.name} - ${option.description} (${reqLabel})`)}</li>`;
  });

  return `<ul class="list-disc list-inside options-list">\n${lines.join('\n')}\n</ul>`;
}