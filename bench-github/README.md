# GitHub benchmark

The GitHub benchmark harness lives in `bench-github/`. It runs agent tasks across different interface conditions and grades results with an LLM judge.

From the repository root:

```sh
pnpm install

# Run a single condition × task
pnpm --dir bench-github run bench run --condition axi --task merged_pr_ci_audit --repeat 5 --agent claude

# Run the full matrix
pnpm --dir bench-github run bench matrix --repeat 5 --agent claude

# Generate summary report
pnpm --dir bench-github run bench report
```

## Published results

Published results (425 runs): [`bench-github/published-results/STUDY.md`](published-results/STUDY.md)
