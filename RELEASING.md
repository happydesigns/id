# Releasing

ID uses Changelogen for its single versioned package. During v0, compatible changes increment patch and breaking changes increment minor. Review the actual public API and dependency changes.

1. Follow [Verification](docs/content/5.development/2.verification.md). Inspect `pnpm release:preview`. From a clean branch, `pnpm release:prepare` runs full verification and updates the manifest and changelog without creating a commit or tag.
2. Review the diff and upgrade notes. Commit as `chore(release): vVERSION`, open a PR and require green Verify. Preserve that exact subject on the final main commit. Wait for main Verify too.
3. Only when release is authorized, push a new annotated stable version tag at that reviewed main tip. **This starts automatic publication.** [Publish](.github/workflows/publish.yml) calls Verify, publishes the tested tarball to npm with OIDC and then creates the GitHub release.

See the [release guide](docs/content/5.development/3.releasing.md) for trust configuration, checks and recovery. Never move a published tag or replace released assets.
