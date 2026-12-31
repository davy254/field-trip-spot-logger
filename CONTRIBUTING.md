# Contributing

## Workflow
1. Open or pick an issue.
2. Branch from an up-to-date `main`: `git switch -c <type>/<short-description>`.
3. Commit in small, working steps using Conventional Commits.
4. Push the branch and open a pull request. Fill in the template.
5. Wait for CI to pass, review your own diff, then squash and merge.
6. Delete the branch and pull `main`.

Never push directly to `main`.

## Branch names
`feat/...`, `fix/...`, `chore/...`, `docs/...`, `refactor/...`

## Commit messages
`<type>(<scope>): <summary>`

Types: feat, fix, docs, style, refactor, test, chore, ci, build.
Scopes: api, web, db, docs.
Use the imperative mood, lowercase, no trailing period, under about 72 characters.

## Pull requests
- One purpose per PR, kept small.
- The PR title uses the same Conventional Commit format, because it becomes the squash commit.
- Link the issue with `Closes #<number>`.

## Staying up to date
If `main` moves while you work:
`git switch main && git pull && git switch <your-branch> && git merge main`

- Behaviour changes come with tests. Bug fixes start with a test that fails.