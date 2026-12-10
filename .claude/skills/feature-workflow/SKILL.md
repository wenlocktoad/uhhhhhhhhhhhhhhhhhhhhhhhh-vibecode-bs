---
name: feature-workflow
description: Use when starting, continuing or finishing a feature branch in this repo, including creating the branch, committing, and opening a pull request.
---

# Feature workflow

1. Confirm the current branch with `git branch --show-current`. If it is `main`, stop and switch to the feature branch (`feature/<name>`). Never commit to main.
2. Sync first: `git fetch origin && git rebase origin/main`.
3. Implement in small steps. After each step run `npm test`.
4. Add tests for every new behaviour (see the writing-tests skill).
5. Commit with a short imperative message. Stage specific files, never `.env`.
6. Push and open a PR into main with `gh pr create`. The description lists what changed, how it was tested, and any change to shared/gameData.js or API routes that teammates depend on.
7. Fix CI failures before asking for review.
