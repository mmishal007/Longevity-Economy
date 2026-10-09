---
name: Workflow listener state
description: Diagnose failed workflow status without assuming the serving process exited.
---

A failed workflow status does not prove its old server process has stopped.

**Why:** Workflow reconciliation after environment changes left older service processes holding their ports; new workflow instances failed with address-in-use errors while the old servers still answered requests.

**How to apply:** When logs report a port conflict, inspect the actual listener and its process ownership before changing code or routing. Stop only confirmed stale processes for the affected service, then restart its managed workflow. Do not move artifact ports to bypass a stale listener.
