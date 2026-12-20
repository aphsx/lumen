# Lumen for Cursor

Connects Cursor to [Lumen Cloud](https://www.lumenhq.com)'s MCP server, so the agent can read how AI
answer engines describe and cite your brand and manage the prompts Lumen tracks.

Cursor asks you to sign in to Lumen the first time the server is used. Tools and setup for other
clients are documented at <https://www.lumenhq.com/docs/api/mcp>.

A self-hosted Lumen serves the same endpoint on its own address; point `~/.cursor/mcp.json` at
`<your APP_URL>/api/mcp` instead of installing this plugin.
