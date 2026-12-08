#!/usr/bin/env python3
"""Package a pinned upstream archive without changing the plugin's source files.

Usage: python3 scripts/package-claude-wrapped.py /path/to/upstream.zip
Upstream: https://codeload.github.com/Eugenius-Studio/claude-year-wrapped/zip/21c8dffb5d3d7d6deaf0f63aea22a1669e55a5b4
"""
import hashlib
import json
from pathlib import Path, PurePosixPath
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

COMMIT = "21c8dffb5d3d7d6deaf0f63aea22a1669e55a5b4"
PAGE = Path(__file__).resolve().parents[1] / "experiments" / "claude-year-wrapped"
START_HERE = """CLAUDE YEAR WRAPPED — START HERE
================================

The illustrated walkthrough is at:
https://cupsofcode.com/experiments/claude-year-wrapped/

1. Extract this ZIP. Keep the year-wrapped folder somewhere easy to find.
2. Open Claude Desktop, select Code, and start a LOCAL session in the
   year-wrapped folder (the folder containing this file and INSTALL.txt).
   You need access to Claude Code. Regular Chat cannot run this plugin.
3. Paste each line below into Claude's message box separately, pressing
   Enter after each. These are Claude commands, not terminal commands:

   /plugin marketplace add ./
   /plugin install year-wrapped@year-wrapped

4. Restart the Code session.
5. If your history is from regular chats on the web, desktop or phone:
   open claude.ai, then Settings > Privacy > Export data. Use the download
   link emailed to you. Keep that export zipped, save it on your computer,
   and tell Claude the file path. Claude Code users can skip this export,
   or include it to add their regular chats.
6. Paste this into Claude:

   Make my Claude wrapped for 2026. First check that Python 3.9+, Pillow,
   and ffmpeg are available, and help me set up anything missing. Ask me
   where my chat export is if you need it. Show me the slide text before
   rendering.

7. Answer Claude's questions about your handle, theme and private details.
   Review the slide text, then ask it to render. Ask to open the output folder.

The plugin is free. Your usual Claude plan or usage charges still apply.
Python 3.9+ and Pillow are needed for slides; ffmpeg is needed for videos.
The included scripts collect and render locally. Claude Code is an online
AI service, so content you give Claude is handled under your account settings.

Already use the terminal? See INSTALL.txt, or use these in Claude Code:
   /plugin marketplace add Eugenius-Studio/claude-year-wrapped
   /plugin install year-wrapped@year-wrapped
Then restart Claude Code and say: make my Claude wrapped for 2026

The source project, license and original install instructions are included.
This download omits the example media to keep the file small. The plugin
files are unchanged from the upstream project at commit:
""" + COMMIT + "\n"


def write_entry(archive, name, content):
    info = ZipInfo(name, date_time=(2026, 12, 7, 0, 0, 0))
    info.compress_type = ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    archive.writestr(info, content)


def main(source):
    downloads = PAGE / "downloads"
    assets = PAGE / "assets"
    downloads.mkdir(parents=True, exist_ok=True)
    assets.mkdir(parents=True, exist_ok=True)
    target = downloads / "claude-year-wrapped-1.0.0.zip"
    with ZipFile(source) as upstream:
        root = "claude-year-wrapped-" + COMMIT + "/"
        assert root in upstream.namelist(), "Expected the documented pinned upstream commit"
        assert upstream.testzip() is None, "Corrupt upstream archive"
        with ZipFile(target, "w") as output:
            for name in sorted(upstream.namelist()):
                if not name.startswith(root) or name.endswith("/"):
                    continue
                relative = name[len(root):]
                assert ".." not in PurePosixPath(relative).parts
                if relative.startswith(("plugins/", ".claude-plugin/")) or relative in ("README.md", "LICENSE", "INSTALL.txt"):
                    write_entry(output, "year-wrapped/" + relative, upstream.read(name))
            write_entry(output, "year-wrapped/START-HERE.txt", START_HERE.encode())
        for name in ("slide-01.jpg", "slide-02.jpg"):
            (assets / name).write_bytes(upstream.read(root + "docs/example/" + name))
        with ZipFile(target) as output:
            assert output.testzip() is None
            marketplace = json.loads(output.read("year-wrapped/.claude-plugin/marketplace.json"))
            plugin_path = "year-wrapped/" + marketplace["plugins"][0]["source"].removeprefix("./")
            assert plugin_path + "/.claude-plugin/plugin.json" in output.namelist()
            for name in output.namelist():
                relative = name.removeprefix("year-wrapped/")
                if relative != "START-HERE.txt":
                    assert output.read(name) == upstream.read(root + relative), name
            print(f"Verified {len(output.namelist())} packaged files; plugin files match upstream.")
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    (downloads / "SHA256SUMS.txt").write_text(f"{digest}  {target.name}\n")
    print(f"Created {target.name}: {target.stat().st_size:,} bytes\nSHA-256: {digest}")


if __name__ == "__main__":
    main(sys.argv[1])
