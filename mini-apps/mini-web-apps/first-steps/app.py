#!/usr/bin/env python3
# A sample Mini App that a plugin ships. The steps are in steps.json. The ticks are saved here, not in the browser:
# each opening of a Mini App has a new address, so browser storage starts empty.
import fcntl
import json
import os
import sys

# The host may start the entry through /proc/.../fd from another directory.
HERE = os.path.dirname(os.path.realpath(__file__, strict=True))
DONE = os.path.join(os.environ.get("STATE_DIR") or HERE, "first-steps-done.json")


def reply(status, content_type, body):
    sys.stdout.buffer.write(f"Status: {status}\nContent-Type: {content_type}; charset=utf-8\n\n".encode() + body)


def read(name):
    with open(os.path.join(HERE, name), "rb") as f:
        return f.read()


def load_done():
    try:
        with open(DONE, encoding="utf-8") as f:
            done = json.load(f)
    except (OSError, ValueError):
        return []
    return [i for i in done if isinstance(i, str)] if isinstance(done, list) else []


def script_json(value):
    # JSON inside <script>: "</" would end the script element.
    return json.dumps(value).replace("</", "<\\/").encode()


def page():
    token = os.environ.get("SANDBOX_APP_CSRF_TOKEN", "")
    return read("index.html").replace(b"__SAVED__", script_json({"csrf": token, "done": load_done()}))


def tick():
    # The host already checked the CSRF token.
    data = json.loads(sys.stdin.buffer.read(int(os.environ.get("CONTENT_LENGTH") or 0)))
    if not (isinstance(data, dict) and isinstance(data.get("id"), str) and isinstance(data.get("done"), bool)):
        raise ValueError("id and done are needed")
    with open(DONE + ".lock", "w") as lock:  # two tabs may tick at once
        fcntl.flock(lock, fcntl.LOCK_EX)
        done = [i for i in load_done() if i != data["id"]] + ([data["id"]] if data["done"] else [])
        with open(DONE + ".tmp", "w", encoding="utf-8") as f:
            json.dump(done, f)
        os.replace(DONE + ".tmp", DONE)


def main():
    route = (os.environ.get("REQUEST_METHOD", "GET"), os.environ.get("PATH_INFO") or "/")
    if route == ("GET", "/"):
        reply("200 OK", "text/html", page())
    elif route == ("GET", "/steps.json"):
        reply("200 OK", "application/json", read("steps.json"))
    elif route == ("POST", "/done"):
        try:
            tick()
        except ValueError as error:
            return reply("400 Bad Request", "text/plain", str(error).encode())
        reply("200 OK", "application/json", b"{}")
    else:
        reply("404 Not Found", "text/plain", b"not found")


main()
