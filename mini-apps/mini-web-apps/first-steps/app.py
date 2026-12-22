#!/usr/bin/env python3
# A sample Mini App that a plugin ships. The steps are in steps.json; the ticks stay in the browser.
import os
import sys

# The host may start the entry through /proc/.../fd from another directory.
HERE = os.path.dirname(os.path.realpath(__file__, strict=True))
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/steps.json": ("steps.json", "application/json; charset=utf-8"),
}


def reply(status, content_type, body):
    sys.stdout.buffer.write(f"Status: {status}\nContent-Type: {content_type}\n\n".encode() + body)


def main():
    if os.environ.get("REQUEST_METHOD", "GET") != "GET":
        return reply("405 Method Not Allowed", "text/plain; charset=utf-8", b"GET only")
    found = FILES.get(os.environ.get("PATH_INFO") or "/")
    if found is None:
        return reply("404 Not Found", "text/plain; charset=utf-8", b"not found")
    with open(os.path.join(HERE, found[0]), "rb") as f:
        reply("200 OK", found[1], f.read())


main()
