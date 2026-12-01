"""Tailor a resume for one job from a single master file.

The master file holds every bullet you've ever written. For each application you
pick a headline, a two-paragraph summary, 12 skills, and the bullets that fit
by matching a short keyword, then build the PDF.

Usage:
    python3 tailor.py            # builds the example below
    node build-resume-pdf.js examples/acme.json
"""
import copy
import json

MASTER = "examples/master.json"


def pick(bullets, keys):
    """Return the bullets that contain each keyword, in the order given."""
    out = []
    for k in keys:
        match = next((b for b in bullets if k.lower() in b.lower()), None)
        if match is None:
            raise ValueError(f"No bullet matches '{k}'")
        out.append(match)
    return out


def make(slug, file_name, headline, summary, expertise, bullet_keys):
    """bullet_keys maps an org name to the keywords for that job's bullets."""
    d = copy.deepcopy(json.load(open(MASTER)))
    assert len(summary) == 2, "keep the summary to two short paragraphs"
    assert len(expertise) == 12, "12 skills fills three clean rows"
    d.update(fileName=file_name, headline=headline, summary=summary, expertise=expertise)
    for job in d["jobs"]:
        if job["org"] in bullet_keys:
            job["bullets"] = pick(job["bullets"], bullet_keys[job["org"]])
    path = f"examples/{slug}.json"
    json.dump(d, open(path, "w"), indent=1)
    return path


if __name__ == "__main__":
    print(make(
        "acme",
        "Alex_Rivera_Acme",
        "SOCIAL STRATEGY  |  COMMUNITY  |  SHORT-FORM VIDEO",
        [
            "Social and community lead with 10+ years building audiences people stick around for. Launched a weekly live show that grew to **5,000+ live viewers**.",
            "Built a creator program of **80+ partners**, and turns analytics into the next round of better content.",
        ],
        ["Organic Social", "Community", "Creator Programs", "Short-Form Video", "Live Shows", "Brand Voice",
         "Content Calendars", "Analytics", "Discord", "Hosting", "Briefs", "AI Workflows"],
        {"Northwind Outdoors": ["live show", "creator program", "discord"]},
    ))
