#!/usr/bin/env python3
"""Publish a key-free, bounded feed of public coverage and optics research."""
import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode, urlsplit

NOW = datetime.now(timezone.utc)
TODAY = NOW.date()
OUT = Path("public/trackers.json")
PREVIOUS = "https://demibanerjee.github.io/trackers.json"
NAME = "debasmita banerjee"

SEEDS = [
    ("CREOL Ph.D. student recognized for quantum photonics research and STEM education", "https://creol.ucf.edu/creol-ph-d-student-recognized-for-quantum-photonics-research-and-stem-education/", "CREOL", "2026-11-04"),
    ("2026 annual award winners", "https://awis.org/association-for-women-in-science-announces-2026-annual-award-winners/", "AWIS", "2026-10-30"),
    ("Debasmita Banerjee wins the McMurtry Paper Prize", "https://creol.ucf.edu/creol-phd-student-debasmita-banerjee-wins-prestigious-paper-prize-at-siegman-school-on-lasers/", "CREOL", None),
    ("Debasmita Banerjee tells stories at the intersection of art and physics", "https://blog.adobe.com/en/publish/2024/10/09/digital-edge-award-winner-debasmita-banerjee-tells-stories-intersection-of-art-physics", "Adobe", "2024-10-09"),
]

def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(s or "")))).strip()

def download(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "DemiOpticsResearchTracker/1.0 (+https://demibanerjee.github.io/)",
        "Accept": "application/json,application/atom+xml;q=0.9,*/*;q=0.1",
    })
    with urllib.request.urlopen(req, timeout=9) as response:
        if urlsplit(response.geturl()).scheme != "https":
            raise ValueError("Expected an HTTPS source")
        body = response.read(1_500_001)
        if len(body) > 1_500_000:
            raise ValueError("Response too large")
        return body

def record(title, url, source, date=None, summary=None, topic=None):
    title, source = clean(title), clean(source)
    if not isinstance(url, str) or urlsplit(url).scheme != "https" or not urlsplit(url).hostname:
        return None
    if not title or not source or re.match(r"(?:erratum|correction|corrigendum|retraction)\b", title, re.I):
        return None
    row = {"title": title[:300], "url": url, "source": source[:100]}
    if date:
        try:
            d = datetime.fromisoformat(date[:10]).date()
            if d <= TODAY:
                row["date"] = d.isoformat()
        except (ValueError, TypeError):
            pass
    if summary:
        row["summary"] = clean(summary)[:210].rsplit(" ", 1)[0].rstrip(".,;") + "…" if len(clean(summary)) > 210 else clean(summary)
    if topic:
        row["topic"] = topic
    return row

def press(host, source):
    query = urlencode({"search": "Debasmita Banerjee", "per_page": 12, "_fields": "title,link,date,excerpt"})
    posts = json.loads(download(f"https://{host}/wp-json/wp/v2/posts?{query}"))
    if not isinstance(posts, list):
        raise ValueError("Unexpected WordPress response")
    rows = []
    for post in posts:
        title = clean(post.get("title", {}).get("rendered"))
        excerpt = clean(post.get("excerpt", {}).get("rendered"))
        url = post.get("link", "")
        if NAME in (title + " " + excerpt + " " + url.replace("-", " ")).lower() and urlsplit(url).hostname in {host, "www." + host}:
            rows.append(record(title, url, source, post.get("date")))
    return rows

RESEARCH_QUERIES = (
    "hybrid discrete continuous variable multipartite entanglement optical photons polarization photon number",
    "continuous-variable quantum optics squeezed light photonic quantum states homodyne",
    "quantum optical parametric oscillators amplifiers generators down conversion cascaded chi2",
    "integrated quantum photonics thin-film lithium niobate entanglement squeezed light waveguide",
    "quantum optical frequency combs frequency bin entanglement optical microcombs",
    "ultrafast nonlinear optics femtosecond pump probe spectroscopy Z-scan nonlinear optical characterization",
)

