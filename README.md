# activepieces-piece-morse

An [Activepieces](https://www.activepieces.com) piece for [Morse](https://trymorse.ai/inference?src=gh-activepieces-piece), a private, OpenAI-compatible inference API whose catalog includes uncensored and abliterated open-weight models (DeepSeek V4.1 Flash, GLM 5.3, Qwen3.8 27B and Kimi K3.1 Pro uncensored variants) alongside standard ones. Prompts and responses aren't kept.

## Actions

- **Ask Morse**: send a prompt (and an optional system prompt) to any Morse chat model and get the reply. Optional JSON mode and a memory key that keeps the conversation across runs.
- **Custom API Call**: call any endpoint under `https://inference.trymorse.ai/v1` with your key already attached.

The model list loads live from `GET https://inference.trymorse.ai/v1/models`; the default is `deepseek/deepseek-v4.1-flash`.

## Install

1. Platform Admin → Catalogue → Pieces → install a piece from the npm registry.
2. Enter `activepieces-piece-morse`.
3. Add a connection with a Morse API key from the [console](https://console.trymorse.ai). Uncensored models use paid credits.

Docs: https://trymorse.ai/inference/docs

## Develop

```bash
npm install
npm run build   # type-checks, then bundles to dist/ (framework inlined, no runtime deps)
npm test        # loads the bundle, lists live models, runs Ask Morse against a stub
```

Publish: `npm run publish:dist` (publishes `dist/`, the self-contained bundle).
