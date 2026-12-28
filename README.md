[![npm version](https://img.shields.io/npm/v/discord-doc-gen?style=flat-square&logo=npm&logoColor=%23CB3837&color=%23CB3837&labelColor=fff)](https://www.npmjs.com/package/discord-doc-gen)

# Discord Doc Gen (`discord-doc-gen`)

A zero-config CLI tool and GitHub Action to dynamically generate static HTML documentation for your Discord bot's registered slash commands directly from the Discord API. Works with bots built in **discord.js**, **discord.py**, **Eris**, or any other framework.

## Features
- **API-Driven Architecture:** Powered by the official Discord API, fetching live global slash commands using your bot token and application ID.
- **Built-In Production-Ready Styles:** Default styles created with Tailwind CSS allow you to jump straight to production, without writing a single line of CSS yourself.
- **Customizable Styles:** Drop in your own CSS through the command line to style the site however you wish
- **CI/CD Pipeline:** A ready-to-use GitHub workflow to automate your documentation upon each new release.

## Installation & Quick Start

Install the package locally or globally:

```bash
npm install -g discord-doc-gen
```

Generate your static HTML documentation:

```bash
discord-docs gen docs --token YOUR_BOT_TOKEN --id YOUR_CLIENT_ID
```

### Environment Variables
If `--token` or `--id` are omitted from the command line, `discord-docs` automatically checks your environment (or `.env` file) for:
- `DISCORD_BOT_TOKEN`
- `DISCORD_CLIENT_ID`

*(If either credential is missing, generation will abort safely.)*

## CLI Reference

```bash
discord-docs gen [output-folder] [options]
```

| Argument / Flag   | Description                                                    | Default               |
|:------------------|:---------------------------------------------------------------|:----------------------|
| `[output-folder]` | Directory where the static HTML/CSS files will be generated    | `public`              |
| `--token`         | Your Discord bot token                                         | `DISCORD_BOT_TOKEN`   |
| `--id`            | Your Discord application/client ID                             | `DISCORD_CLIENT_ID`   |
| `--css`           | Path to a custom CSS file to append or override default styles | Built-in Tailwind CSS |
| `--help`          | Display all available commands and flags                       | —                     |

## GitHub Action Usage

The built-in GitHub Action found in action.yml can be used to fully automate your documentation process.

Example:
```yaml
name: discordDocGen

on:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  build-docs:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Generate Discord documentation
        uses: TechmanJ27/discord-doc-gen@v0.5.2
        with:
          bot-id: ${{ secrets.BOT_ID }}
          bot-token: ${{ secrets.BOT_TOKEN }}
          embed-link: https://techmanj27.github.io/sillybilly
```

## Customizing Styles (CSS)

Pass your own CSS file in the Command Line to style the site as you wish.

```bash
discord-docs gen --css ./path/to/custom.css
```
