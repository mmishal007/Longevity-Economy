---
name: Account poster drafts
description: Scope and storage decisions for personal poster autosave.
---

Poster title, City & Country, longevity quote, share caption and selected design should save automatically to the signed-in account and restore across devices. Replacement photos and rendered posters do not belong in saved drafts.

**Why:** The user explicitly chose account-wide saving rather than browser-only saving, with photos and generated posters staying on-device.

**How to apply:** Keep drafts isolated by account, load saved settings before allowing edits, show real saving/error states, and preserve pending text if a save is interrupted. A temporary tab-level recovery copy is not the authoritative account record. Do not silently overwrite newer account details when recovery conflicts.

Small, bounded, user-editable settings use the existing account metadata rather than introducing a second identity-linked datastore.

**Why:** These are personal preferences, not authorization data; the existing account system can persist them without separate database infrastructure.

**How to apply:** Never trust this editable metadata for permissions. Keep text bounded; larger content or persisted files need an appropriate secure storage design, not an ever-growing account metadata record.

Await the dedicated metadata-save operation and verify its returned record before showing a successful save.

**Why:** The account profile-update convenience operation could complete while its separate metadata request failed, producing a false “Saved” status during an actual network-failure test.

**How to apply:** Do not infer metadata persistence from a general profile-update response. Keep failed-request/retry checks alongside normal reload and fresh-session restoration checks.

Account metadata merges remove nested keys whose value is null. For automatic poster captions, an absent caption is equivalent to null; an empty string is still an intentional custom caption.

**Why:** Automatic-caption drafts were stored without the caption key, causing both save confirmation and subsequent loading to fail despite the other details being saved correctly.

**How to apply:** Normalize only this known optional setting before validating saved drafts and save responses. Keep rejecting malformed required data, and do not replace an absent custom caption with a false successful-save state.