def relevant(title, abstract=""):
    s = re.sub(r"[‐‑‒–—−]", "-", clean(title).lower())
    t = (s + " " + re.sub(r"[‐‑‒–—−]", "-", clean(abstract).lower()))[:10000]
    optical = re.search(r"optic|photon|polariz|squeezed light|waveguide|photonic cavity|frequency comb", t)
    quantum = re.search(r"quantum|entangl|squeez|biphoton|photon[- ]pair|single[- ]photon|fock state", t)
    cvdv = re.search(r"continuous[- ]variables?|discrete[- ]variables?|\bcv[- /]+dv\b|hybrid.*entangl|entangl.*hybrid", s)
    integrated = re.search(r"integrated|on[- ]chip|waveguide|lithium niobate|nanophotonic|photonic chip|silicon photonic", s)
    parametric = re.search(r"parametric (?:oscillat|amplif|generat|down[- ]?conver|source)|spontaneous parametric|cascaded.{0,36}(?:down[- ]?conversion|three[- ]wave mixing)|\b(?:opo|opg|opa|spdc)s?\b", s)
    comb = re.search(r"frequency (?:micro)?combs?|optical combs?|dual[- ]comb|micro[- ]?comb|frequency[- ]bins?", s)
    ultrafast = re.search(r"ultrafast|femtosecond|subpicosecond|pump[- ]probe|transient absorption|z[- ]scan", s)
    nonlinear = re.search(r"nonlinear|pump[- ]probe|spectroscop|frequency conversion|wave mixing|transient absorption|z[- ]scan|pulse characterization", t)
    if re.search(r"wireless link|wireless communicat|spectral efficiency|multiplexed communicat", s) and not quantum:
        return None
    if optical and (cvdv or (re.search(r"multipartite|genuine tripartite|number[- ]polarization", s) and "entangl" in s)):
        return "Hybrid entanglement · CV/DV"
    if optical and parametric and (quantum or re.search(r"cascad|down[- ]?conversion", s)):
        return "Quantum parametric sources"
    if optical and integrated and quantum:
        return "Integrated quantum photonics"
    if comb and (quantum or re.search(r"optical|electro[- ]optic|microcomb|kerr|frequency comb", s)):
        return "Frequency combs"
    if ultrafast and nonlinear:
        return "Ultrafast nonlinear optics"
    if optical and (re.search(r"quantum optics|squeez|entangl|quantum correlation|biphoton|photon[- ]pair|single[- ]photon|homodyne", s) or (quantum and re.search(r"bell state|photon number|fock state", s))):
        return "Quantum states of light"
    return None

def preprints():
    atom = "{http://www.w3.org/2005/Atom}"
    after = (NOW - timedelta(days=42)).strftime("%Y%m%d")
    terms = (
        'ti:"frequency comb" OR ti:microcomb OR ti:"frequency bin" OR ti:"squeezed light" OR ti:squeezing '
        'OR (ti:entanglement AND (abs:photon OR abs:optical)) '
        'OR ((ti:"continuous variable" OR ti:"discrete variable" OR ti:"hybrid entanglement") AND (abs:optical OR abs:photon)) '
        'OR ti:"parametric down conversion" OR ti:"parametric amplification" OR ti:"parametric oscillator" '
        'OR ti:"parametric generation" OR (ti:SPDC AND abs:photon) '
        'OR ti:"integrated quantum photonics" OR ((ti:waveguide OR ti:"lithium niobate") AND (abs:entanglement OR abs:squeezing OR abs:photon)) '
        'OR ti:"pump probe" OR ti:"z scan" OR ((ti:ultrafast OR ti:femtosecond) AND (abs:nonlinear OR abs:spectroscopy))'
    )
    q = '(cat:physics.optics OR cat:quant-ph) AND (' + terms + ') AND submittedDate:[' + after + '0000 TO ' + TODAY.strftime("%Y%m%d") + '2359]'
    u = "https://export.arxiv.org/api/query?" + urlencode({"search_query": q, "max_results": 100, "sortBy": "submittedDate", "sortOrder": "descending"})
    xml = download(u)
    if b"<!DOCTYPE" in xml.upper() or b"<!ENTITY" in xml.upper():
        raise ValueError("Unexpected XML declaration")
    doc = ET.fromstring(xml)
    if doc.tag != atom + "feed":
        raise ValueError("Expected an Atom feed")
    rows = []
    for e in doc.findall(atom + "entry"):
        title = clean(e.findtext(atom + "title"))
        abstract = clean(e.findtext(atom + "summary"))
        identifier = (e.findtext(atom + "id") or "").replace("http://arxiv.org/", "https://arxiv.org/", 1)
        topic = relevant(title, abstract)
        if topic and urlsplit(identifier).hostname == "arxiv.org":
            rows.append(record(title, identifier, "arXiv · preprint", e.findtext(atom + "published"), topic=topic))
    return rows

