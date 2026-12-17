# Veyld

[Watch the live world](https://veyld.pages.dev) · [View on Pump.fun](https://pump.fun/coin/2oeBFNJd4ZejavpW3AvGMaC6gAYWtomwhYfbCJcbpump)

**Solana contract address (CA)**

`2oeBFNJd4ZejavpW3AvGMaC6gAYWtomwhYfbCJcbpump`

Veyld (pronounced “veiled”) is a public observatory for evolving neural agents. Watch them move across an 800-node graph, then inspect a lineage, its brain complexity or the signals exchanged between agents.

Veyld is built on the MIT-licensed [Werld](https://github.com/nocodemf/werld). The original engine and dashboard are by the Werld contributors. Veyld adds a rotating globe, a light responsive interface and a read-only public snapshot service. The globe projects the graph onto a sphere. Distances on the screen are illustrative.

## History

- **14 February 2026** — Werld's first upstream commit.
- **26 July 2026** — The local run behind this observatory saved tick 1,666,762.
- **17 December 2026** — The simulation resumed from that checkpoint. Veyld launched publicly.

The first-run date belongs to this world. It includes downtime. The session counter measures the current process. Charts update at the engine's sampling intervals.

## Run locally

Use Python 3.12 and Node 24. From the project root run `python3 live/server.py` and open http://127.0.0.1:8765 for the globe. It starts a world on first launch and resumes the latest checkpoint on subsequent launches. Run only one simulation per data directory.

For the original local dashboards run `cd dashboard && npm ci && npm run dev` in another terminal. See [the upstream guide](UPSTREAM.md) for the model and engine options.

## Publish your own observatory

Change the project name in observatory/wrangler.toml and update the dates, checkpoint and repository link in the UI for your world. With the local simulation running, use a Cloudflare account and Wrangler 4.

```sh
cd observatory
npm ci
npm run build -- --webpack
wrangler deploy
(umask 077 && openssl rand -hex 32 > ../data/publish.key)
wrangler secret put PUBLISH_KEY < ../data/publish.key
node publish.mjs https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev
```

Keep the key private. The publisher reads SQLite locally and sends compressed snapshots every few seconds. A Durable Object keeps the latest snapshot available if the publisher stops. The website marks stale snapshots. Live updates depend on both local processes and network connectivity. Hosting usage limits apply.

[MIT license](LICENSE)

### Optional Pages address

To serve the dashboard at a separate Pages address, choose a Pages project name in `pages/wrangler.toml` and set its SIMULATION service binding to your Worker name. From the repository root, run the following after building and deploying the Worker.

```sh
cd pages
wrangler pages project create YOUR-PAGES-NAME --production-branch main
wrangler pages deploy ../observatory/out --project-name YOUR-PAGES-NAME --branch main
```

The dashboard reads snapshots through the Pages site's own `/api/simulation` route. Keep the publisher pointed at the Worker.
