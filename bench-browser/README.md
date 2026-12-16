# Browser benchmark

The browser benchmark harness lives in `bench-browser/`. It compares browser automation tools across 16 browsing tasks.

From the repository root:

```sh
pnpm install

# Run a single condition × task
pnpm --dir bench-browser run bench run --condition chrome-devtools-axi --task read_static_page

# Run the full matrix
pnpm --dir bench-browser run bench matrix --repeat 5

# Generate summary report
pnpm --dir bench-browser run bench report

# Render the social video
pnpm --dir bench-browser run render:social
```

The HyperFrames composition for the social asset lives in `bench-browser/social/`. Edit [`bench-browser/social/index.html`](social/index.html) for the animation and render `docs/social/rendered/race.mp4` with `pnpm --dir bench-browser run render:social`.

## Published results

Published results (490 runs): [`bench-browser/published-results/report.md`](published-results/report.md)
