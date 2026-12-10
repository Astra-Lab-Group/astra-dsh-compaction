# .forgejo/workflows/ — deliberately empty

Forgejo does not run CI for this repository, so no workflow lives here.

GitHub is the distributing remote: `release.yml` there publishes to npm, and
`ci.yml` gates the pull requests that reach `main`. Forgejo is the internal
mirror and the fleet's copy — it receives the same commits and needs no
pipeline of its own.

A workflow file placed here would be read by Forgejo and queued against a
runner this instance does not have, so every run would sit at `Waiting to run`
forever. Leaving the directory empty is what keeps that from happening.

When a Forgejo-side gate is genuinely wanted — a check the fleet runs and
GitHub does not — add it here as its own file rather than copying `ci.yml`.