def crossref_query(terms):
    earliest = (TODAY - timedelta(days=42)).isoformat()
    query = urlencode({"filter": f"from-pub-date:{earliest},until-pub-date:{TODAY},type:journal-article",
        "query.bibliographic": terms, "rows": 24,
        "select": "DOI,title,container-title,published-online,published-print,published,abstract"})
    result = json.loads(download("https://api.crossref.org/works?" + query))["message"]["items"]
    if not isinstance(result, list):
        raise ValueError("Expected a list of Crossref works")
    rows = []
    for work in result:
        title = (work.get("title") or [""])[0]
        topic = relevant(title, work.get("abstract", ""))
        source, doi = (work.get("container-title") or [""])[0], work.get("DOI", "")
        calendar_dates = []
        for field in ("published-online", "published", "published-print"):
            dates = (work.get(field) or {}).get("date-parts", [[]])[0]
            if len(dates) == 3:
                try:
                    calendar_dates.append(datetime(*dates).date())
                except (ValueError, TypeError):
                    continue
        if topic and re.fullmatch(r"10\.\d{4,9}/\S+", doi) and calendar_dates:
            first = min(calendar_dates).isoformat()
            if earliest <= first <= TODAY.isoformat():
                rows.append(record(title, "https://doi.org/" + doi, source, first, topic=topic))
    return rows

def crossref():
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(lambda terms: try_source("Crossref topic", crossref_query, terms), RESEARCH_QUERIES))
    if not any(ok for ok, _ in results):
        raise ValueError("All Crossref topic queries failed")
    return [row for _, rows in results for row in rows]

def try_source(label, fn, *args):
    try:
        result = fn(*args)
        print(f"{label}: checked", flush=True)
        return True, result
    except (OSError, ValueError, KeyError, TypeError, ET.ParseError) as e:
        print(f"{label}: unavailable ({type(e).__name__})", flush=True)
        return False, []

def unique(rows, cap):
    urls, titles, result = set(), set(), []
    for row in sorted((r for r in rows if isinstance(r, dict) and "url" in r and "title" in r), key=lambda r: r.get("date", ""), reverse=True):
        title = re.sub(r"\W+", "", row["title"].casefold())
        url = row["url"].rstrip("/")
        if title and title not in titles and url not in urls and urlsplit(url).scheme == "https":
            result.append(row)
            titles.add(title)
            urls.add(url)
    return result[:cap]

def balanced_research(rows, cap):
    threshold = (TODAY - timedelta(days=60)).isoformat()
    cleaned = []
    for raw in rows:
        if not isinstance(raw, dict) or raw.get("date", "") < threshold:
            continue
        old_topic = raw.get("topic")
        # Keep labels that were assigned with access to the abstract.
        topic = old_topic if old_topic in ("Hybrid entanglement · CV/DV", "Quantum parametric sources", "Integrated quantum photonics", "Frequency combs", "Ultrafast nonlinear optics", "Quantum states of light") else relevant(raw.get("title", ""))
        if topic:
            cleaned.append({**raw, "topic": topic})
    ranked = unique(cleaned, 200)
    first, rest, seen = [], [], set()
    for row in ranked:
        topic = row["topic"]
        if topic in seen:
            rest.append(row)
        else:
            first.append(row)
            seen.add(topic)
    return (first + rest)[:cap]

def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = {
            "old": pool.submit(try_source, "previous snapshot", lambda: json.loads(download(PREVIOUS))),
            "creol": pool.submit(try_source, "CREOL", press, "creol.ucf.edu", "CREOL"),
            "awis": pool.submit(try_source, "AWIS", press, "awis.org", "AWIS"),
            "ucf": pool.submit(try_source, "UCF Today", press, "www.ucf.edu", "UCF Today"),
            "preprints": pool.submit(try_source, "arXiv", preprints),
            "journal": pool.submit(try_source, "Crossref", crossref),
        }
        got = {name: future.result() for name, future in jobs.items()}
    previous = got["old"][1] if got["old"][0] and isinstance(got["old"][1], dict) else {}
    if not previous:
        try:
            previous = json.loads(OUT.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            previous = {}
        if not isinstance(previous, dict):
            previous = {}
    checked = NOW.replace(microsecond=0).isoformat()
    payload = {}
    for group, keys, seeds, cap in [
        ("press", ("creol", "awis", "ucf"), [record(*r) for r in SEEDS], 16),
        ("research", ("journal", "preprints"), [], 18),
    ]:
        old = previous.get(group) or {"checkedAt": None, "items": []}
        if not isinstance(old, dict) or not isinstance(old.get("items"), list):
            old = {"checkedAt": None, "items": []}
        ok = any(got[k][0] for k in keys)
        if not ok and old.get("items"):
            payload[group] = old
        else:
            joined = [r for k in keys for r in got[k][1]] + seeds + old.get("items", [])
            payload[group] = {"checkedAt": checked if ok else old.get("checkedAt"),
                "items": balanced_research(joined, cap) if group == "research" else unique(joined, cap)}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = OUT.with_suffix(".tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(OUT)
    print(f"Tracker entries: {len(payload['press']['items'])} press, {len(payload['research']['items'])} research")

if __name__ == "__main__":
    main()
