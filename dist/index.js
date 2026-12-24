#!/usr/bin/env node
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import 'dotenv/config';
import { writeFileSync } from "node:fs";
yargs(hideBin(process.argv))
    .scriptName('discord-docs')
    .usage('$0 <cmd> [args]')
    .env('DISCORD')
    .command('gen', 'Generate docs for all registered discord commands', (y) => {
    return y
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
        describe: 'Your bot\'s token',
        global: true
    })
        .option('guild_id', {
        alias: 'guild',
        type: 'string',
        describe: 'The guild ID, if the application is scoped to a specific guild',
    })
        .option('style', {
        alias: 's',
        type: 'string',
        describe: 'An optional CSS file to override the default CSS'
    });
}, (argv) => __awaiter(void 0, void 0, void 0, function* () {
    const commands = yield getCommands(argv);
}))
    .command('fetch', 'Fetch the json for a bots commands and store in a file', (y) => {
    return y
        .positional('filePath', {
        type: 'string',
        demandOption: "You must specify a file to store the retrieved json",
        describe: 'The file to store the retrieved json',
    })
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
        describe: 'Your bot\'s token',
        global: true
    })
        .option('guild_id', {
        alias: 'guild',
        type: 'string',
        describe: 'The guild ID, if the application is scoped to a specific guild',
    });
}, (argv) => __awaiter(void 0, void 0, void 0, function* () {
    const commands = yield getCommands(argv);
    writeFileSync(argv.filePath, JSON.stringify(commands));
}))
    .help()
    .parse();
function emitCommand(data) {
    const rawData = data.toJSON();
    let header = `<div class='command-card'>\n<h2>${rawData.name}</h2>\n`;
    let body = `<p>${rawData.description}</p>\n`;
    let options = rawData.options;
    let optionsField = "";
    if (options && options.length) {
        options.forEach((option) => { optionsField += `${option.name} - ${option.description} (${option.required})`; });
    }
    return header + body + "</div>";
}
function getCommands(argv) {
    return __awaiter(this, void 0, void 0, function* () {
        let endpoint = `https://discord.com/api/v10/applications/${argv.client_id}`;
        if (argv.guild_id) {
            endpoint += `/guilds/${argv.guild_id}`;
        }
        endpoint += "/commands";
        const response = yield fetch(endpoint, {
            headers: { Authorization: `Bot ${argv.bot_token}` }
        });
        const data = yield response.json();
        return JSON.stringify(data, null, 2);
    });
}
