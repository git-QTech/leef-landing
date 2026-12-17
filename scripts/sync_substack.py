#!/usr/bin/env python3
"""
Syncs posts from the Made By QTech Substack RSS feed into native static HTML pages
under /blog/ for leefbrowser.site (GitHub Pages).

Zero third-party dependencies (uses Python 3 standard library only).
Usage:
    python3 scripts/sync_substack.py
"""

from __future__ import annotations

import argparse
import email.utils
import html
import json
import math
import re
import shutil
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

SITE_URL = "https://leefbrowser.site"
SUBSTACK_URL = "https://madebyqtech.substack.com"
DEFAULT_FEED_URL = f"{SUBSTACK_URL}/feed"
DEFAULT_REQUIRED_TAG = "leef"
STYLE_VERSION = "1.3.3"
SCRIPT_VERSION = "1.2.3"

REPO_ROOT = Path(__file__).resolve().parent.parent
BLOG_DIR = REPO_ROOT / "blog"
POSTS_JSON_PATH = BLOG_DIR / "posts.json"
SITEMAP_PATH = REPO_ROOT / "sitemap.xml"

NS = {
    "content": "http://purl.org/rss/1.0/modules/content/",
    "dc": "http://purl.org/dc/elements/1.1/",
    "atom": "http://www.w3.org/2005/Atom",
}


class PlainTextExtractor(HTMLParser):
    """Extracts readable plain text from HTML for word count and excerpts."""

    BLOCK_TAGS = {"p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "blockquote", "br", "div", "figcaption"}

    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_dict = dict(attrs)
        cls = attr_dict.get("class") or ""
        if tag in {"script", "style", "svg", "button"} or "footnote" in cls or "image-caption" in cls:
            self._skip_depth += 1
            return
        if self._skip_depth == 0 and tag in self.BLOCK_TAGS:
            self.parts.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "svg", "button"} and self._skip_depth > 0:
            self._skip_depth -= 1
            return
        if self._skip_depth == 0 and tag in self.BLOCK_TAGS:
            self.parts.append(" ")

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0:
            self.parts.append(data)

    def get_text(self) -> str:
        return re.sub(r"\s+", " ", "".join(self.parts)).strip()


def html_to_text(raw_html: str) -> str:
    parser = PlainTextExtractor()
    parser.feed(raw_html)
    return parser.get_text()


def strip_balanced_div_by_class(markup: str, target_class: str) -> str:
    """Removes <div class="...target_class...">...</div> handling nested divs accurately."""
    pattern = re.compile(
        rf'<div\b[^>]*\bclass="[^"]*\b{re.escape(target_class)}\b[^"]*"[^>]*>',
        re.IGNORECASE,
    )
    div_token = re.compile(r"</?div\b[^>]*>", re.IGNORECASE)

    while True:
        match = pattern.search(markup)
        if not match:
            break
        start = match.start()
        depth = 1
        pos = match.end()
        end = len(markup)
        for tok in div_token.finditer(markup, pos):
            text = tok.group(0).lower()
            if text.startswith("</div"):
                depth -= 1
                if depth == 0:
                    end = tok.end()
                    break
            elif not text.endswith("/>"):
                depth += 1
        markup = markup[:start] + markup[end:]
    return markup


def extract_s3_filename(image_url: str | None) -> str | None:
    if not image_url:
        return None
    unquoted = urllib.parse.unquote(image_url)
    m = re.search(r"/([0-9a-f-]{20,}_[0-9]+x[0-9]+\.[a-zA-Z0-9]+)", unquoted)
    if m:
        return m.group(1)
    return unquoted.rsplit("/", 1)[-1]


