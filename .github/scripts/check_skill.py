"""Checks SKILL.md against the Agent Skills specification, that every file and heading its pages link to exists,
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

def anchors(doc):
    """The names GitHub gives a page's headings: lower case, punctuation dropped, spaces as hyphens."""
    heads = re.findall(r"^#{1,6} (.+)$", re.sub(r"```.*?```", "", doc.read_text(encoding="utf-8"), flags=re.S), re.M)
    return {re.sub(r"[^\w\- ]", "", h.strip().lower()).replace(" ", "-") for h in heads}


pages = [skill, *(p for d in ("references", "docs") for p in sorted((ROOT / d).glob("*.md"))), ROOT / "README.md", ROOT / "README.zh-Hant.md"]
for doc in pages:
    page = doc.read_text(encoding="utf-8")
    for link, anchor in re.findall(r"""(?:\]\(|(?:src|srcset|href)=")([^)"#\s]*)(?:#([^)"\s]*))?[)"]""", page):
        if anchor and "://" not in link:
            target = doc.parent / link if link else doc
            if target.suffix == ".md" and target.exists() and anchor not in anchors(target):
                problems.append(f"{doc.relative_to(ROOT)}: links to #{anchor} in {target.name}, which has no such heading")
        if "://" not in link and not (doc.parent / link).exists():
            problems.append(f"{doc.relative_to(ROOT)}: links to {link}, which does not exist")

plugin = (ROOT / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8")
for anchor in re.findall(r'throughline#([^"]+)"', plugin):
    if anchor not in anchors(ROOT / "README.md"):
        problems.append(f"plugin.json: links to #{anchor} in README.md, which has no such heading")

files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
for f in files:
    path = ROOT / f
    if path.suffix in {".md", ".mjs", ".js", ".py", ".json", ".html", ".swift", ".yml", ".sh"}:
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if re.search(r"/(Users|home)/[a-z][\w.-]+/|C:\\\\Users\\\\", line):
                problems.append(f"{f}:{n}: names a home folder")

print("\n".join(problems) or "skill: ok")
sys.exit(bool(problems))
