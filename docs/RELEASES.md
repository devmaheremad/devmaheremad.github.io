# Releases and version tags

Status: **Active** (audit rows TEST-15, HAND-13). First tag: `v1.0.0`, 2026-12-08, approved by the owner.

## Version numbers

The site has no public API, so the version describes what a visitor or a link sees. It uses `MAJOR.MINOR.PATCH`:

| Part | Raise it when | Example |
|---|---|---|
| MAJOR | URLs change or pages are removed (old links break), or the site is redesigned | moving case studies to new paths |
| MINOR | a new page, section or feature is added | a new case study, the privacy page |
| PATCH | fixes, copy edits, image swaps, dependency updates | a contrast fix |

`package.json` `version` matches the latest tag.

## The first tag: v1.0.0

`main` at `87705b1` is recorded as 0.1.0 in `CHANGELOG.md`. There is no tag for it, and none is needed.

`v1.0.0` was tagged once all of these were true:
1. The owner has reviewed branch `audit-fixes-2026-12` and merged it into `main`.
2. GitHub Pages has deployed that merge, and the live site passes a quick check:
   - home, a case study, an Arabic page and a 404 load with no console errors.
3. The release commit is on `main`. It contains:
   - `package.json` `version` set to `1.0.0`;
   - the `[Unreleased]` heading in `CHANGELOG.md` renamed to `[1.0.0] - <date>`, with a new empty `[Unreleased]` above
     it.

Commands used, after the release commit was merged and deployed:
```
git switch main
git pull
git tag -a v1.0.0 -m "v1.0.0: first tagged release after the 2026-12 delivery audit"
git push origin v1.0.0
```
Optional: a GitHub Release from the tag, with the changelog section as its notes.

## Every later release

1. Add each change to `[Unreleased]` in `CHANGELOG.md` in the same commit as the change.
2. When `main` is deployed and checked, move `[Unreleased]` to a new version heading.
3. Bump `package.json` `version` and commit.
4. Make an annotated tag `vX.Y.Z` on that commit and push the tag.

Rules:
- Tags are annotated, made only on `main`, and never moved or deleted after they are pushed.
- A wrong release gets a new PATCH version.

## Rollback (audit row OPS-14)

Every push to `main` deploys, so a rollback is a new commit on `main`:
1. `git revert <bad commit>` (for a merged pull request: `git revert -m 1 <merge commit>`), then push to `main`.
2. `deploy.yml` lints, typechecks, builds and publishes the reverted state, usually within 2 minutes.
3. Check the live site, then fix forward on a branch.

Never force-push `main` to roll back: the history and the tags stay as they are. If a deploy fails its checks, nothing
is published and the live site stays on the last good version.
