# Security

Report a suspected security issue privately through [GitHub private vulnerability reporting](https://github.com/terryjlynch1/ha-photo-atlas/security/advisories/new) where enabled. If unavailable, request a private contact route in a public issue without posting sensitive details. Include affected versions, a minimal synthetic reproduction and the impact. Never post photos, tokens, exact GPS, home URLs, access logs or a copy of your Home Assistant configuration.

## Boundaries to preserve

- The component runs inside Home Assistant Core. Use trusted, administrator-controlled photo sources and trusted installation assets.
- Authenticate every media, catalogue, heart and map request. Keep rescan and setup restricted to administrators. A photo ID is a lookup key, never an access credential.
- Limit inputs to configured media subfolders. Reject overlap, traversal, hidden selections and links. Recheck file identity and version when opening images. Serve the selected file only, with private no-store caching.
- Treat captions and filenames as untrusted text. Keep photos and caches outside publicly served static directories.
- Keep online maps opt-in. Limit the relay to a fixed provider and approved path formats. Disable redirects and bound response time and size.
- Publish only reviewed code, demo data and allowlisted ZIP contents. See [Privacy](PRIVACY.md) for shared-library and backup implications.

The first beta targets a trusted household. It provides neither per-person albums nor isolation from an administrator or an untrusted process that can modify the underlying filesystem.
