# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **web-access**, a Claude Code skill that provides comprehensive web browsing and browser automation capabilities. It enables AI agents to perform web searches, fetch pages, interact with logged-in websites, and automate browser operations via Chrome DevTools Protocol (CDP).

## Architecture

```
web-access/
├── SKILL.md                    # Main skill definition (philosophy + tool selection logic)
├── scripts/
│   ├── cdp-proxy.mjs           # HTTP proxy server → Chrome CDP WebSocket
│   ├── check-deps.mjs          # Environment validation + proxy lifecycle management
│   └── find-url.mjs            # Local Chrome bookmarks/history search
└── references/
    ├── cdp-api.md              # CDP API reference documentation
    └── site-patterns/          # Per-domain site experience files
```

**Key Design Principles:**
- SKILL.md defines the "browsing philosophy" - agents should think goal-first, not step-first
- CDP Proxy connects to the user's existing Chrome instance (carries login state naturally)
- Site patterns accumulate learned experience per domain for future sessions

## Development Commands

```bash
# Check environment (Node.js 22+, Chrome debugging port)
node "${CLAUDE_SKILL_DIR}/scripts/check-deps.mjs"

# Start CDP Proxy manually (usually auto-managed by check-deps.mjs)
node "${CLAUDE_SKILL_DIR}/scripts/cdp-proxy.mjs"

# Search Chrome bookmarks/history
node "${CLAUDE_SKILL_DIR}/scripts/find-url.mjs" [keywords...] [--only bookmarks|history] [--limit N] [--since 1d] [--sort recent|visits]
```

## CDP Proxy API (Port 3456)

The proxy translates HTTP requests to Chrome DevTools Protocol commands:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Connection status |
| `/targets` | GET | List all browser tabs |
| `/new?url=` | GET | Create background tab (auto-waits for load) |
| `/close?target=` | GET | Close tab |
| `/navigate?target=&url=` | GET | Navigate tab (auto-waits for load) |
| `/back?target=` | GET | Go back |
| `/info?target=` | GET | Page title/URL/readyState |
| `/eval?target=` | POST | Execute JavaScript (body = JS expression) |
| `/click?target=` | POST | JS-level click (body = CSS selector) |
| `/clickAt?target=` | POST | Real mouse click via CDP (body = CSS selector) |
| `/setFiles?target=` | POST | File upload (body = JSON with selector + files) |
| `/scroll?target=` | GET | Scroll page (y=, direction=down|up|top|bottom) |
| `/screenshot?target=` | GET | Capture screenshot (file= for local save) |

## Environment Variables

- `CDP_PROXY_PORT` - Proxy port (default: 3456)
- `CDP_TAB_IDLE_TIMEOUT` - Tab idle timeout in ms (default: 900000 = 15 min)

## Technical Requirements

- **Node.js 22+** for native WebSocket support (falls back to `ws` module if available)
- **Chrome with remote debugging**: Open `chrome://inspect/#remote-debugging` and enable "Allow remote debugging"

## Chrome Debugging Port Detection

The proxy auto-discovers Chrome's debugging port via:
1. `DevToolsActivePort` file in Chrome profile directories (platform-specific paths)
2. Fallback scan of common ports: 9222, 9229, 9333

## Site Pattern Files

Located in `references/site-patterns/{domain}.md`. Format:
```markdown
---
domain: example.com
aliases: [Example, 示例]
updated: YYYY-MM-DD
---
## 平台特征
Platform architecture, anti-bot behavior, login requirements

## 有效模式
Verified URL patterns, selectors, operation strategies

## 已知陷阱
What fails and why
```

When modifying CDP interaction logic or adding new site patterns, update the corresponding files with verified findings only.
