# Prompts

The assessment asks for the prompts used in the work. The assistant is Claude Code. Prompts written in Spanish are translated to English, and some are shortened. Short confirmations, repeated commands and messages about the state of the machine are left out.

## Phase 0: Planning (Claude Code website)

1. > I have to solve the technical assessment (attached whole proyect description). We are going to work with Spec Driven Development using OpenSpec. Let's talk and organize the project before Claude Code works. I want the decisions and their reasons documented, and a roadmap.md for the agent to follow.
2. > Go is what the reviewers prefer, so we use that. 
3. > I accept the UI specification. I added a design.md inspired by Apple, so we can build a clean interface.
4. > I approve the UI design, I would like more contrast between the background and the calculator.

## Implementation (Claude Code CLI)

### Setup

1. > Install Engram, a memory tool for the assistant, for this project.
2. > Read the whole project and tell me what you need before starting.
3. > I had some pull requests open and closed them because GitHub had a problem with its runners. Clean my GitHub so we can start clean. I approve both the UI and Docker specs.
4. > Delete and recreate the repository, then push phase 0.
5. > Connect my local repository with the GitHub repository, commit all files, create the develop branch and push.

### Phase 1: API

1. > /opsx:apply add-calculation-api
2. > Forget about the old API code and ignore the problem with GitHub Actions; commit, push and open the pull requests.
3. > Finish checking phase 1: run the race detector, with Docker if there is no C compiler, fix any problem it finds with a test, and add the local check results to the pull request description. Do not archive before CI is green.
4. > Archive add-calculation-api from a new branch, fix the links to the old change folder, mark phase 1 as done and phase 2 as ready in roadmap.md, and open a pull request to develop. I approved the Docker spec.

### Phase 2: UI

1. > The merge of develop into main was my mistake, I misread the branch name. Leave main as it is. From now on every feature pull request targets develop, and main only receives release/1.0.0.
2. > Yes, create feature/calculator-ui from the updated develop and implement add-calculator-ui.
3. > /opsx:archive

### Phase 3: Docker

1. > /opsx:apply add-docker-image
2. > I fixed it, archive.

### Phase 4: Release

1. > Start phase 4, the release. It has no OpenSpec change; follow the release checklist in roadmap.md, with these differences: confirm that the three changes are archived, no feature PR is open and CI is green on develop, or stop. Create release/1.0.0. Finish the README, including the coverage of both layers and the commands that reproduce it. Follow the README literally from a fresh clone, run both layers, their tests and the Docker image, and check all seven operations and a division by zero. Review docs/prompts.md. Keep roadmap.md as a record of the phases and tick only what you verified. Check that no relative link is broken, run all checks, open a pull request to main without merging it, and report the evidence for each item and anything you could not verify.
2. > Add my live demo to the README, and mention that it is hosted on a free plan, so it might take up to a minute to start the server.
3. > Finish the release: commit my edit to the Phase 0 prompts without rewriting it, merge the release branch into main once CI is green, tag v1.0.0, publish a GitHub release, merge the release branch back into develop, check that both branches have the same files and delete the release branch.
