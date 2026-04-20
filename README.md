# openclaw-browser-mcp

> MCP server that gives OpenClaw bots persistent Chromium profiles — so logins, cookies and localStorage survive container restarts.

**Use case:** Bots like bot-07 (Emmental/Luna), bot-08 (Jorge), bot-09 (Alan), bot-10 (Yik) need to scrape websites without re-logging after every restart. This MCP server keeps a dedicated Chromium `userDataDir` per profile_id, so the browser session is permanent.

## Why

OpenClaw bots run in Docker containers that get recreated. Without persistent browser profiles, every scrape after a restart requires a fresh login. This MCP server solves that by:

1. **One `userDataDir` per `profile_id`** — all Chromium state (cookies, localStorage, session) lives in `/data/profiles/<profile_id>`
2. **Single Chromium instance per profile** — no port conflicts, no resource wars
3. **Skills as reusable TS files** — drop a `.ts` file in `/data/skills/<profile_id>/` and it's immediately callable via `run_skill`

## Tools

| Tool | Description |
|------|-------------|
| `navigate` | Go to a URL (cookies/localStorage persist) |
| `click` | Click an element by CSS selector |
| `fill` | Fill an input field by CSS selector |
| `screenshot` | Take a PNG screenshot |
| `wait_for_selector` | Wait for a DOM element to appear |
| `run_js` | Execute arbitrary JS in page context |
| `query_dom` | Get element textContent or an attribute |
| `run_skill` | Execute a reusable skill from `/data/skills/<profile_id>/` |
| `list_skills` | List available skills for a profile |

## Installation

Install directly from GitHub (no npm publish required):

```bash
npm install github:kapitecsoluciones/openclaw-browser-mcp
```

Or pin to a specific commit/tag:

```bash
npm install github:kapitecsoluciones/openclaw-browser-mcp#v1.0.0
```

## Quick Start

```bash
npm install
npm run build

# Run the MCP server (stdio transport — for OpenClaw)
npm start

# Or development mode
npm run dev
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PROFILES_DIR` | `/data/profiles` | Where Chromium user data dirs are stored |
| `SKILLS_DIR` | `/data/skills` | Where skill `.ts` files live |
| `SCREENSHOTS_DIR` | `/tmp/screenshots` | Where screenshots are saved |

## OpenClaw Integration

Add to your `openclaw.json` in the `mcp.servers` section:

```json
{
  "mcpServers": {
    "browser": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "PROFILES_DIR": "/data/profiles",
        "SKILLS_DIR": "/data/skills"
      }
    }
  }
}
```

Or via CLI:

```bash
openclaw mcp add browser node /path/to/dist/index.js
```

## Skills

A **skill** is a TypeScript file in `/data/skills/<profile_id>/` that exports a `meta` object and an `execute` function.

```typescript
// /data/skills/my-profile/my_skill.ts
import { Skill } from 'openclaw-browser-mcp/src/skills/types';

const meta = {
  name: 'my_skill',
  description: 'What this skill does',
};

async function execute(ctx, params) {
  const { page } = ctx;
  await page.goto('https://example.com');
  return { ok: true };
}

export default { meta, execute } satisfies Skill;
```

Then call it:

```json
{
  "name": "run_skill",
  "arguments": {
    "profile_id": "my-profile",
    "skill_name": "my_skill"
  }
}
```

See `examples/skills/example/httpbin_persistence.ts` for a full working example with comments.

## Project Structure

```
openclaw-browser-mcp/
├── src/
│   ├── index.ts           # MCP server entry (stdio transport)
│   ├── browser.ts        # Chromium pool + persistent contexts
│   ├── skills/
│   │   ├── types.ts      # Skill interface (meta + execute)
│   │   └── loader.ts     # Dynamic skill loader
│   └── tools/
│       ├── navigate.ts
│       ├── click.ts
│       ├── fill.ts
│       ├── screenshot.ts
│       ├── wait_for_selector.ts
│       ├── run_js.ts
│       ├── query_dom.ts
│       ├── run_skill.ts
│       └── list_skills.ts
├── examples/
│   └── skills/
│       └── example/
│           └── httpbin_persistence.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Example Session

```typescript
// OpenClaw tool call
execute_tool(
  name = "navigate",
  arguments = {
    "profile_id": "bot-07",
    "url": "https://example.com/login"
  }
)
// → { "success": true, "url": "https://example.com/login" }

// Fill a login form
execute_tool(
  name = "fill",
  arguments = {
    "profile_id": "bot-07",
    "selector": "#username",
    "value": "myuser"
  }
)

// Take a screenshot
execute_tool(
  name = "screenshot",
  arguments = {
    "profile_id": "bot-07",
    "options": { "fullPage": true }
  }
)
// → { "path": "/tmp/screenshots/bot-07-1713567890123.png" }
```

## License

MIT — Kapitec Soluciones
