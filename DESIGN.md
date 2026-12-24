# Design notes

## Three destinations

**Frame** fills the viewport over the current page. Prioritize the image and keep controls transient. A quiet gradient supports the clock and caption. Portraits retain their whole image. Landscape fill is configurable. Avoid inventing a date or place when metadata is missing.

**Photo detail** uses a dark surround, a fine border and a fixed image area. Zoom and pan the image inside the frame. Keep the exit, shared heart and current photo identity stable while metadata loads. A frame visitor can use **Go to photo** even for an undated photo without GPS. Detail returns to the same slide after inactivity. The normal Photos viewer stays open until dismissed.

**Photos** is a sidebar panel with its own header, search, trip and day selectors, chronological controls and a grid. Map mode adds the map to the same results. A linked photo has a purple outline and, when located, a matching map marker. Clear filters removes that link.

## Interaction rules

- Automatic playback requires the selected card view and local browser opt-in. Keep the underlying dashboard intact. Preserve browser history on a deliberate jump into Photos.
- Pause timeouts while a pointer remains down. Incidental image loads, tile updates and clock ticks must not count as activity.
- Support touch, pointer and keyboard inputs. Preserve focus on return, label icon actions and respect reduced motion. Test both themes and narrow widths.
- Prefer the user’s local date and time format for display. Preserve the camera’s calendar day. First-release UI strings and map labels are English.
- Leave map settings off until explicitly enabled. The first useful screen must remain available on a local network without tiles.

## Visual references

[Gallery](docs/library.png) · [Frame](docs/frame.png) · [Detail](docs/detail.png)

Use the reproducible [preview](DEVELOPMENT.md#run-the-local-preview) for changes. Keep README screenshots free of personal content. A device screenshot can disclose locations, server names and user identity even when photo pixels are hidden.
