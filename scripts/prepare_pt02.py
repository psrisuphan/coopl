# /// script
# requires-python = ">=3.12"
# dependencies = ["pymupdf>=1.26"]
# ///
"""Build the PT-02 export background and preview images. Run with uv run scripts/prepare_pt02.py.

The published blank has a stranded table header and wrapped labels. Preserve
the original download, university masthead, title, column text and row geometry.
"""
from pathlib import Path

import pymupdf as pdf

SRC = Path(__file__).parents[1] / "src"
DATA = SRC / "data/documents"
BLANK = DATA / "blank/CPE-PT-02.pdf"
OUT = DATA / "forms/pt02"
FONTS = pdf.Archive(str(SRC / "shared/assets/fonts"))
CSS = """@font-face {font-family: form; src: url(THSarabunNew.ttf)}
body {font-family: form; font-size: 16pt; margin: 0}"""


def label(page, x, y, text):
    space, scale = page.insert_htmlbox(
        pdf.Rect(x, y - 16, x + 200, y + 8), text, css=CSS, archive=FONTS, scale_low=1
    )
    assert space >= 0 and scale == 1


def rule(page, left, right, y):
    # Leave room below the text baseline for Thai vowels such as ุ and ู.
    y += 4
    page.draw_line((left, y), (right, y), width=0.6, dashes="[1 2] 0")


def remove(page, *boxes, images=1):
    for box in boxes:
        page.add_redact_annot(pdf.Rect(box), fill=False)
    page.apply_redactions(graphics=2, images=images)


def main():
    OUT.mkdir(exist_ok=True)
    with pdf.open(BLANK) as doc, pdf.open(BLANK) as source:
        first, following = doc[0], doc[1]
        remove(first, (0, 180, 595, 290), (0, 610, 595, 842), (464, 104, 510, 118))
        rule(first, 464, 508, 114)  # Numeric year, inside the title box.
        # Keep just the second copy of the headings for continuation pages.
        remove(source[0], (0, 0, 595, 620), (0, 680, 595, 842))
        remove(following, (0, 83, 595, 842), images=0)
        header = pdf.Rect(55, 628, 549, 675.4)
        following.show_pdf_page(header + (0, -490, 0, -490), source, 0, clip=header)
        remove(source[1], (0, 0, 595, 83), (0, 510, 595, 842))
        rows = pdf.Rect(55, 84.9, 549, 503)
        following.show_pdf_page(rows + (0, 100, 0, 100), source, 1, clip=rows)

        for page, y in [(first, 214), (following, 112)]:
            label(page, 57, y, "ชื่อ-นามสกุล")
            rule(page, 116, 337, y)
            label(page, 344, y, "รหัสประจำตัวนิสิต")
            rule(page, 424, 547, y)
            label(page, 160, 693, "ลงนาม")
            rule(page, 193, 418, 693)
            label(page, 424, 693, "ผู้ควบคุมดูแลการฝึกงาน")
            label(page, 186, 730, "(")
            rule(page, 192, 418, 730)
            label(page, 420, 730, ")")
            label(page, 143, 766, "ตำแหน่ง")
            rule(page, 192, 418, 766)
        label(first, 57, 256, "สถานที่ฝึกงาน")
        rule(first, 122, 547, 256)
        doc.subset_fonts()
        doc.save(OUT / "template.pdf", garbage=4, deflate=True)
    with pdf.open(OUT / "template.pdf") as doc:
        for page in doc:
            page.get_pixmap(dpi=150).save(OUT / f"page-{page.number + 1}.png")


if __name__ == "__main__":
    main()
