# Roadmap

What to work on next. Update the status when a phase changes. This file is deleted in the release phase.

| Phase | Result | Change | Branch | Status |
| --- | --- | --- | --- | --- |
| 0. Setup | These files on `develop` | None | `feature/project-setup` | Next |
| 1. API | Seven operations over REST | [add-calculation-api](openspec/changes/add-calculation-api/proposal.md) | `feature/calculation-api` | Ready after phase 0 |
| 2. UI | React calculator that uses the API | [add-calculator-ui](openspec/changes/add-calculator-ui/proposal.md) | `feature/calculator-ui` | Ready after phase 1 |
| 3. Docker | One image that runs both | [add-docker-image](openspec/changes/add-docker-image/proposal.md) | `feature/docker-image` | Spec waiting for review |
| 4. Release | Version 1.0.0 on `main` | None | `release/1.0.0` | Not started |

## Release checklist

- [ ] README: setup, how to run each layer and the container, API examples, coverage of both layers
- [ ] Setup steps work from a fresh clone
- [ ] `docs/prompts.md` is complete and has no private information
- [ ] All changes are archived and this file is deleted, with its links
- [ ] `v1.0.0` is tagged on `main`, and the release branch is merged back into `develop`
