#!/usr/bin/env python3
"""Put the site's text from content/*.md into the pages.

Every editable piece of text in a page sits between <!--t:key--> and <!--/t--> markers; its words live in
content/<page>.md under a "## key" heading. Edit the .md, run `python tools/build_text.py`, and the pages are updated.
content/index.md -> index.html, content/research.md -> research/index.html, content/x/y.md -> x/y/index.html.
Python 3, standard library only. Run from anywhere."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARK = re.compile(r'<!--t:([a-z0-9-]+)-->(.*?)<!--/t-->', re.S)
HEAD = re.compile(r'^## ([a-z0-9-]+)[ \t]*$', re.M)
NOTE = re.compile(r'^<!--.*?-->[ \t]*\n', re.S)      # the grey hint line under each heading


def read_content(path):
    parts = HEAD.split(path.read_text(encoding='utf-8'))      # [preamble, key, body, key, body, ...]
    out = {}
    for i in range(1, len(parts), 2):
        body = parts[i + 1].strip()
        out[parts[i]] = NOTE.sub('', body, count=1).strip()
    return out


def render(md):
    """Inline markdown to HTML: [text](url), **strong**, *emphasis*; HTML tags and &entities pass through."""
    s = re.sub(r'&(?!#?\w+;)', '&amp;', md)
    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: '<a href="%s">%s</a>' % (m.group(2), m.group(1)), s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', s)
    return s


def page_for(md_path):
    rel = md_path.relative_to(ROOT / 'content').with_suffix('')
    return ROOT / 'index.html' if str(rel) == 'index' else ROOT / rel / 'index.html'


def main():
    changed = 0
    for md in sorted((ROOT / 'content').rglob('*.md')):
        if md.name.lower() == 'readme.md':
            continue
        html_path = page_for(md)
        if not html_path.exists():
            print('no page for', md.relative_to(ROOT))
            continue
        vals = read_content(md)
        old = html_path.read_text(encoding='utf-8')
        used = set()

        def sub(m):
            k = m.group(1)
            used.add(k)
            if k not in vals:
                print('  %s: no text for "%s", left as it is' % (md.name, k))
                return m.group(0)
            return '<!--t:%s-->%s<!--/t-->' % (k, render(vals[k]))

        new = MARK.sub(sub, old)
        for k in vals:
            if k not in used:
                print('  %s: "%s" is not in the page' % (md.name, k))
        if new != old:
            html_path.write_text(new, encoding='utf-8', newline='')
            changed += 1
            print('updated', html_path.relative_to(ROOT))
    print('done,', changed, 'page(s) changed')


if __name__ == '__main__':
    main()
