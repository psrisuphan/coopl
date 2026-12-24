# /// script
# requires-python = ">=3.12"
# dependencies = ["pymupdf"]
# ///
"""Turn a form's blank PDF into the page pictures behind the live preview.

Run this after replacing a blank PDF or adding a form:

    uv run scripts/render_form_pages.py pt01
"""

import argparse
import json
from pathlib import Path

import pymupdf

DATA = Path(__file__).parents[1] / "src/features/documents/data"
DPI = 150


def blank_pdf(form_id: str) -> Path:
    documents = json.loads((DATA / "documents.json").read_text(encoding="utf-8"))
    for document in documents:
        if document["id"] == form_id:
            name = next(name for name in document["blankFiles"] if name.endswith(".pdf"))
            return DATA / "blank" / name
    raise SystemExit(f"{form_id} is not in documents.json")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("form_id", help='for example "pt01"')
    form_id = parser.parse_args().form_id
    folder = DATA / "forms" / form_id
    folder.mkdir(parents=True, exist_ok=True)

    with pymupdf.open(blank_pdf(form_id)) as pdf:
        for number, page in enumerate(pdf, start=1):
            page.get_pixmap(dpi=DPI).save(folder / f"page-{number}.png")
            # form.json needs these sizes under "pages".
            print(f"page {number}: {page.rect.width} x {page.rect.height}")


if __name__ == "__main__":
    main()
