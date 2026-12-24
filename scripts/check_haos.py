"""Test a freshly booted disposable VM made by haos.yml. Never target a live system."""

import base64
import json
import secrets
import shlex
import socket
import time
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

ORIGIN = "http://127.0.0.1:8123"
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
                    raise RuntimeError(base64.b64decode(result.get("err-data", ""))[-700:])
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
    """Check onboarding inside the guest without exposing a listener on the runner."""
    probe = (
        "import json, urllib.request; "
        "steps=json.load(urllib.request.urlopen('http://127.0.0.1:8123/api/onboarding', timeout=4)); "
        "assert any(s['step']=='user' and not s['done'] for s in steps); print('ready')"
    )
    for attempt in range(50):
        try:
            if guest("docker exec homeassistant python3 -c " + shlex.quote(probe)) == "ready":
                return
        except (RuntimeError, OSError, ValueError) as error:
            if attempt % 6 == 0:
                print("Waiting for a new Core installation", type(error).__name__)
        time.sleep(8)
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
    script = Path(__file__).read_text()
    print(
        guest("docker exec homeassistant python3 -c " + shlex.quote(script + "\ncheck_install()"))
    )


def check_install():
    """Run in the newly provisioned Core container. Keep test credentials inside it."""
    global ORIGIN
    # New installations can redirect the legacy onboarding port. Resolve the
    # target before POST, which urllib will not replay across a 307.
    with urlopen(ORIGIN + "/api/onboarding", timeout=10) as response:
        target = urlsplit(response.url)
        assert target.hostname == "127.0.0.1" and target.scheme == "http"
        ORIGIN = target.scheme + "://" + target.netloc
    print("Onboarding port", target.port or 80)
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
        if any(Path("/config/.storage/photo_atlas").rglob("*.jpg")):
            break
        time.sleep(1)
    else:
        raise AssertionError("No indexed thumbnail")
    entry = result["result"]["entry_id"]
    request("/api/config/config_entries/entry/" + entry, token=token, method="DELETE")
    print("HAOS setup, scan, frontend modules and removal passed")


if __name__ == "__main__" and "__file__" in globals():
    main()
