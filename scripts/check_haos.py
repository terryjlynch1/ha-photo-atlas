"""Test a freshly booted disposable VM made by haos.yml. Never target a live system."""

import base64
import json
import secrets
import socket
import time
from http.client import HTTPException
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ORIGIN = "http://127.0.0.1:18123"
FLOW = "/api/config/config_entries/flow"


def guest(command):
    """Use only the guest agent socket attached to the runner's temporary VM."""
    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as conn:
        conn.settimeout(60)
        conn.connect("guest.sock")
        stream = conn.makefile("rb")

        def send(method, **args):
            conn.sendall(json.dumps({"execute": method, "arguments": args}).encode() + b"\n")
            reply = json.loads(stream.readline())
            if "error" in reply:
                raise RuntimeError(reply["error"])
            return reply["return"]

        task = send("guest-exec", path="/bin/sh", arg=["-ec", command], **{"capture-output": True})
        for _ in range(180):
            result = send("guest-exec-status", pid=task["pid"])
            if result["exited"]:
                if result.get("exitcode") != 0:
                    raise RuntimeError(base64.b64decode(result.get("err-data", ""))[:400])
                return base64.b64decode(result.get("out-data", "")).decode().strip()
            time.sleep(1)
        raise TimeoutError("Guest command did not complete")


def request(path, body=None, token=None, method=None):
    headers = {}
    if token:
        headers["Authorization"] = "Bearer " + token
    if body is not None:
        if path == "/auth/token":
            headers["Content-Type"] = "application/x-www-form-urlencoded"
            body = urlencode(body).encode()
        else:
            headers["Content-Type"] = "application/json"
            body = json.dumps(body).encode()
    req = Request(ORIGIN + path, data=body, headers=headers, method=method)
    with urlopen(req, timeout=30) as response:
        if path.startswith("/photo_atlas_static/"):
            assert "javascript" in response.headers["Content-Type"] and response.read()
            return
        return json.load(response)


def wait_for_core():
    for attempt in range(110):
        try:
            steps = request("/api/onboarding")
            if isinstance(steps, list) and any(
                s["step"] == "user" and not s["done"] for s in steps
            ):
                return
        except (URLError, OSError, ValueError, HTTPException) as error:
            if attempt % 6 == 0:
                print(type(error).__name__, getattr(error, "code", ""))
        if attempt % 6 == 0:
            print("Waiting for a new Core installation", attempt * 10, "s")
            if attempt:
                try:
                    print(guest("docker ps --format '{{.Names}} {{.Image}} {{.Status}}'"))
                    if attempt % 12 == 0:
                        print(
                            guest(
                                "docker logs --tail 150 hassio_supervisor 2>&1 | "
                                "grep -Ei 'homeassistant image|download|dns|timeout|connection|unhealthy' | "
                                "sed -E 's#https?://[^ ]+#URL#g; s/[a-zA-Z0-9_.=-]{48,}/[redacted]/g' | tail -8"
                            )
                        )
                except (RuntimeError, OSError, ValueError) as error:
                    print(type(error).__name__)
        time.sleep(10)
    raise TimeoutError("Core onboarding unavailable")


def main():
    if not (Path("vm.pid").is_file() and Path("guest.sock").is_socket()):
        raise RuntimeError("Run only in the disposable HAOS workflow")
    wait_for_core()
    print("Core ready, installing package in disposable VM")
    print(guest("cat /etc/os-release | head -3"))
    guest(
        "cd /mnt/data/supervisor; test -d homeassistant; "
        "test ! -e homeassistant/custom_components/photo_atlas; "
        "tar -xf /dev/vdb; "
        "test -s homeassistant/custom_components/photo_atlas/manifest.json; "
        "docker restart homeassistant"
    )
    wait_for_core()
    client = ORIGIN + "/"
    auth = request(
        "/api/onboarding/users",
        dict(
            name="Fixture",
            username="fixture",
            password=secrets.token_hex(24),
            client_id=client,
            language="en",
        ),
    )
    token = request(
        "/auth/token",
        dict(grant_type="authorization_code", code=auth["auth_code"], client_id=client),
    )["access_token"]
    print("Core version", request("/api/config", token=token)["version"])
    form = request(FLOW, {"handler": "photo_atlas"}, token)
    assert form["type"] == "form"
    result = request(FLOW + "/" + form["flow_id"], {"frame_folder": "local/Frame"}, token)
    assert result["type"] == "create_entry", result.get("errors")
    for name in ("panel", "card"):
        request("/photo_atlas_static/" + name + ".js")
    for _ in range(30):
        if guest(
            "find /mnt/data/supervisor/homeassistant/.storage/photo_atlas -name '*.jpg' | head -1"
        ):
            break
        time.sleep(1)
    else:
        raise AssertionError("No indexed thumbnail")
    entry = result["result"]["entry_id"]
    request("/api/config/config_entries/entry/" + entry, token=token, method="DELETE")
    print("HAOS setup, scan, frontend modules and removal passed")


if __name__ == "__main__":
    main()
