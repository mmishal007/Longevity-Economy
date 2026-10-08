---
name: Component test fidelity
description: Avoid false confidence when adding real React view tests to the standalone test runner.
---

For interface changes, confirm that new tests are actually discovered and that the test compiler matches the app's JSX transform and import aliases.

**Why:** The standalone test setup did not inherit the frontend compiler configuration. Helper tests and production builds passed while newly added view tests were excluded, then failed when they were first included.

**How to apply:** Check discovery when adding component tests. Use cheap server-rendered assertions for labels, controls and markup where appropriate; do not mistake those assertions for browser interaction, layout or signed-in persistence tests.
