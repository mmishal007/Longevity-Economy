---
name: Embedded authentication
description: Why social sign-in avoids automatic popups in the embedded preview
---

Keep social sign-in outside embedded preview frames, and prefer full-page redirects over automatic OAuth popups.

**Why:** Google signup opened an empty popup before Clerk's security check finished, matching the user's reported blank screen. The tester's blocked security challenge left that popup empty. Redirect initiation and a standalone-browser handoff eliminated the empty popup without disabling security checks.

**How to apply:** Preserve the browser handoff for embedded previews. A passing programmatic Clerk session test does not prove Google or Apple provider login works; verify provider initiation separately when changing authentication transport. Do not claim a completed provider login when a security challenge prevents verification.
