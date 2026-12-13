# Habitab

Every tab in its habitat. One click (or Alt+Shift+G): merge all windows and group tabs by site,
sorted alphabetically. Website: https://anaynayak.github.io/habitab/

Right-click the toolbar icon -> "Ungroup all tabs in this window". Options: merge windows,
subdomains together, minimum group size, Misc group, topic groups, AI topic labels (on-device,
Chrome's built-in Gemini Nano), colours, collapse, close duplicates (off by default), ignored sites.

Permissions: `tabs` (read URLs and titles to group tabs), `tabGroups`, `storage` (options),
`contextMenus` (ungroup item), `offscreen` (runs Gemini Nano, which is unavailable in service
workers). See [PRIVACY.md](PRIVACY.md).

## Release

1. Bump `version` in `manifest.json`, commit, then `git tag v<version> && git push origin main --tags`.
2. CI (`.github/workflows/build.yml`) checks the tag matches the manifest, attaches `habitab.zip`
   to a GitHub release and, once the store secrets below exist, uploads it to the Chrome Web Store
   and submits it for review.

Every push to `main` also refreshes the `latest` pre-release zip, for Load unpacked testing.

Store setup (once): paste-ready listing text is in `store/listing.md`; the promo tile is rebuilt
with `store/make-assets.sh`. The API can only update an existing item, so upload the first zip by
hand, then add repo variables `CWS_PUBLISHER_ID`, `CWS_EXTENSION_ID` and secrets
`CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`
(see https://developer.chrome.com/docs/webstore/using-api).
