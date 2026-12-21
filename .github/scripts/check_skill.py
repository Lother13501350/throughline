"""Checks SKILL.md against the Agent Skills specification, that every file it or a reference links to exists,
and that nothing in the repository names a person's home folder."""

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
problems = []

skill = ROOT / "SKILL.md"
text = skill.read_text(encoding="utf-8")
match = re.match(r"---\n(.*?)\n---\n", text, re.S)
if not match:
    problems.append("SKILL.md: no front matter")
else:
    fields = dict(re.findall(r"^([a-z-]+): (.*)$", match.group(1), re.M))
    name, description = fields.get("name", ""), fields.get("description", "")
    if name != "throughline":
        problems.append(f"SKILL.md: name is {name!r}, expected 'throughline'")
    if not 1 <= len(description) <= 1024:
        problems.append(f"SKILL.md: the description is {len(description)} characters; the limit is 1024")
if len(text.splitlines()) > 500:
    problems.append("SKILL.md: over 500 lines; move detail into references/")

for doc in [skill, *sorted((ROOT / "references").glob("*.md")), ROOT / "README.md", ROOT / "README.zh-Hant.md"]:
    for link in re.findall(r"\]\(([^)#\s]+)(?:#[^)]*)?\)", doc.read_text(encoding="utf-8")):
        if "://" not in link and not (doc.parent / link).exists():
            problems.append(f"{doc.relative_to(ROOT)}: links to {link}, which does not exist")

files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
for f in files:
    path = ROOT / f
    if path.suffix in {".md", ".mjs", ".js", ".py", ".json", ".html", ".swift", ".yml", ".sh"}:
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if re.search(r"/(Users|home)/[a-z][\w.-]+/|C:\\\\Users\\\\", line):
                problems.append(f"{f}:{n}: names a home folder")

print("\n".join(problems) or "skill: ok")
sys.exit(bool(problems))
