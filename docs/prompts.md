# Prompts

The assessment asks for the prompts used in the work. The assistant is Claude Code. Prompts written in Spanish are translated to English, and some are shortened.

## Phase 0: Planning (Claude Code Websitte)

1. > I have to solve the technical assessment (attached). We are going to work with Spec Driven Development using OpenSpec. Let's talk and organize the project before Claude Code works. I want the decisions and their reasons documented, and a roadmap.md for the agent to follow.
2. > Go is what the reviewers prefer, so we use that. 
3. > I accept the UI specification. I added a design.md inspired by Apple, so we can build a clean interface.
4. > I aprove the UI desing, I would like more contrast between the background and the calculator.

## Implementation (Claude Code CLI)

Add each prompt here with its phase.

### Phase 1: API

1. > /opsx:apply add-calculation-api
2. > Finish checking phase 1: run the race detector, with Docker if there is no C compiler, fix any problem it finds with a test, and add the local check results to the pull request description. Do not archive before CI is green.
3. > Archive add-calculation-api from a new branch, fix the links to the old change folder, mark phase 1 as done and phase 2 as ready in roadmap.md, and open a pull request to develop. I approved the Docker spec.

### Phase 2: UI

1. > The merge of develop into main was my mistake, I misread the branch name. Leave main as it is. From now on every feature pull request targets develop, and main only receives release/1.0.0.
2. > Yes, create feature/calculator-ui from the updated develop and implement add-calculator-ui.

### Phase 3: Docker

1. > /opsx:apply add-docker-image
2. > I fixed it, archive.
