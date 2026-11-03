# Editing the text on this site

The words on each page live in a plain markdown file in `content/`. Edit the text, run the build, and the page is updated; the look does not change.

| Page | Text file |
|---|---|
| Home | `content/index.md` |
| Research | `content/research.md` |
| CV | `content/cv.md` |
| Links | `content/links.md` |
| Art | `content/art.md` |
| Photos | `content/photos.md` |

**How:** open the file, change the words under a `## key` heading (leave the heading itself alone), save, then run

```
python tools/build_text.py
```

Commit the changed `content/*.md` and the updated `*.html` together. Links are `[words](https://...)`, italic is `*words*`, bold is `**words**`. To add a new piece of text you still need the HTML: wrap it as `<!--t:some-key-->text<!--/t-->` and add `## some-key` to the page's md file.

**Not in `content/` (still edited where they are):**
- The top bar (site and page names): in the `<header class="bar">` of each page, and `assets/bar.js`.
- Page titles, the search description, image alt text and tooltips: in each page's `<head>` or attributes.
- The Photos and Art captions and descriptions: `tools/photos.json` and `tools/alts.json` (see `tools/photos.py`).
- Words drawn by the page's own script (the depth gauge on Research, the bees' names on Links, small labels) stay in the HTML or script.
