---
name: Poster privacy
description: The user's privacy and identity requirements for personalized posters in My Space.
---

Personalized posters reuse the signed-in attendee's account name and profile photo; do not ask attendees to re-enter them. Replacement photos, generated posters, and photo crop adjustments remain client-side and are not uploaded, saved to the profile, or persisted unless the user explicitly requests a secure storage flow. Crop adjustments must not be included in account draft autosave or recovery storage.

**Why:** The user explicitly requested on-device poster generation, replacement-photo handling, and crop adjustments, without changing the attendee's profile.

**How to apply:** Preserve this boundary when extending poster creation, exports or sharing. Do not include photo data in analytics.

Guests may create a badge without an account by entering their name and optionally choosing a photo. Guest details remain in memory for that session; they must not use account autosave or recovery storage.

**Why:** The user requested a manual name/photo option alongside signing in, without changing the existing account-identity flow.

**How to apply:** Keep guest creation separate from signed-in identity and cross-device draft storage.
