"""One household library, editable from Devices & services."""

from collections import deque
from pathlib import Path

import probatio as schema
from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CHOICES, DEFAULTS, DOMAIN
from .media import resolve_sources, selected_folders


def form_schema(values, choices):
    chosen = selected_folders(values)
    fields = {
        schema.Required("folders", default=chosen): selector.SelectSelector(
            {
                "options": sorted(set(choices) | set(chosen)),
                "multiple": True,
                "custom_value": True,
                "mode": "dropdown",
            }
        ),
    }
    for name, default in DEFAULTS.items():
        if name in CHOICES:
            field = selector.SelectSelector(
                {
                    "options": CHOICES[name],
                    "multiple": isinstance(default, list),
                    "mode": "dropdown",
                }
            )
        elif isinstance(default, bool):
            field = selector.BooleanSelector()
        elif isinstance(default, int):
            field = selector.NumberSelector(
                {"min": 1, "max": 365 if name == "trip_days" else 86400, "mode": "box", "step": 1}
            )
        else:
            field = selector.TextSelector()
        fields[schema.Required(name, default=values.get(name, default))] = field
    return schema.Schema(fields)


def folder_choices(roots, limit=500):
    """Bound network traversal. Keep manual paths available for very large libraries."""
    pending = deque((alias, Path(root)) for alias, root in roots.items())
    choices = []
    while pending and len(choices) < limit:
        label, parent = pending.popleft()
        try:
            if parent.is_symlink() or parent.is_junction():
                continue
            for item in parent.iterdir():
                if (
                    item.name.startswith(".")
                    or item.is_symlink()
                    or item.is_junction()
                    or not item.is_dir()
                ):
                    continue
                child = f"{label}/{item.name}"
                choices.append(child)
                pending.append((child, item))
                if len(choices) == limit:
                    break
        except OSError:
            continue
    return sorted(choices)


async def configure(flow, step, data, current):
    errors = {}
    roots = flow.hass.config.media_dirs
    if data is not None:
        values = dict(data)
        previous = current.get("initial_frame", current.get("frame_folder"))
        if previous is not None:
            values["initial_frame"] = previous
        values["title"] = values["title"].strip() or DEFAULTS["title"]
        try:
            await flow.hass.async_add_executor_job(resolve_sources, roots, values)
        except (OSError, ValueError):
            errors["base"] = "invalid_folder"
        else:
            return flow.async_create_entry(title="Photo Atlas", data=values)
        current = values
    choices = await flow.hass.async_add_executor_job(folder_choices, roots)
    return flow.async_show_form(
        step_id=step,
        data_schema=form_schema(current, choices),
        errors=errors,
        description_placeholders={"roots": ", ".join(sorted(roots)) or "None"},
    )


class PhotoAtlasConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        return await configure(self, "user", user_input, {})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return PhotoAtlasOptions()


class PhotoAtlasOptions(config_entries.OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        current = {**self.config_entry.data, **self.config_entry.options}
        return await configure(self, "init", user_input, current)