def clean_substack_html(raw_html: str) -> str:
    """Cleans Substack RSS HTML into clean semantic HTML styled for Leef."""
    cleaned = raw_html

    # 1. Remove Substack hover/restack/expand button overlays & embedded subscribe forms
    for cls in ("image-link-expand", "subscription-widget-wrap", "subscribe-widget", "button-wrapper"):
        cleaned = strip_balanced_div_by_class(cleaned, cls)

    # 2. Strip any stray <script> tags or inline event handlers
    cleaned = re.sub(r"<script\b[^>]*>.*?</script>", "", cleaned, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"\s+on[a-z]+\s*=\s*\"[^\"]*\"", "", cleaned, flags=re.IGNORECASE)

    # 3. Convert Substack native video placeholders into working HTML5 <video> elements
    def replace_video(match: re.Match[str]) -> str:
        tag_html = match.group(0)
        attrs_match = re.search(r'data-attrs="([^"]+)"', tag_html)
        if not attrs_match:
            return ""
        try:
            attrs_data = json.loads(html.unescape(attrs_match.group(1)))
            media_id = attrs_data.get("mediaUploadId")
        except (ValueError, TypeError):
            media_id = None
        if not media_id or not re.fullmatch(r"[0-9a-fA-F-]+", str(media_id)):
            return ""
        video_src = f"{SUBSTACK_URL}/api/v1/video/upload/{media_id}/src?type=mp4"
        return (
            '<div class="blog-video-wrap">'
            f'<video controls playsinline preload="metadata" src="{html.escape(video_src, quote=True)}">'
            f'Your browser does not support embedded video. <a href="{html.escape(video_src, quote=True)}">Download video</a>.'
            "</video></div>"
        )

    cleaned = re.sub(
        r'<div\b[^>]*\bdata-component-name="VideoPlaceholder"[^>]*>\s*</div>',
        replace_video,
        cleaned,
        flags=re.IGNORECASE,
    )

    # 4. Strip bloated Substack data-attrs / data-component-name attributes
    cleaned = re.sub(r'\s+data-attrs="[^"]*"', "", cleaned)
    cleaned = re.sub(r'\s+data-component-name="[^"]*"', "", cleaned)
    cleaned = re.sub(r'\s+contenteditable="[^"]*"', "", cleaned)

    # 5. Mark image links so prose link underlines don't apply, and add rel="noopener noreferrer"
    cleaned = re.sub(
        r'(<a\b[^>]*\bclass=")(image-link\b[^"]*)(")',
        r"\1blog-image-link \2\3",
        cleaned,
    )

    def harden_blank_links(match: re.Match[str]) -> str:
        tag = match.group(0)
        if 'target="_blank"' in tag and "rel=" not in tag:
            return tag[:-1] + ' rel="noopener noreferrer">'
        return tag

    cleaned = re.sub(r"<a\b[^>]*>", harden_blank_links, cleaned)

    # 6. Rewrite internal Substack post links to local /blog/<slug>/ links
    cleaned = re.sub(
        r'href="https?://madebyqtech\.substack\.com/p/([a-zA-Z0-9-]+)(?:[/?#][^"]*)?"',
        lambda m: f'href="../{m.group(1).lower()}/"',
        cleaned,
    )

    # 7. Remove empty spacer paragraphs and empty trailing divs left inside image wrappers
    cleaned = re.sub(r"<div>\s*</div>", "", cleaned)
    cleaned = re.sub(r"<p>(?:\s|&nbsp;|<br\s*/?>)*</p>", "", cleaned, flags=re.IGNORECASE)

    return cleaned.strip()


def extract_first_image(markup: str) -> str | None:
    m = re.search(r'<img\b[^>]*\bsrc="([^"]+)"', markup, re.IGNORECASE)
    return html.unescape(m.group(1)) if m else None


def slug_from_link(link: str, title: str) -> str:
    parsed = urllib.parse.urlparse(link)
    parts = [p for p in parsed.path.split("/") if p]
    candidate = parts[-1].lower() if parts else ""
    candidate = re.sub(r"[^a-z0-9-]+", "-", candidate).strip("-")
    if not candidate:
        candidate = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "post"
    return candidate


