---
name: Poster privacy
description: The user's privacy and identity requirements for personalized posters in My Space.
---

Personalized posters reuse the signed-in attendee's account name and profile photo; do not ask attendees to re-enter them. Replacement photos and generated posters remain client-side and are not uploaded, saved to the profile, or persisted unless the user explicitly requests a secure storage flow.

**Why:** The user explicitly requested on-device poster generation and replacement-photo handling, without changing the attendee's profile.

**How to apply:** Preserve this boundary when extending poster creation, exports or sharing. Do not include photo data in analytics.
