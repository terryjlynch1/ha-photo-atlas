"""One household library, editable from Devices & services."""

from pathlib import Path

import probatio as schema
from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import DEFAULTS, DOMAIN
from .media import resolve_sources


def form_schema(values, choices):
    fields = {
        schema.Required(
            "frame_folder", default=values.get("frame_folder", "")
        ): selector.SelectSelector({"options": choices, "custom_value": True, "mode": "dropdown"}),
        schema.Optional(
            "library_folders", default=values.get("library_folders", "")
        ): selector.TextSelector({"multiline": True}),
    }
    for name, default in DEFAULTS.items():
        if isinstance(default, bool):
            field = selector.BooleanSelector()
        elif isinstance(default, int):
            field = selector.NumberSelector(
                {"min": 1, "max": 365 if name == "trip_days" else 86400, "mode": "box", "step": 1}
            )
        else:
            field = selector.TextSelector()
        fields[schema.Required(name, default=values.get(name, default))] = field
    return schema.Schema(fields)


def folder_choices(roots):
    choices = []
    for alias, root in roots.items():
        try:
            choices.extend(
                f"{alias}/{item.name}"
                for item in Path(root).iterdir()
                if not item.name.startswith(".") and not item.is_symlink() and item.is_dir()
            )
        except OSError:
            continue
    return sorted(choices)


async def configure(flow, step, data, current):
    errors = {}
    roots = flow.hass.config.media_dirs
    if data is not None:
        values = {"library_folders": "", **data}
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
