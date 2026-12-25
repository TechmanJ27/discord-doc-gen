# Discord Doc Gen
Discord Doc Gen (DDG) is a CLI tool to dynamically generate docs for Discord bots.
## How it works
DDG fetches registered slash commands from the Discord API using your bot's token for authentication.
Each command then gets turned into a nice HTML section, displayed by default as a card.
## Customizability
DDG allows for custom CCS along with or instead of the default CCS styles that DDG comes packaged with.
## How to use
Simply install the package from npm and run `discord-docs --help` to get started.
## Planned features
- A sidebar for navigation
- An optional search bar
- More customizability in the docs - perhaps a custom Markdown?