def fetch_feed_xml(feed_url: str, feed_file: Path | None = None) -> bytes:
    if feed_file:
        return feed_file.read_bytes()
    req = urllib.request.Request(
        feed_url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; LeefBlogSync/1.0; +https://leefbrowser.site)",
            "Accept": "application/rss+xml, application/xml, text/xml, */*",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read()


def extract_feed_slugs(xml_bytes: bytes) -> list[str]:
    root = ET.fromstring(xml_bytes)
    channel = root.find("channel")
    if channel is None:
        return []
    slugs: list[str] = []
    for item in channel.findall("item"):
        title = (item.findtext("title") or "Untitled").strip()
        link = (item.findtext("link") or "").strip()
        slug = slug_from_link(link, title)
        if slug and slug not in slugs:
            slugs.append(slug)
    return slugs


def fetch_post_tags_by_slug(slugs: list[str], substack_url: str = SUBSTACK_URL) -> dict[str, set[str]]:
    """
    Substack's RSS /feed does not include post tags (<category>), and /api/v1/archive
    can serve stale edge-cached tags. Query /api/v1/posts/<slug> directly per post
    for fresh, up-to-date postTags.
    """
    tags_by_slug: dict[str, set[str]] = {}
    base = substack_url.rstrip("/")
    for slug in slugs:
        url = f"{base}/api/v1/posts/{urllib.parse.quote(slug, safe='')}"
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "LeefBlogSync/1.0 (+https://leefbrowser.site)",
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception:
            continue

        tag_set: set[str] = set()
        for t in (data.get("postTags") or []) if isinstance(data, dict) else []:
            if isinstance(t, dict):
                for key in ("slug", "name"):
                    val = (t.get(key) or "").strip().lower()
                    if val:
                        tag_set.add(val)
        tags_by_slug[slug] = tag_set

    return tags_by_slug


def parse_feed(
    xml_bytes: bytes,
    required_tag: str | None = None,
    tags_by_slug: dict[str, set[str]] | None = None,
) -> tuple[list[dict], int | None]:
    root = ET.fromstring(xml_bytes)
    channel = root.find("channel")
    if channel is None:
        return [], None

    channel_img_url = channel.findtext("./image/url")
    channel_logo_file = extract_s3_filename(channel_img_url)

    posts: list[dict] = []
    raw_timestamps: list[int] = []
    required_norm = required_tag.strip().lower() if required_tag else None

    for item in channel.findall("item"):
        title = html.unescape((item.findtext("title") or "Untitled").strip())
        subtitle = html.unescape((item.findtext("description") or "").strip())
        link = (item.findtext("link") or "").strip()
        pub_raw = (item.findtext("pubDate") or "").strip()
        author = (item.findtext("dc:creator", namespaces=NS) or "QTech").strip()
        if author.lower() == "qtech":
            author = "QTech"

        # Parse publication date before tag filtering so raw_timestamps tracks the RSS window
        try:
            dt = email.utils.parsedate_to_datetime(pub_raw)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            dt_utc = dt.astimezone(timezone.utc)
        except Exception:
            dt_utc = datetime(2026, 1, 1, tzinfo=timezone.utc)

        date_iso = dt_utc.strftime("%Y-%m-%d")
        date_rfc2822 = email.utils.format_datetime(dt_utc)
        date_display = f"{dt_utc.strftime('%B')} {dt_utc.day}, {dt_utc.year}"
        pub_ts = int(dt_utc.timestamp())
        raw_timestamps.append(pub_ts)

        slug = slug_from_link(link, title)
        rss_tags = {
            c.text.strip().lower()
            for c in item.findall("category")
            if c.text and c.text.strip()
        }
        api_tags = tags_by_slug.get(slug, set()) if tags_by_slug else set()
        post_tags = rss_tags | api_tags

        if required_norm and required_norm not in post_tags:
            continue

        raw_body = item.findtext("content:encoded", namespaces=NS) or ""
        body_html = clean_substack_html(raw_body)
        plain_text = html_to_text(body_html)
        word_count = max(1, len(plain_text.split()))
        read_minutes = max(1, math.ceil(word_count / 200))

        # Determine best cover image (ignore generic Substack channel avatar fallback)
        enclosure = item.find("enclosure")
        enc_url = enclosure.attrib.get("url") if enclosure is not None else None
        enc_file = extract_s3_filename(enc_url)
        first_inline_img = extract_first_image(body_html)

        cover_image: str | None = None
        if enc_url and enc_file != channel_logo_file:
            cover_image = enc_url
        elif first_inline_img and extract_s3_filename(first_inline_img) != channel_logo_file:
            cover_image = first_inline_img

        # Build crisp excerpt for cards and meta descriptions
        first_sentence = plain_text[:200].rsplit(" ", 1)[0].rstrip(".,;:") + "…" if len(plain_text) > 200 else plain_text
        if subtitle and subtitle.lower() not in plain_text[:80].lower():
            excerpt = f"{subtitle} — {first_sentence}" if len(subtitle) < 55 else subtitle
        else:
            excerpt = first_sentence
        if len(excerpt) > 210:
            excerpt = excerpt[:207].rsplit(" ", 1)[0].rstrip(".,;:") + "…"

        meta_description = subtitle if len(subtitle) >= 40 else excerpt

        posts.append(
            {
                "slug": slug,
                "title": title,
                "subtitle": subtitle,
                "excerpt": excerpt,
                "meta_description": meta_description,
                "substack_url": link,
                "author": author,
                "tags": sorted(post_tags),
                "pub_ts": pub_ts,
                "date_iso": date_iso,
                "date_rfc2822": date_rfc2822,
                "date_display": date_display,
                "read_minutes": read_minutes,
                "cover_image": cover_image,
                "body_html": body_html,
            }
        )

    posts.sort(key=lambda p: p["pub_ts"], reverse=True)
    oldest_raw_ts = min(raw_timestamps) if raw_timestamps else None
    return posts, oldest_raw_ts


def merge_with_archive(
    feed_posts: list[dict],
    existing_posts: list[dict],
    oldest_feed_ts: int | None,
    required_tag: str | None = None,
) -> list[dict]:
    """
    Keeps current RSS feed window authoritative (so recent edits/renames/deletions/tag changes sync)
    while retaining archived posts older than the oldest item in the RSS feed.
    """
    if oldest_feed_ts is None:
        return existing_posts

    required_norm = required_tag.strip().lower() if required_tag else None
    feed_slugs = {p["slug"] for p in feed_posts}

    merged = list(feed_posts)
    for old in existing_posts:
        if old.get("slug") not in feed_slugs and old.get("pub_ts", 0) < oldest_feed_ts:
            old_tags = {t.lower() for t in old.get("tags", [])}
            if not required_norm or required_norm in old_tags:
                merged.append(old)

    merged.sort(key=lambda p: p["pub_ts"], reverse=True)
    return merged


def render_navbar(prefix: str) -> str:
    return f"""  <a href="#main-content" class="skip-link">Skip to main content</a>
  <nav class="navbar">
    <a href="{prefix}" class="brand">
      <img src="{prefix}logo.svg" alt="Leef Logo" width="32" height="32">
      Leef
    </a>
    <div class="nav-links">
      <a href="{prefix}">Home</a>
      <a href="{prefix}docs">Docs</a>
      <a href="{prefix}blog/" class="active" style="color: var(--primary-color);">Blog</a>
      <a href="{prefix}downloads" class="btn btn-primary" id="nav-download">Download</a>
    </div>
  </nav>"""


def render_footer(prefix: str) -> str:
    return f"""  <footer class="main-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand-col">
          <div class="brand-footer">
            <img src="{prefix}logo.svg" alt="Leef Logo" width="24" height="24">
            Leef
          </div>
          <p class="footer-tagline">Fast, clean, open-source browsing.<br>No AI. No slop. Built by QTech.</p>
        </div>

        <div class="footer-links-col">
          <div class="footer-heading">Project</div>
          <ul class="footer-list">
            <li><a href="https://github.com/git-QTech/leef">GitHub</a></li>
            <li><a href="{prefix}downloads">Downloads</a></li>
            <li><a href="{prefix}docs">Documentation</a></li>
            <li><a href="{prefix}troubleshooter">Troubleshooter</a></li>
          </ul>
        </div>

        <div class="footer-links-col">
          <div class="footer-heading">Community</div>
          <ul class="footer-list">
            <li><a href="https://bsky.app/profile/leefbrowser.bsky.social">Leef on Bluesky</a></li>
            <li><a href="https://bsky.app/profile/qtech.bsky.social">QTech on Bluesky</a></li>
            <li><a href="{prefix}blog/">Blog</a></li>
            <li><a href="{prefix}docs#bug-reporting">Report a Bug</a></li>
            <li><a href="https://github.com/git-QTech/leef/issues">Contribute</a></li>
          </ul>
        </div>

        <div class="footer-links-col">
          <div class="footer-heading">Legal</div>
          <ul class="footer-list">
            <li><a href="{prefix}privacy">Privacy Policy</a></li>
            <li><a href="{prefix}security">Security Policy</a></li>
            <li><a href="{prefix}codebase-policy">Codebase &amp; Fork Policy</a></li>
            <li><a href="{prefix}licensing">Licensing</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-bottom-left">
          &copy; 2026 QTech &bull; Proudly Made in Canada 🇨🇦 &bull; Leef Browser is CC0 public domain
        </div>
        <div class="footer-bottom-right">
          <span class="license-pill">CC0 1.0 — Leef Browser</span>
          <span class="license-pill" style="margin-left: 0.5rem;">&copy; All Rights Reserved — This Site</span>
        </div>
      </div>
    </div>
  </footer>"""


ARROW_RIGHT_SVG = (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" '
    'stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line>'
    '<polyline points="12 5 19 12 12 19"></polyline></svg>'
)


def render_blog_index(posts: list[dict]) -> str:
    prefix = "../"
    desc = (
        "Release notes, engineering updates, and behind-the-scenes posts from QTech "
        "on building Leef — a fast, private, AI-free Chromium browser."
    )

    if posts:
        latest = posts[0]
        rest = posts[1:]
        has_thumb = bool(latest.get("cover_image"))
        thumb_cls = "" if has_thumb else " no-thumb"
        thumb_html = (
            f'<div class="blog-featured-media">'
            f'<img src="{html.escape(latest["cover_image"], quote=True)}" '
            f'alt="{html.escape(latest["title"], quote=True)}" loading="eager">'
            f"</div>"
            if has_thumb
            else ""
        )
        featured_html = f"""
      <a href="./{html.escape(latest['slug'], quote=True)}/" class="blog-featured-card{thumb_cls}">
        {thumb_html}
        <div class="blog-featured-body">
          <span class="blog-card-badge">Latest Release &amp; Update</span>
          <div class="blog-meta-row">
            <time datetime="{latest['date_iso']}">{html.escape(latest['date_display'])}</time>
            <span class="blog-meta-dot">&bull;</span>
            <span>{latest['read_minutes']} min read</span>
          </div>
          <h2>{html.escape(latest['title'])}</h2>
          <p class="blog-featured-excerpt">{html.escape(latest['excerpt'])}</p>
          <span class="blog-read-more">Read Post {ARROW_RIGHT_SVG}</span>
        </div>
      </a>"""

        cards_html_parts = []
        for post in rest:
            c_img = post.get("cover_image")
            media_block = (
                f'<div class="blog-card-media">'
                f'<img src="{html.escape(c_img, quote=True)}" '
                f'alt="{html.escape(post["title"], quote=True)}" loading="lazy">'
                f"</div>"
                if c_img
                else ""
            )
            cards_html_parts.append(
                f"""        <a href="./{html.escape(post['slug'], quote=True)}/" class="blog-card">
          {media_block}
          <div class="blog-card-body">
            <div class="blog-meta-row">
              <time datetime="{post['date_iso']}">{html.escape(post['date_display'])}</time>
              <span class="blog-meta-dot">&bull;</span>
              <span>{post['read_minutes']} min read</span>
            </div>
            <h3>{html.escape(post['title'])}</h3>
            <p class="blog-card-excerpt">{html.escape(post['excerpt'])}</p>
            <span class="blog-read-more">Read Post {ARROW_RIGHT_SVG}</span>
          </div>
        </a>"""
            )

        grid_html = (
            f'\n      <div class="blog-grid">\n' + "\n".join(cards_html_parts) + "\n      </div>"
            if cards_html_parts
            else ""
        )
        content_html = featured_html + grid_html
    else:
        content_html = '<div class="docs-card"><p>No posts published yet. Check back soon!</p></div>'

    return f"""<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blog — Leef Browser</title>
  <meta name="description" content="{html.escape(desc, quote=True)}">
  <link rel="stylesheet" href="{prefix}style.css?v={STYLE_VERSION}">
  <link rel="icon" type="image/svg+xml" href="{prefix}logo.svg">
  <link rel="canonical" href="{SITE_URL}/blog/">
  <link rel="alternate" type="application/rss+xml" title="Leef Browser Blog RSS" href="{SITE_URL}/blog/feed.xml">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="{SITE_URL}/blog/">
  <meta property="og:title" content="Blog — Leef Browser">
  <meta property="og:description" content="{html.escape(desc, quote=True)}">
  <meta property="og:image" content="{SITE_URL}/logo.svg">
  <meta property="og:site_name" content="Leef Browser">

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="Blog — Leef Browser">
  <meta name="twitter:description" content="{html.escape(desc, quote=True)}">
  <meta name="twitter:image" content="{SITE_URL}/logo.svg">
</head>

<body class="docs-page">
{render_navbar(prefix)}

  <header class="blog-hero">
    <div class="container">
      <div class="pill-beta">Made By QTech</div>
      <h1>Leef Blog</h1>
      <p>Release notes, development updates, and behind-the-scenes stories about building a fast, AI-free, open-source browser.</p>
      <div class="blog-hero-actions">
        <a href="{SUBSTACK_URL}" target="_blank" rel="noopener noreferrer" class="blog-action-pill">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
            <polyline points="22,6 12,13 2,6"></polyline>
          </svg>
          Subscribe via Email (Substack)
        </a>
        <a href="./feed.xml" class="blog-action-pill">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 11a9 9 0 0 1 9 9"></path>
            <path d="M4 4a16 16 0 0 1 16 16"></path>
            <circle cx="5" cy="19" r="1"></circle>
          </svg>
          RSS Feed
        </a>
      </div>
    </div>
  </header>

  <main id="main-content" class="container blog-main">
{content_html}
  </main>

{render_footer(prefix)}

  <script src="{prefix}script.js?v={SCRIPT_VERSION}"></script>
</body>

</html>
"""


def render_post_page(post: dict, newer_post: dict | None, older_post: dict | None) -> str:
    prefix = "../../"
    slug = post["slug"]
    title = post["title"]
    subtitle = post["subtitle"]
    canonical = f"{SITE_URL}/blog/{slug}/"
    og_image = post["cover_image"] or f"{SITE_URL}/logo.svg"
    twitter_card = "summary_large_image" if post["cover_image"] else "summary"
    meta_desc = post["meta_description"]

    ld_json = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": title,
            "description": meta_desc,
            "datePublished": post["date_iso"],
            "author": {"@type": "Organization", "name": post["author"]},
            "publisher": {
                "@type": "Organization",
                "name": "QTech",
                "logo": {"@type": "ImageObject", "url": f"{SITE_URL}/logo.svg"},
            },
            "image": og_image,
            "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
        },
        ensure_ascii=False,
    )

    subtitle_html = (
        f'\n        <p class="blog-post-subtitle">{html.escape(subtitle)}</p>'
        if subtitle and subtitle.lower() != title.lower()
        else ""
    )

    substack_ext_html = (
        f'<span class="blog-meta-dot">&bull;</span>'
        f'<a href="{html.escape(post["substack_url"], quote=True)}" target="_blank" rel="noopener noreferrer" class="blog-substack-ext">'
        f"View on Substack &#8599;</a>"
        if post.get("substack_url")
        else ""
    )

    nav_cards: list[str] = []
    if older_post:
        nav_cards.append(
            f"""      <a href="../{html.escape(older_post['slug'], quote=True)}/" class="blog-nav-card prev">
        <span class="blog-nav-label">&larr; Previous Post</span>
        <span class="blog-nav-title">{html.escape(older_post['title'])}</span>
      </a>"""
        )
    if newer_post:
        nav_cards.append(
            f"""      <a href="../{html.escape(newer_post['slug'], quote=True)}/" class="blog-nav-card next">
        <span class="blog-nav-label">Newer Post &rarr;</span>
        <span class="blog-nav-title">{html.escape(newer_post['title'])}</span>
      </a>"""
        )
    nav_html = (
        '\n    <nav class="blog-post-nav" aria-label="Post navigation">\n'
        + "\n".join(nav_cards)
        + "\n    </nav>"
        if nav_cards
        else ""
    )

    return f"""<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(title)} — Leef Blog</title>
  <meta name="description" content="{html.escape(meta_desc, quote=True)}">
  <link rel="stylesheet" href="{prefix}style.css?v={STYLE_VERSION}">
  <link rel="icon" type="image/svg+xml" href="{prefix}logo.svg">
  <link rel="canonical" href="{html.escape(canonical, quote=True)}">
  <link rel="alternate" type="application/rss+xml" title="Leef Browser Blog RSS" href="{SITE_URL}/blog/feed.xml">

  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="{html.escape(canonical, quote=True)}">
  <meta property="og:title" content="{html.escape(title, quote=True)} — Leef Blog">
  <meta property="og:description" content="{html.escape(meta_desc, quote=True)}">
  <meta property="og:image" content="{html.escape(og_image, quote=True)}">
  <meta property="og:site_name" content="Leef Browser">
  <meta property="article:published_time" content="{post['date_iso']}">

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="{twitter_card}">
  <meta name="twitter:title" content="{html.escape(title, quote=True)} — Leef Blog">
  <meta name="twitter:description" content="{html.escape(meta_desc, quote=True)}">
  <meta name="twitter:image" content="{html.escape(og_image, quote=True)}">

  <script type="application/ld+json">{ld_json}</script>
</head>

<body class="docs-page blog-post-page">
  <script>try{{if(localStorage.getItem('leef_blog_dark_mode')==='1')document.body.classList.add('blog-dark');}}catch(e){{}}</script>
{render_navbar(prefix)}

  <header class="blog-post-hero">
    <div class="container">
      <div class="blog-post-hero-inner">
        <div class="blog-post-topbar">
          <a href="../" class="blog-back-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            All Blog Posts
          </a>
          <button type="button" id="blog-theme-toggle" class="blog-theme-toggle" aria-pressed="false" title="Toggle Dark Mode (Beta)">
            <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
            <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
            <span id="blog-theme-label">Dark Mode</span>
            <span class="blog-beta-chip">Beta</span>
          </button>
        </div>
        <h1>{html.escape(title)}</h1>{subtitle_html}
        <div class="blog-post-meta">
          <span>By <strong>{html.escape(post['author'])}</strong></span>
          <span class="blog-meta-dot">&bull;</span>
          <time datetime="{post['date_iso']}">{html.escape(post['date_display'])}</time>
          <span class="blog-meta-dot">&bull;</span>
          <span>{post['read_minutes']} min read</span>
          {substack_ext_html}
        </div>
      </div>
    </div>
  </header>

  <main id="main-content" class="blog-article-wrap">
    <article class="blog-prose">
{post['body_html']}
    </article>{nav_html}

    <div class="blog-cta-box">
      <div>
        <h3>Ready to ditch the AI slop?</h3>
        <p>Fast, lightweight, open-source Chromium browsing — CC0 public domain.</p>
      </div>
      <a href="{prefix}downloads" class="btn btn-primary">Download Leef</a>
    </div>
  </main>

{render_footer(prefix)}

  <script src="{prefix}script.js?v={SCRIPT_VERSION}"></script>
  <script>
    (() => {{
      const btn = document.getElementById('blog-theme-toggle');
      const label = document.getElementById('blog-theme-label');
      if (!btn) return;
      function sync() {{
        const isDark = document.body.classList.contains('blog-dark');
        btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        if (label) label.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      }}
      btn.addEventListener('click', () => {{
        const isDark = document.body.classList.toggle('blog-dark');
        try {{ localStorage.setItem('leef_blog_dark_mode', isDark ? '1' : '0'); }} catch (e) {{}}
        sync();
      }});
      sync();
    }})();
  </script>
</body>

</html>
"""


