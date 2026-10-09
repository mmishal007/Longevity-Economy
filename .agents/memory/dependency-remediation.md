---
name: Dependency remediation verification
description: Why targeted pnpm updates need a full lockfile audit afterward
---

Verify the entire resolved lockfile after dependency remediation rather than treating a successful targeted update as proof that transitive fixes were installed.

**Why:** Targeted recursive pnpm updates retained several vulnerable transitive releases even when newer compatible patches existed. Parent pins also prevented one parser update, and one glob dependency had no patched upstream release.

**How to apply:** Audit the resolved dependency tree, not just manifest ranges. Use narrow security floors for retained versions and test replacement behavior when an unpatched dependency must be removed. Keep the release-age protection enabled even when a newer fixed release is not yet eligible.
