# Instructions for agents

A calculator with a React (TypeScript) frontend and a Go REST API. Read [roadmap.md](roadmap.md) first: it says which phase is next and whether it can start.

## Rules

- Work from the OpenSpec change of the phase. If the code needs to differ from the spec, change the spec first and say so in the pull request.
- Do not start a phase whose spec is waiting for review.
- Add an entry to [docs/decisions.md](docs/decisions.md) only for a choice a reviewer would question. One paragraph, with the alternative and the reason.
- Everything in the repository is in English.
- Add the prompts that shaped the work to [docs/prompts.md](docs/prompts.md).
- The repository is public. Keep secrets, personal details and local paths out of it.

## Workflow

1. Branch `feature/<name>` from `develop`. Never commit directly to `main` or `develop`.
2. `/openspec-apply-change` implements the tasks. Tick each one when its check passes.
3. Open a pull request to `develop`. Tests pass and `openspec validate --all --strict` passes.
4. After approval, `/openspec-archive-change` archives the change in the same pull request. Update `roadmap.md` and merge with a merge commit.
5. `release/1.0.0` starts from `develop`, merges into `main` with the tag `v1.0.0`, and merges back into `develop`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and hold one change with its tests.

## OpenSpec setup

Needs Node.js 22.20 or later. The skills are not in Git; `openspec init` generates them.

```bash
npm install -g @fission-ai/openspec@latest
openspec init
openspec list
```

Command names depend on the installed version; check what `openspec init` prints.

## Writing

Write plain, specific prose. Leave out promotional adjectives, closing summaries and sentences that would fit any project.