def render_rss_feed(posts: list[dict]) -> str:
    last_build = posts[0]["date_rfc2822"] if posts else "Thu, 01 Jan 2026 00:00:00 +0000"
    items_xml = []
    for post in posts[:25]:
        url = f"{SITE_URL}/blog/{post['slug']}/"
        items_xml.append(
            f"""    <item>
      <title>{html.escape(post['title'])}</title>
      <link>{html.escape(url)}</link>
      <guid isPermaLink="true">{html.escape(url)}</guid>
      <pubDate>{post['date_rfc2822']}</pubDate>
      <description>{html.escape(post['meta_description'])}</description>
    </item>"""
        )

    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Leef Browser Blog</title>
    <link>{SITE_URL}/blog/</link>
    <description>Release notes and development updates for Leef Browser by QTech.</description>
    <language>en</language>
    <lastBuildDate>{last_build}</lastBuildDate>
    <atom:link href="{SITE_URL}/blog/feed.xml" rel="self" type="application/rss+xml"/>
{chr(10).join(items_xml)}
  </channel>
</rss>
"""


def update_sitemap(posts: list[dict]) -> None:
    latest_date = posts[0]["date_iso"] if posts else "2026-06-16"
    static_entries = [
        (f"{SITE_URL}/", "2026-06-16", "daily", "1.0"),
        (f"{SITE_URL}/downloads", "2026-06-16", "weekly", "0.9"),
        (f"{SITE_URL}/blog/", latest_date, "daily", "0.9"),
        (f"{SITE_URL}/docs", "2026-06-16", "weekly", "0.8"),
        (f"{SITE_URL}/gpc-list", "2026-06-16", "weekly", "0.7"),
        (f"{SITE_URL}/troubleshooter", "2026-06-16", "monthly", "0.7"),
        (f"{SITE_URL}/privacy", "2026-06-16", "monthly", "0.5"),
        (f"{SITE_URL}/security", "2026-06-16", "monthly", "0.5"),
        (f"{SITE_URL}/licensing", "2026-06-16", "monthly", "0.5"),
        (f"{SITE_URL}/codebase-policy", "2026-06-16", "monthly", "0.5"),
    ]
    post_entries = [
        (f"{SITE_URL}/blog/{p['slug']}/", p["date_iso"], "monthly", "0.7")
        for p in posts
    ]

    url_blocks = []
    for loc, lastmod, freq, prio in static_entries + post_entries:
        url_blocks.append(
            f"""  <url>
    <loc>{html.escape(loc)}</loc>
    <lastmod>{lastmod}</lastmod>
    <changefreq>{freq}</changefreq>
    <priority>{prio}</priority>
  </url>"""
        )

    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(url_blocks)
        + "\n</urlset>\n"
    )
    write_if_changed(SITEMAP_PATH, sitemap_xml)


def write_if_changed(path: Path, content: str) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return False
    path.write_text(content, encoding="utf-8")
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync Substack RSS posts to /blog/")
    parser.add_argument("--feed-url", default=DEFAULT_FEED_URL, help="Substack RSS feed URL")
    parser.add_argument("--feed-file", type=Path, default=None, help="Optional local XML file for offline runs")
    parser.add_argument(
        "--tag",
        default=DEFAULT_REQUIRED_TAG,
        help="Only include Substack posts with this tag (empty string to include all posts)",
    )
    args = parser.parse_args()

    required_tag = args.tag.strip() or None
    try:
        xml_bytes = fetch_feed_xml(args.feed_url, args.feed_file)
    except Exception as exc:
        print(f"Warning: Could not fetch Substack feed ({exc}). Keeping existing blog posts unchanged.")
        return
    slugs = extract_feed_slugs(xml_bytes)
    tags_by_slug = fetch_post_tags_by_slug(slugs, SUBSTACK_URL) if required_tag and not args.feed_file else {}
    feed_posts, oldest_raw_ts = parse_feed(xml_bytes, required_tag=required_tag, tags_by_slug=tags_by_slug)

    existing_posts: list[dict] = []
    if POSTS_JSON_PATH.exists():
        try:
            existing_posts = json.loads(POSTS_JSON_PATH.read_text(encoding="utf-8"))
        except ValueError:
            existing_posts = []

    posts = merge_with_archive(feed_posts, existing_posts, oldest_raw_ts, required_tag=required_tag)
    BLOG_DIR.mkdir(parents=True, exist_ok=True)

    # Remove stale post directories that were deleted/renamed in the recent RSS window
    active_slugs = {p["slug"] for p in posts}
    for child in BLOG_DIR.iterdir():
        if child.is_dir() and child.name not in active_slugs:
            shutil.rmtree(child)

    changed_count = 0
    if write_if_changed(POSTS_JSON_PATH, json.dumps(posts, indent=2, ensure_ascii=False) + "\n"):
        changed_count += 1

    if write_if_changed(BLOG_DIR / "index.html", render_blog_index(posts)):
        changed_count += 1

    if write_if_changed(BLOG_DIR / "feed.xml", render_rss_feed(posts)):
        changed_count += 1

    for idx, post in enumerate(posts):
        newer_post = posts[idx - 1] if idx > 0 else None
        older_post = posts[idx + 1] if idx + 1 < len(posts) else None
        post_path = BLOG_DIR / post["slug"] / "index.html"
        if write_if_changed(post_path, render_post_page(post, newer_post, older_post)):
            changed_count += 1

    update_sitemap(posts)
    print(f"Synced {len(posts)} post(s) into {BLOG_DIR} ({changed_count} blog file(s) updated).")


if __name__ == "__main__":
    main()
