# Contributing

Start with the [local preview and tests](DEVELOPMENT.md) and the [project boundaries](AGENTS.md). The integration should be usable with a new Home Assistant installation and a small synthetic media folder.

## Issues

Include the version of Photo Atlas, Home Assistant Core, installation method, browser, display dimensions, expected behaviour and steps to reproduce. Test with the local preview if possible. Describe folder roles and file types generically. Remove names, URLs, exact positions, real media, credentials and private logs. For security concerns follow [Security](SECURITY.md).

## Changes

- Keep contributions focused. Explain any change to installer steps, stored data, permissions or network traffic.
- Supply tests using generated records and images you have permission to share. Check touch and keyboard access and both colour themes for UI changes.
- Run the relevant [checks](DEVELOPMENT.md) and rebuild frontend assets. Include source, tests, updated generated output and user-facing documentation together.
- Identify third-party code, data, assets, licences and attribution. Only contribute work you can distribute under the project’s terms.
- State what you verified locally and which devices or services remain untested. Do not attach private configuration or live dashboard screenshots.
